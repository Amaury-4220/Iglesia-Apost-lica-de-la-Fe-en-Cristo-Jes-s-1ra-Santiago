// app/layout.js
import './globals.css';
import RegisterServiceWorker from '../components/RegisterServiceWorker';

export const metadata = {
  title: 'Danny Carter | Ministro de Dios | Iglesia Apostólica',
  description: 'Biblia y Ministerio Danny Carter — herramientas bíblicas y de preparación ministerial.',
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon-32.png',
    apple: '/apple-touch-icon.png',
  },
};

export const viewport = {
  themeColor: '#0A2342',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <RegisterServiceWorker />
        {children}
      </body>
    </html>
  );
}
