"use client"

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Hero from './components/landing/Hero'
import Features from './components/landing/Features'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

export default function HomePage() {
  const ctaRef = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!ctaRef.current) return

    const ctx = gsap.context(() => {
      try {
        gsap.from(ctaRef.current, {
          opacity: 0,
          y: 40,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ctaRef.current,
            start: "top 80%",
            toggleActions: "play none none none",
            invalidateOnRefresh: true
          }
        })
      } catch (error) {
        console.warn('GSAP animation error:', error)
      }
    }, ctaRef)

    return () => {
      try {
        ctx.revert()
      } catch (error) {
        console.warn('GSAP cleanup error:', error)
      }
    }
  }, [])

  return (
    <div className="space-y-20">
      <Hero />
      
      <div className="max-w-6xl mx-auto">
        <Features />
      </div>

      <section 
        ref={ctaRef}
        className="max-w-4xl mx-auto card bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20 shadow-2xl p-12 text-center"
      >
        <h3 className="text-3xl font-bold mb-4 text-base-content">Ready to get started?</h3>
        <p className="text-lg text-base-content/70 mb-8 max-w-2xl mx-auto">
          Sign up as a patient or therapist and experience real-time feedback with AI-powered physiotherapy monitoring.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <a 
            href="/patient/auth/signup" 
            className="btn btn-primary btn-lg px-8 shadow-lg hover:shadow-xl transition-all hover:scale-105"
          >
            Create Account
          </a>
          <a 
            href="/patient/auth/login" 
            className="btn btn-outline btn-lg px-8 hover:btn-primary transition-all"
          >
            Login
          </a>
        </div>
      </section>
    </div>
  )
}
