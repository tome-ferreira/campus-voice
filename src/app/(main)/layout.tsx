import { CampusVoiceAppShell, CampusVoiceAuthGuard } from '@/components';

export default function MainLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <CampusVoiceAuthGuard>
      <CampusVoiceAppShell>{children}</CampusVoiceAppShell>
    </CampusVoiceAuthGuard>
  );
}
