import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AI Chat - Powerful Multi-Model Chat Application',
  description: 'A powerful AI chat application supporting multiple AI providers including OpenAI, OpenRouter, Hugging Face, and Groq with advanced features and parameters.',
  keywords: ['AI', 'Chat', 'OpenAI', 'GPT', 'Claude', 'ChatGPT', 'Artificial Intelligence'],
  authors: [{ name: 'MiniMax Agent' }],
  viewport: 'width=device-width, initial-scale=1',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        {children}
      </body>
    </html>
  )
}