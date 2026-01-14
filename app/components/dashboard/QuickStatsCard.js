"use client"

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

export default function QuickStatsCard({ accuracy = 82, painLevel = "Low", romImprovement = "+15%" }) {
  const cardRef = useRef(null)
  const statsRef = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!cardRef.current) return

    const ctx = gsap.context(() => {
      try {
        if (statsRef.current && statsRef.current.children.length > 0) {
          gsap.from(statsRef.current.children, {
            opacity: 0,
            y: 30,
            duration: 0.6,
            stagger: 0.15,
            ease: "power3.out"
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

  const getPainColor = (level) => {
    const levels = {
      "Low": "text-success",
      "Medium": "text-warning",
      "High": "text-error"
    }
    return levels[level] || "text-base-content"
  }

  return (
    <div ref={cardRef} className="card bg-base-100 shadow-xl border border-base-300 p-6">
      <h3 className="text-xl font-bold mb-4 text-base-content">Quick Stats</h3>
      <div ref={statsRef} className="space-y-4">
        <div className="p-4 bg-gradient-to-r from-primary/10 to-transparent rounded-lg border-l-4 border-primary">
          <div className="text-sm text-base-content/70">Accuracy</div>
          <div className="text-2xl font-bold text-primary mt-1">{accuracy}%</div>
          <div className="w-full bg-base-300 rounded-full h-2 mt-2">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-1000"
              style={{ width: `${accuracy}%` }}
            ></div>
          </div>
        </div>

        <div className="p-4 bg-gradient-to-r from-secondary/10 to-transparent rounded-lg border-l-4 border-secondary">
          <div className="text-sm text-base-content/70">Pain Level Trend</div>
          <div className={`text-2xl font-bold mt-1 ${getPainColor(painLevel)}`}>
            {painLevel}
          </div>
          <div className="text-xs text-base-content/60 mt-1">↓ Improving</div>
        </div>

        <div className="p-4 bg-gradient-to-r from-accent/10 to-transparent rounded-lg border-l-4 border-accent">
          <div className="text-sm text-base-content/70">ROM Improvement</div>
          <div className="text-2xl font-bold text-accent mt-1">{romImprovement}</div>
          <div className="text-xs text-base-content/60 mt-1">Range of Motion</div>
        </div>
      </div>
    </div>
  )
}

