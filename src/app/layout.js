import './globals.css';

export const metadata = {
  title: 'EMRS StockTrack - Inventory Management',
  description: 'Hostel Inventory Management System for EMRS Singareni Telangana Zone 3',
  keywords: 'EMRS, StockTrack, inventory, hostel, management, Singareni, Telangana',
  authors: [{ name: 'EMRS Singareni' }],
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
  themeColor: '#f0c040',
  manifest: '/manifest.json',
  icons: {
    icon: '/icons/icon-192x192.png',
    apple: '/icons/icon-192x192.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'EMRS StockTrack',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body>
        {children}
        <ServiceWorkerRegistrar />
      </body>
    </html>
  );
}

function ServiceWorkerRegistrar() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `
          if ('serviceWorker' in navigator) {
            window.addEventListener('load', function() {
              navigator.serviceWorker.register('/sw.js')
                .then(function(reg) {
                  console.log('SW registered:', reg.scope);
                })
                .catch(function(err) {
                  console.log('SW registration failed:', err);
                });
            });
          }
        `,
      }}
    />
  );
}
