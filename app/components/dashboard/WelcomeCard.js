"use client"

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

export default function WelcomeCard({ userName = "Akanksha" }) {
  const cardRef = useRef(null)
  const greetingRef = useRef(null)
  const messageRef = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!cardRef.current) return

    const ctx = gsap.context(() => {
      try {
        gsap.from(greetingRef.current, {
          opacity: 0,
          y: 30,
          duration: 0.8,
          ease: "power3.out"
        })

        gsap.from(messageRef.current, {
          opacity: 0,
          y: 20,
          duration: 0.8,
          delay: 0.2,
          ease: "power3.out"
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

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return "Good Morning"
    if (hour < 18) return "Good Afternoon"
    return "Good Evening"
  }

  return (
    <div ref={cardRef} className="card bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20 shadow-xl p-6">
      <h2 ref={greetingRef} className="text-3xl font-bold text-base-content">
        {getGreeting()}, {userName} 
      </h2>
      <p ref={messageRef} className="text-base-content/70 mt-2">
        Here's your progress and today's plan.
      </p>
    </div>
  )
}

