import Link from 'next/link'

export default function Header() {
  return (
    <header className="w-full bg-base-100 border-b border-base-300 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
            <span className="text-white font-bold text-lg">CC</span>
          </div>
          <div>
            <h1 className="font-semibold text-lg text-base-content">Care Companion</h1>
            <p className="text-xs text-base-content/70">AI-powered physiotherapy at home</p>
          </div>
        </Link>

        <nav className="flex items-center gap-4">
          <Link href="/" className="text-sm hover:text-primary transition-colors">Home</Link>
          <Link href="/patient/auth/login" className="text-sm hover:text-primary transition-colors">Login</Link>
          <Link href="/patient/auth/signup" className="btn btn-primary btn-sm">Sign up</Link>
        </nav>
      </div>
    </header>
  )
}
