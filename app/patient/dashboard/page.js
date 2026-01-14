"use client"

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import WelcomeCard from '../../components/dashboard/WelcomeCard'
import ExercisePlanCard from '../../components/dashboard/ExercisePlanCard'
import ProgressSummaryCard from '../../components/dashboard/ProgressSummaryCard'
import QuickStatsCard from '../../components/dashboard/QuickStatsCard'
import MotivationalQuote from '../../components/dashboard/MotivationalQuote'
import NotificationsPanel from '../../components/dashboard/NotificationsPanel'

export default function PatientDashboard() {
  const pageRef = useRef(null)
  const headerRef = useRef(null)
  const gridRef = useRef(null)

  // Placeholder data - replace with API fetch
  const todayExercises = [
    { id: 1, name: "Shoulder Abduction", sets: 3, reps: 10, duration: "5 min" },
    { id: 2, name: "Knee Extension", sets: 2, reps: 12, duration: "4 min" },
    { id: 3, name: "Neck Stretch", sets: 1, reps: 8, duration: "3 min" }
  ]

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!pageRef.current) return

    const ctx = gsap.context(() => {
      try {
        gsap.from(headerRef.current, {
          opacity: 0,
          y: -20,
          duration: 0.8,
          ease: "power3.out"
        })

        if (gridRef.current && gridRef.current.children.length > 0) {
          gsap.from(gridRef.current.children, {
            opacity: 0,
            y: 40,
            duration: 0.8,
            delay: 0.3,
            stagger: 0.1,
            ease: "power3.out"
          })
        }
      } catch (error) {
        console.warn('GSAP animation error:', error)
      }
    }, pageRef)

    return () => {
      try {
        ctx.revert()
      } catch (error) {
        console.warn('GSAP cleanup error:', error)
      }
    }
  }, [])

  return (
    <div ref={pageRef} className="space-y-6">
      <div ref={headerRef}>
        <WelcomeCard userName="Akanksha" />
      </div>

      <div ref={gridRef} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <ExercisePlanCard exercises={todayExercises} />
          <QuickStatsCard accuracy={82} painLevel="Low" romImprovement="+15%" />
        </div>

        {/* Right Column - Sidebar */}
        <div className="space-y-6">
          <ProgressSummaryCard streak={5} totalSessions={12} />
          <MotivationalQuote />
          <NotificationsPanel />
        </div>
      </div>
    </div>
  )
}
