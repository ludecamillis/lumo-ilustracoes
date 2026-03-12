import { SignIn } from '@clerk/nextjs'

export default function Page() {
  return (
    <div style={{ minHeight: '100vh', background: '#070707', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <SignIn />
    </div>
  )
}
