import { CampusVoiceAppShell, CampusVoiceAuthGuard } from '@/components';
import { NotificationsProvider } from '@/lib/notifications';

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <CampusVoiceAuthGuard requiredRole="admin">
      <NotificationsProvider>
        <CampusVoiceAppShell variant="admin">{children}</CampusVoiceAppShell>
      </NotificationsProvider>
    </CampusVoiceAuthGuard>
  );
}
