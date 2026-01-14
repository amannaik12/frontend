export default function Footer() {
  return (
    <footer className="w-full border-t border-base-300 bg-base-100 mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-6 text-sm text-base-content/70 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>© {new Date().getFullYear()} Care Companion. All rights reserved.</div>
        <div className="flex gap-6">
          <a href="/privacy" className="hover:text-primary transition-colors">Privacy</a>
          <a href="/tos" className="hover:text-primary transition-colors">Terms</a>
          <a href="/contact" className="hover:text-primary transition-colors">Contact</a>
        </div>
      </div>
    </footer>
  )
}
