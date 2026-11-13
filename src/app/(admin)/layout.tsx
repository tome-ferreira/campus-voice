import { CampusVoiceAppShell, CampusVoiceAuthGuard } from '@/components';

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <CampusVoiceAuthGuard requiredRole="admin">
      <CampusVoiceAppShell variant="admin">{children}</CampusVoiceAppShell>
    </CampusVoiceAuthGuard>
  );
}
