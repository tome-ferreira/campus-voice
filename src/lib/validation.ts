import { z } from 'zod';
import { fromDateTimeLocalValue, isFutureDateTimeLocal } from './dateTime';

export const ALLOWED_EMAIL_DOMAIN = '@ipvc.pt';
export const PASSWORD_MIN_LENGTH = 8;
export const SUGGESTION_TITLE_MAX = 120;
export const SUGGESTION_BODY_MAX = 1000;
export const COMMENT_MAX = 500;
export const CODE_LENGTH = 6;
export const POLL_TITLE_MAX = 120;
export const POLL_DESCRIPTION_MAX = 1000;
export const POLL_OPTION_MAX = 80;
export const POLL_OPTIONS_MIN = 2;
export const POLL_OPTIONS_MAX = 10;

const requiredText = (message: string) => z.string().trim().min(1, { error: message });

const email = z
  .string()
  .trim()
  .min(1, { error: 'Indica o teu email.' })
  .pipe(z.email({ error: 'Indica um email válido.' }));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, { error: 'Indica a tua password.' }),
});
export type LoginFormValues = z.infer<typeof loginSchema>;

/** Email institucional: obrigatório, válido e com domínio `@ipvc.pt`. */
export const ipvcEmailSchema = email.refine((value) => value.toLowerCase().endsWith(ALLOWED_EMAIL_DOMAIN), {
  error: `Apenas emails com domínio ${ALLOWED_EMAIL_DOMAIN} são permitidos.`,
});

/** Regra de força de uma password nova (registo e alteração de password). */
export const newPasswordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, { error: `A password tem de ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres.` });

export const registerSchema = z
  .object({
    firstName: requiredText('Indica o teu nome.'),
    lastName: requiredText('Indica o teu apelido.'),
    email: ipvcEmailSchema,
    password: newPasswordSchema,
    confirmPassword: z.string().min(1, { error: 'Confirma a tua password.' }),
  })
  .refine((values) => values.password === values.confirmPassword, {
    error: 'As passwords não coincidem.',
    path: ['confirmPassword'],
  });
export type RegisterFormValues = z.infer<typeof registerSchema>;

export const passwordResetSchema = z.object({ email: ipvcEmailSchema });
export type PasswordResetFormValues = z.infer<typeof passwordResetSchema>;

export const codeSchema = z
  .string()
  .regex(new RegExp(`^\\d{${CODE_LENGTH}}$`), { error: `Insere o código de ${CODE_LENGTH} dígitos.` });

export const confirmEmailSchema = z.object({ code: codeSchema });
export type ConfirmEmailFormValues = z.infer<typeof confirmEmailSchema>;

export const newSuggestionSchema = z.object({
  title: requiredText('Indica um título.').max(SUGGESTION_TITLE_MAX, {
    error: `O título não pode ter mais de ${SUGGESTION_TITLE_MAX} caracteres.`,
  }),
  body: z.string().trim().max(SUGGESTION_BODY_MAX, {
    error: `A descrição não pode ter mais de ${SUGGESTION_BODY_MAX} caracteres.`,
  }),
});
export type NewSuggestionFormValues = z.infer<typeof newSuggestionSchema>;

/**
 * "Editar conta". O bloco de password é opcional: se os três campos estiverem vazios é ignorado;
 * se algum estiver preenchido, passam todos a ser obrigatórios.
 */
export const editAccountSchema = z
  .object({
    firstName: requiredText('Indica o teu nome.'),
    lastName: requiredText('Indica o teu apelido.'),
    currentPassword: z.string(),
    newPassword: z.string(),
    confirmNewPassword: z.string(),
  })
  .superRefine((values, ctx) => {
    if (!hasPasswordChange(values)) return;
    const { currentPassword, newPassword, confirmNewPassword } = values;
    const issue = (path: keyof typeof values, message: string) => ctx.addIssue({ code: 'custom', path: [path], message });

    if (!currentPassword) issue('currentPassword', 'Indica a tua password atual.');

    if (!newPassword) {
      issue('newPassword', 'Indica a nova password.');
    } else {
      const strength = newPasswordSchema.safeParse(newPassword);
      if (!strength.success) issue('newPassword', strength.error.issues[0]?.message ?? 'Password inválida.');
      else if (newPassword === currentPassword) issue('newPassword', 'A nova password tem de ser diferente da atual.');
    }

    if (!confirmNewPassword) issue('confirmNewPassword', 'Confirma a nova password.');
    else if (confirmNewPassword !== newPassword) issue('confirmNewPassword', 'As passwords não coincidem.');
  });
export type EditAccountFormValues = z.infer<typeof editAccountSchema>;

/** O utilizador preencheu algum campo do bloco "Alterar password"? */
export function hasPasswordChange(values: Pick<EditAccountFormValues, 'currentPassword' | 'newPassword' | 'confirmNewPassword'>) {
  return Boolean(values.currentPassword || values.newPassword || values.confirmNewPassword);
}

const dateTimeLocal = (requiredMessage: string) =>
  z
    .string()
    .min(1, { error: requiredMessage })
    .refine((value) => fromDateTimeLocalValue(value) !== null, { error: 'Indica uma data válida.' });

/** "Nova votação". As datas vêm de `CampusVoiceDateTimeField` ("AAAA-MM-DDTHH:mm", hora local). */
export const newPollSchema = z
  .object({
    title: requiredText('Indica um título.').max(POLL_TITLE_MAX, {
      error: `O título não pode ter mais de ${POLL_TITLE_MAX} caracteres.`,
    }),
    description: requiredText('Indica uma descrição.').max(POLL_DESCRIPTION_MAX, {
      error: `A descrição não pode ter mais de ${POLL_DESCRIPTION_MAX} caracteres.`,
    }),
    openedAt: dateTimeLocal('Indica a data de abertura.'),
    closesAt: dateTimeLocal('Indica a data de fecho.'),
    options: z
      .array(z.object({ label: requiredText('Preenche esta opção ou remove-a.').max(POLL_OPTION_MAX) }))
      .min(POLL_OPTIONS_MIN, { error: `Indica pelo menos ${POLL_OPTIONS_MIN} opções.` })
      .max(POLL_OPTIONS_MAX, { error: `Indica no máximo ${POLL_OPTIONS_MAX} opções.` }),
  })
  .superRefine((values, ctx) => {
    const opens = fromDateTimeLocalValue(values.openedAt);
    const closes = fromDateTimeLocalValue(values.closesAt);
    if (closes) {
      if (!isFutureDateTimeLocal(values.closesAt)) {
        ctx.addIssue({ code: 'custom', path: ['closesAt'], message: 'A data de fecho tem de ser no futuro.' });
      } else if (opens && closes <= opens) {
        ctx.addIssue({ code: 'custom', path: ['closesAt'], message: 'A data de fecho tem de ser depois da abertura.' });
      }
    }

    const seen = new Set<string>();
    values.options.forEach(({ label }, index) => {
      const key = label.trim().toLocaleLowerCase('pt-PT');
      if (!key) return;
      if (seen.has(key)) {
        ctx.addIssue({ code: 'custom', path: ['options', index, 'label'], message: 'Esta opção está repetida.' });
      }
      seen.add(key);
    });
  });
export type NewPollFormValues = z.infer<typeof newPollSchema>;
