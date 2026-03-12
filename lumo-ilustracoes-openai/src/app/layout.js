import { ClerkProvider } from '@clerk/nextjs'

export const metadata = {
  title: 'Lumo — AI Illustration Prompt Designer',
  description: 'Crie prompts profissionais para ilustrações com IA',
}

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="pt-BR">
        <body style={{ margin: 0, padding: 0 }}>{children}</body>
      </html>
    </ClerkProvider>
  )
}
