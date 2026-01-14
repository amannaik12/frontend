"use client"

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

export default function Hero() {
  const heroRef = useRef(null)
  const titleRef = useRef(null)
  const subtitleRef = useRef(null)
  const buttonsRef = useRef(null)
  const listRef = useRef(null)
  const imageRef = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const ctx = gsap.context(() => {
      // Check if all refs are available
      if (!titleRef.current || !subtitleRef.current || !buttonsRef.current || 
          !listRef.current || !imageRef.current) {
        return
      }

      try {
        // Animate title
        gsap.from(titleRef.current, {
          opacity: 0,
          y: 50,
          duration: 1,
          ease: "power3.out"
        })

        // Animate subtitle
        gsap.from(subtitleRef.current, {
          opacity: 0,
          y: 30,
          duration: 1,
          delay: 0.2,
          ease: "power3.out"
        })

        // Animate buttons
        if (buttonsRef.current.children.length > 0) {
          gsap.from(buttonsRef.current.children, {
            opacity: 0,
            y: 20,
            duration: 0.8,
            delay: 0.4,
            stagger: 0.1,
            ease: "power3.out"
          })
        }

        // Animate list items
        if (listRef.current.children.length > 0) {
          gsap.from(listRef.current.children, {
            opacity: 0,
            x: -20,
            duration: 0.6,
            delay: 0.6,
            stagger: 0.1,
            ease: "power2.out"
          })
        }

        // Animate image with floating effect
        gsap.from(imageRef.current, {
          opacity: 0,
          scale: 0.8,
          duration: 1,
          delay: 0.3,
          ease: "power3.out"
        })

        // Floating animation for image
        gsap.to(imageRef.current, {
          y: -20,
          duration: 2,
          repeat: -1,
          yoyo: true,
          ease: "power1.inOut",
          delay: 1.3
        })
      } catch (error) {
        console.warn('GSAP animation error:', error)
      }
    }, heroRef)

    return () => {
      try {
        ctx.revert()
      } catch (error) {
        console.warn('GSAP cleanup error:', error)
      }
    }
  }, [])

  return (
    <section ref={heroRef} className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center min-h-[80vh]">
      <div>
        <h2 
          ref={titleRef}
          className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"
        >
          Care Companion — AI-assisted physiotherapy at home
        </h2>
        <p 
          ref={subtitleRef}
          className="mt-6 text-lg text-base-content/80 leading-relaxed"
        >
          Real-time pose tracking, joint-angle feedback, and progress analytics — all on your browser using your webcam.
        </p>

        <div ref={buttonsRef} className="mt-8 flex flex-wrap gap-4">
          <a 
            href="/patient/auth/signup" 
            className="btn btn-primary btn-lg px-8 shadow-lg hover:shadow-xl transition-all hover:scale-105"
          >
            Get Started
          </a>
          <a 
            href="#features" 
            className="btn btn-outline btn-lg px-8 hover:btn-primary transition-all"
          >
            Learn More
          </a>
        </div>

        <ul ref={listRef} className="mt-10 space-y-3 text-base-content/70">
          <li className="flex items-center gap-3">
            <span className="text-primary text-xl">✓</span>
            <span>Runs in the browser with MediaPipe</span>
          </li>
          <li className="flex items-center gap-3">
            <span className="text-primary text-xl">✓</span>
            <span>Therapist-assigned plans & progress tracking</span>
          </li>
          <li className="flex items-center gap-3">
            <span className="text-primary text-xl">✓</span>
            <span>Gamification & motivation</span>
          </li>
        </ul>
      </div>

      <div ref={imageRef} className="flex justify-center items-center">
        <div className="relative w-full max-w-md">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-3xl blur-3xl"></div>
          <div className="relative bg-base-100 rounded-3xl p-8 shadow-2xl border border-base-300">
            <div className="aspect-square bg-gradient-to-br from-primary/10 to-secondary/10 rounded-2xl flex items-center justify-center">
              <svg className="w-32 h-32 text-primary opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
