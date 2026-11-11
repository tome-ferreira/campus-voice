import { CampusVoiceAuthLayout, CampusVoiceEmptyState, CampusVoicePrimaryBtn } from '@/components';

export default function NotFound() {
  return (
    <CampusVoiceAuthLayout title="Página não encontrada">
      <CampusVoiceEmptyState
        title="Esta página não existe"
        description="O endereço pode estar errado ou a página pode ter sido removida."
        action={<CampusVoicePrimaryBtn href="/">Voltar ao início</CampusVoicePrimaryBtn>}
      />
    </CampusVoiceAuthLayout>
  );
}
