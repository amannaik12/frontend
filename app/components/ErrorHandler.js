"use client"

import { useEffect } from 'react'

export default function ErrorHandler() {
  useEffect(() => {
    // Suppress browser extension errors
    const handleError = (e) => {
      if (e.message && e.message.includes('Receiving end does not exist')) {
        e.preventDefault()
        return false
      }
    }

    // Suppress unhandled promise rejections from extensions
    const handleRejection = (e) => {
      if (e.reason && e.reason.message && e.reason.message.includes('Receiving end does not exist')) {
        e.preventDefault()
        return false
      }
    }

    window.addEventListener('error', handleError, true)
    window.addEventListener('unhandledrejection', handleRejection)

    return () => {
      window.removeEventListener('error', handleError, true)
      window.removeEventListener('unhandledrejection', handleRejection)
    }
  }, [])

  return null
}

