"use client"

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

export default function NotificationsPanel({ notifications = [] }) {
  const cardRef = useRef(null)
  const titleRef = useRef(null)
  const notificationsRef = useRef(null)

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

        if (notificationsRef.current && notificationsRef.current.children.length > 0) {
          gsap.from(notificationsRef.current.children, {
            opacity: 0,
            x: 30,
            duration: 0.5,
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
  }, [notifications])

  const defaultNotifications = [
    { id: 1, type: "plan", message: "New exercise plan assigned by your therapist", time: "2 hours ago", unread: true },
    { id: 2, type: "message", message: "Message from Dr. Smith: Great progress this week!", time: "1 day ago", unread: false },
    { id: 3, type: "update", message: "Your progress report is ready", time: "2 days ago", unread: false }
  ]

  const displayNotifications = notifications.length > 0 ? notifications : defaultNotifications

  const getNotificationIcon = (type) => {
    switch (type) {
      case "plan": return "📋"
      case "message": return "💬"
      case "update": return "📊"
      default: return "🔔"
    }
  }

  return (
    <div ref={cardRef} className="card bg-base-100 shadow-xl border border-base-300 p-6">
      <h3 ref={titleRef} className="text-xl font-bold mb-4 text-base-content flex items-center gap-2">
        <span>🔔</span> Notifications
      </h3>
      <div ref={notificationsRef} className="space-y-3 max-h-96 overflow-y-auto">
        {displayNotifications.map((notification) => (
          <div
            key={notification.id}
            className={`p-4 rounded-lg border ${
              notification.unread 
                ? 'bg-primary/10 border-primary/30 shadow-md' 
                : 'bg-base-200/50 border-base-300'
            } hover:shadow-md transition-all cursor-pointer`}
          >
            <div className="flex items-start gap-3">
              <div className="text-2xl">{getNotificationIcon(notification.type)}</div>
              <div className="flex-1">
                <p className={`text-sm ${notification.unread ? 'font-semibold' : 'font-normal'} text-base-content`}>
                  {notification.message}
                </p>
                <p className="text-xs text-base-content/60 mt-1">{notification.time}</p>
              </div>
              {notification.unread && (
                <div className="w-2 h-2 bg-primary rounded-full"></div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

