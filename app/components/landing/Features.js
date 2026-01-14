"use client"

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

export default function Features() {
  const sectionRef = useRef(null)
  const itemsRef = useRef(null)

  const items = [
    { 
      title: "Real-time feedback", 
      desc: "Live pose detection and corrective cues.",
      icon: ""
    },
    { 
      title: "Progress analytics", 
      desc: "Charts and reports for ROM, accuracy, and pain.",
      icon: ""
    },
    { 
      title: "Therapist collaboration", 
      desc: "Assign plans and review patient progress.",
      icon: ""
    },
  ];

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!sectionRef.current || !itemsRef.current) return

    const ctx = gsap.context(() => {
      try {
        const cards = Array.from(itemsRef.current?.children || [])
        
        if (cards.length === 0 || !sectionRef.current) return

        gsap.from(cards, {
          opacity: 0,
          y: 60,
          duration: 0.8,
          stagger: 0.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            toggleActions: "play none none none",
            invalidateOnRefresh: true
          }
        })

        // Hover animation
        cards.forEach((card) => {
          if (!card) return
          
          const handleMouseEnter = () => {
            try {
              gsap.to(card, {
                y: -10,
                scale: 1.02,
                duration: 0.3,
                ease: "power2.out"
              })
            } catch (error) {
              console.warn('GSAP hover error:', error)
            }
          }
          
          const handleMouseLeave = () => {
            try {
              gsap.to(card, {
                y: 0,
                scale: 1,
                duration: 0.3,
                ease: "power2.out"
              })
            } catch (error) {
              console.warn('GSAP hover error:', error)
            }
          }

          card.addEventListener('mouseenter', handleMouseEnter)
          card.addEventListener('mouseleave', handleMouseLeave)

          // Store handlers for cleanup
          card._gsapHandlers = { handleMouseEnter, handleMouseLeave }
        })
      } catch (error) {
        console.warn('GSAP animation error:', error)
      }
    }, sectionRef)

    return () => {
      try {
        // Clean up event listeners
        const cards = Array.from(itemsRef.current?.children || [])
        cards.forEach((card) => {
          if (card && card._gsapHandlers) {
            card.removeEventListener('mouseenter', card._gsapHandlers.handleMouseEnter)
            card.removeEventListener('mouseleave', card._gsapHandlers.handleMouseLeave)
            delete card._gsapHandlers
          }
        })
        ctx.revert()
      } catch (error) {
        console.warn('GSAP cleanup error:', error)
      }
    }
  }, [])

  return (
    <section ref={sectionRef} id="features" className="py-20">
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          Powerful Features
        </h2>
        <p className="text-lg text-base-content/70 max-w-2xl mx-auto">
          Everything you need for effective physiotherapy at home
        </p>
      </div>
      
      <div ref={itemsRef} className="grid sm:grid-cols-3 gap-6">
        {items.map((it, index) => (
          <div 
            key={it.title} 
            className="card bg-base-100 shadow-xl hover:shadow-2xl transition-all border border-base-300 text-center p-8 cursor-pointer"
          >
            <div className="text-5xl mb-4">{it.icon}</div>
            <h4 className="font-bold text-xl mb-3 text-base-content">{it.title}</h4>
            <p className="text-base-content/70">{it.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
