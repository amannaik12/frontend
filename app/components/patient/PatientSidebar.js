"use client"

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function PatientSidebar({ userName = "Akanksha" }) {
  const sidebarRef = useRef(null)
  const profileRef = useRef(null)
  const navRef = useRef(null)
  const pathname = usePathname()

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!sidebarRef.current) return

    const ctx = gsap.context(() => {
      try {
        gsap.from(profileRef.current, {
          opacity: 0,
          y: -20,
          duration: 0.6,
          ease: "power3.out"
        })

        if (navRef.current && navRef.current.children.length > 0) {
          gsap.from(navRef.current.children, {
            opacity: 0,
            x: -30,
            duration: 0.5,
            delay: 0.2,
            stagger: 0.08,
            ease: "power2.out"
          })
        }
      } catch (error) {
        console.warn('GSAP animation error:', error)
      }
    }, sidebarRef)

    return () => {
      try {
        ctx.revert()
      } catch (error) {
        console.warn('GSAP cleanup error:', error)
      }
    }
  }, [])

  const navItems = [
    { href: "/patient/dashboard", label: "Dashboard", icon: "📊" },
    { href: "/patient/trainer", label: "Smart Trainer", icon: "🤖" },
    { href: "/patient/history", label: "History", icon: "📈" },
    { href: "/patient/gamification", label: "Gamification", icon: "🎮" },
    { href: "/patient/profile", label: "Profile", icon: "👤" },
    { href: "/patient/settings", label: "Settings", icon: "⚙️" }
  ]

  const isActive = (href) => pathname === href

  return (
    <aside ref={sidebarRef} className="w-64">
      <div className="card bg-base-100 shadow-xl border border-base-300 sticky top-6 p-6">
        <div ref={profileRef} className="flex items-center gap-3 mb-6 pb-4 border-b border-base-300">
          <div className="w-12 h-12 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center text-white font-bold text-lg">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-semibold text-base-content">{userName}</div>
            <div className="text-xs text-base-content/60">Patient</div>
          </div>
        </div>

        <nav ref={navRef} className="flex flex-col gap-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`py-3 px-4 rounded-lg transition-all flex items-center gap-3 ${
                isActive(item.href)
                  ? 'bg-gradient-to-r from-primary/20 to-secondary/20 text-primary font-semibold shadow-md'
                  : 'hover:bg-base-200 text-base-content/70 hover:text-base-content'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  )
}
