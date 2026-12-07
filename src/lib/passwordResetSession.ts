export const PASSWORD_RESET_STORAGE_KEYS = {
  email: 'campusvoice.passwordReset.email',
  code: 'campusvoice.passwordReset.code',
  message: 'campusvoice.passwordReset.message',
} as const;

export function clearPasswordResetSession() {
  Object.values(PASSWORD_RESET_STORAGE_KEYS).forEach((key) => sessionStorage.removeItem(key));
}
