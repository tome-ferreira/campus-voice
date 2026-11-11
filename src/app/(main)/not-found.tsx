import { CampusVoiceEmptyState, CampusVoicePageHeader, CampusVoicePrimaryBtn } from '@/components';

/** Mostrado quando uma sugestão ou votação não existe (`notFound()`). */
export default function MainNotFound() {
  return (
    <>
      <CampusVoicePageHeader showBack />
      <CampusVoiceEmptyState
        title="Não encontrámos o que procuras"
        description="Pode ter sido removido ou o endereço está errado."
        action={<CampusVoicePrimaryBtn href="/">Voltar ao início</CampusVoicePrimaryBtn>}
      />
    </>
  );
}
