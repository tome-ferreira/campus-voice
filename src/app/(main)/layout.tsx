import { CampusVoiceAppShell, CampusVoiceAuthGuard } from '@/components';
import { NotificationsProvider } from '@/lib/notifications';

export default function MainLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <CampusVoiceAuthGuard requiredRole="user">
      <NotificationsProvider>
        <CampusVoiceAppShell>{children}</CampusVoiceAppShell>
      </NotificationsProvider>
    </CampusVoiceAuthGuard>
  );
}
