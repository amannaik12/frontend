import './globals.css'
import Header from './components/ui/Header'
import Footer from './components/ui/Footer'
import ErrorHandler from './components/ErrorHandler'

export const metadata = {
  title: 'Care Companion',
  description: 'AI-assisted physiotherapy exercise monitoring'
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark">
      <body className="min-h-screen flex flex-col">
        <ErrorHandler />
        <Header />
        <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-8">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
