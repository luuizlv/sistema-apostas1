import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Hermes Planilha',
  description: 'Sistema moderno para gerenciar suas apostas',
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className={inter.className} style={{ backgroundColor: '#000000', color: '#ffffff', margin: 0, padding: 0 }}>
        {children}
      </body>
    </html>
  )
}