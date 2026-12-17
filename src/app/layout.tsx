import type { Metadata, Viewport } from 'next';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { CampusVoicePwaRegister } from '@/components';
import { sourceSans } from '@/theme/fonts';
import { theme } from '@/theme/theme';

export const metadata: Metadata = {
  applicationName: 'CampusVoice',
  title: 'CampusVoice',
  description: 'Sugestões e votações da comunidade da ESTG/IPVC',
  appleWebApp: {
    capable: true,
    title: 'CampusVoice',
    statusBarStyle: 'default',
  },
  icons: {
    apple: '/icons/icon-180x180.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F2B000',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-PT" className={sourceSans.variable}>
      <body>
        <CampusVoicePwaRegister />
        <AppRouterCacheProvider>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            {children}
          </ThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
