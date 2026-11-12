import { CampusVoiceAppShell, CampusVoiceAuthGuard } from '@/components';

export default function MainLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <CampusVoiceAuthGuard requiredRole="user">
      <CampusVoiceAppShell>{children}</CampusVoiceAppShell>
    </CampusVoiceAuthGuard>
  );
}
