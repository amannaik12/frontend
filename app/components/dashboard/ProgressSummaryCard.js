"use client"

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

export default function ProgressSummaryCard({ streak = 5, totalSessions = 12 }) {
  const cardRef = useRef(null)
  const streakRef = useRef(null)
  const sessionsRef = useRef(null)
  const streakValueRef = useRef(null)
  const sessionsValueRef = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!cardRef.current) return

    const ctx = gsap.context(() => {
      try {
        gsap.from(streakRef.current, {
          opacity: 0,
          x: -20,
          duration: 0.6,
          ease: "power3.out"
        })

        gsap.from(sessionsRef.current, {
          opacity: 0,
          x: -20,
          duration: 0.6,
          delay: 0.2,
          ease: "power3.out"
        })

        // Animate numbers
        if (streakValueRef.current) {
          gsap.from(streakValueRef.current, {
            opacity: 0,
            scale: 0.5,
            duration: 0.8,
            delay: 0.4,
            ease: "back.out(1.7)"
          })
        }

        if (sessionsValueRef.current) {
          gsap.from(sessionsValueRef.current, {
            opacity: 0,
            scale: 0.5,
            duration: 0.8,
            delay: 0.5,
            ease: "back.out(1.7)"
          })
        }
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
    <div ref={cardRef} className="card bg-gradient-to-br from-primary/10 via-secondary/5 to-primary/10 border-primary/20 shadow-xl p-6">
      <h3 className="text-xl font-bold mb-4 text-base-content">Progress Summary</h3>
      <div className="space-y-4">
        <div ref={streakRef} className="flex items-center justify-between p-4 bg-base-100/50 rounded-lg">
          <div>
            <div className="text-sm text-base-content/70">Weekly Streak</div>
            <div ref={streakValueRef} className="text-3xl font-bold text-primary mt-1">
              {streak} {streak === 1 ? 'day' : 'days'}
            </div>
          </div>
          <div className="text-4xl"></div>
        </div>
        
        <div ref={sessionsRef} className="flex items-center justify-between p-4 bg-base-100/50 rounded-lg">
          <div>
            <div className="text-sm text-base-content/70">Total Sessions</div>
            <div ref={sessionsValueRef} className="text-3xl font-bold text-secondary mt-1">
              {totalSessions}
            </div>
          </div>
          <div className="text-4xl"></div>
        </div>
      </div>
    </div>
  )
}

