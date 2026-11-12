import { CampusVoiceEmptyState, CampusVoicePageHeader, CampusVoicePrimaryBtn } from '@/components';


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
