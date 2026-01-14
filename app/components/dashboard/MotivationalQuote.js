"use client"

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

const quotes = [
  "Keep up the great work! 💪",
  "Every rep counts! You're doing amazing! 🌟",
  "Progress is progress, no matter how small! ✨",
  "You're stronger than you think! ",
  "Consistency is key! Keep going! "
]

export default function MotivationalQuote() {
  const cardRef = useRef(null)
  const quoteRef = useRef(null)
  const randomQuote = quotes[Math.floor(Math.random() * quotes.length)]

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!cardRef.current) return

    const ctx = gsap.context(() => {
      try {
        gsap.from(quoteRef.current, {
          opacity: 0,
          scale: 0.9,
          duration: 0.8,
          ease: "power3.out"
        })

        // Subtle pulse animation
        gsap.to(quoteRef.current, {
          scale: 1.02,
          duration: 2,
          repeat: -1,
          yoyo: true,
          ease: "power1.inOut",
          delay: 1
        })
      } catch (error) {
        console.warn('GSAP animation error:', error)
      }
    }, cardRef)

    return () => {
      try {
        ctx.revert()
      } catch (error) {
        console.warn('GSAP cleanup error:', error)
      }
    }
  }, [])

  return (
    <div ref={cardRef} className="card bg-gradient-to-r from-primary/20 via-secondary/20 to-primary/20 border-primary/30 shadow-xl p-6 text-center">
      <p ref={quoteRef} className="text-xl font-semibold text-base-content">
        {randomQuote}
      </p>
    </div>
  )
}

