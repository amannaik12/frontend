"use client"

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import Link from 'next/link'

export default function ExercisePlanCard({ exercises = [] }) {
  const cardRef = useRef(null)
  const titleRef = useRef(null)
  const exercisesRef = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!cardRef.current) return

    const ctx = gsap.context(() => {
      try {
        gsap.from(titleRef.current, {
          opacity: 0,
          y: 20,
          duration: 0.6,
          ease: "power3.out"
        })

        if (exercisesRef.current && exercisesRef.current.children.length > 0) {
          gsap.from(exercisesRef.current.children, {
            opacity: 0,
            x: -30,
            duration: 0.6,
            delay: 0.3,
            stagger: 0.1,
            ease: "power2.out"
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
  }, [exercises])

  return (
    <div ref={cardRef} className="card bg-base-100 shadow-xl border border-base-300 p-6">
      <h3 ref={titleRef} className="text-xl font-bold mb-4 text-base-content">
        Today's Exercise Plan
      </h3>
      <div ref={exercisesRef} className="space-y-3">
        {exercises.length > 0 ? (
          exercises.map((exercise, index) => (
            <div
              key={exercise.id || index}
              className="border border-base-300 rounded-lg p-4 hover:shadow-md transition-all hover:scale-[1.02] bg-base-200/50"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="font-semibold text-base-content">{exercise.name}</div>
                  <div className="text-sm text-base-content/70 mt-1">
                    Sets: {exercise.sets} • Reps: {exercise.reps}
                  </div>
                  {exercise.duration && (
                    <div className="text-xs text-base-content/60 mt-1">
                      Duration: {exercise.duration}
                    </div>
                  )}
                </div>
                <Link 
                  href={`/patient/trainer?exercise=${encodeURIComponent(exercise.name)}`}
                  className="btn btn-primary btn-sm px-6 shadow-lg hover:shadow-xl transition-all hover:scale-105"
                >
                  Start
                </Link>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-base-content/60">
            <p>No exercises assigned for today. Check back later!</p>
          </div>
        )}
      </div>
    </div>
  )
}

