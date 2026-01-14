"use client"

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useSearchParams } from 'next/navigation'

export default function SmartTrainerPage() {
  const [isActive, setIsActive] = useState(false)
  const [selectedExercise, setSelectedExercise] = useState('Arm Raise')
  const [repCount, setRepCount] = useState(0)
  const [accuracy, setAccuracy] = useState(0)
  const [postureScore, setPostureScore] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [jointAngles, setJointAngles] = useState({})
  const [sessionData, setSessionData] = useState([])
  
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const pageRef = useRef(null)
  const controlsRef = useRef(null)
  const statsRef = useRef(null)
  const searchParams = useSearchParams()

  const exercises = [
    'Arm Raise',
    'Leg Lift',
    'Neck Stretch',
    'Shoulder Abduction',
    'Knee Extension',
    'Hip Flexion'
  ]

  useEffect(() => {
    // Get exercise from URL params
    const exerciseParam = searchParams?.get('exercise')
    if (exerciseParam) {
      setSelectedExercise(exerciseParam)
    }
  }, [searchParams])

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!pageRef.current) return

    const ctx = gsap.context(() => {
      try {
        gsap.from(controlsRef.current, {
          opacity: 0,
          y: 20,
          duration: 0.8,
          ease: "power3.out"
        })

        if (statsRef.current && statsRef.current.children.length > 0) {
          gsap.from(statsRef.current.children, {
            opacity: 0,
            scale: 0.9,
            duration: 0.6,
            delay: 0.3,
            stagger: 0.1,
            ease: "back.out(1.7)"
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

  useEffect(() => {
    if (isActive && videoRef.current) {
      startWebcam()
    } else {
      stopWebcam()
    }

    return () => {
      stopWebcam()
    }
  }, [isActive])

  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 }
      })
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.play()
        
        // Initialize MediaPipe pose detection
        initializePoseDetection()
      }
    } catch (error) {
      console.error('Error accessing webcam:', error)
      setFeedback('Unable to access webcam. Please check permissions.')
    }
  }

  const stopWebcam = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject
      const tracks = stream.getTracks()
      tracks.forEach(track => track.stop())
      videoRef.current.srcObject = null
    }
  }

  const initializePoseDetection = async () => {
    // MediaPipe Pose initialization
    // Note: This is a placeholder. You'll need to install @mediapipe/pose
    // For now, we'll simulate the pose detection
    
    if (!videoRef.current || !canvasRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    const drawPose = () => {
      if (!isActive || !video || video.readyState !== video.HAVE_ENOUGH_DATA) {
        if (isActive) requestAnimationFrame(drawPose)
        return
      }

      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

      // Simulate pose detection and drawing skeleton
      // In production, use MediaPipe Pose API here
      drawSimulatedSkeleton(ctx, canvas.width, canvas.height)

      // Simulate joint angles and feedback
      simulatePoseAnalysis()

      if (isActive) {
        requestAnimationFrame(drawPose)
      }
    }

    drawPose()
  }

  const drawSimulatedSkeleton = (ctx, width, height) => {
    // Simulated skeleton drawing
    // In production, this would use MediaPipe pose landmarks
    ctx.strokeStyle = '#00ff00'
    ctx.lineWidth = 3

    // Draw some basic lines to simulate skeleton
    const centerX = width / 2
    const centerY = height / 2

    // Head to shoulders
    ctx.beginPath()
    ctx.moveTo(centerX, centerY - 100)
    ctx.lineTo(centerX, centerY - 50)
    ctx.stroke()

    // Shoulders
    ctx.beginPath()
    ctx.moveTo(centerX - 50, centerY - 50)
    ctx.lineTo(centerX + 50, centerY - 50)
    ctx.stroke()

    // Arms (simulated based on exercise)
    if (selectedExercise.includes('Arm')) {
      ctx.beginPath()
      ctx.moveTo(centerX - 50, centerY - 50)
      ctx.lineTo(centerX - 50, centerY + 50)
      ctx.stroke()
    }
  }

  const simulatePoseAnalysis = () => {
    // Simulate real-time analysis
    const simulatedAccuracy = Math.min(95, 70 + Math.random() * 25)
    const simulatedPosture = Math.min(100, 75 + Math.random() * 25)
    
    setAccuracy(Math.round(simulatedAccuracy))
    setPostureScore(Math.round(simulatedPosture))

    // Simulate feedback based on exercise
    const feedbacks = {
      'Arm Raise': ['Raise your arm higher', 'Keep your back straight', 'Good form!'],
      'Leg Lift': ['Lift your leg higher', 'Keep your core engaged', 'Excellent!'],
      'Neck Stretch': ['Slow and steady', 'Hold the position', 'Perfect!']
    }

    const exerciseFeedbacks = feedbacks[selectedExercise] || ['Keep going!', 'Good form!']
    const randomFeedback = exerciseFeedbacks[Math.floor(Math.random() * exerciseFeedbacks.length)]
    
    if (Math.random() > 0.7) {
      setFeedback(randomFeedback)
      speakFeedback(randomFeedback)
    }

    // Simulate joint angles
    setJointAngles({
      shoulder: Math.round(90 + Math.random() * 30),
      elbow: Math.round(150 + Math.random() * 20),
      hip: Math.round(170 + Math.random() * 10)
    })

    // Simulate rep counting (when arm/leg reaches certain position)
    if (Math.random() > 0.95) {
      setRepCount(prev => prev + 1)
    }
  }

  const speakFeedback = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 1.0
      utterance.pitch = 1.0
      speechSynthesis.speak(utterance)
    }
  }

  const handleStartStop = () => {
    setIsActive(!isActive)
    if (!isActive) {
      setRepCount(0)
      setSessionData([])
      setFeedback('Session started! Get ready...')
    } else {
      setFeedback('Session stopped.')
      saveSessionData()
    }
  }

  const saveSessionData = async () => {
    const session = {
      exercise: selectedExercise,
      reps: repCount,
      accuracy: accuracy,
      postureScore: postureScore,
      duration: Date.now(), // Calculate actual duration
      timestamp: new Date().toISOString()
    }

    setSessionData(prev => [...prev, session])

    // Save to backend
    try {
      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(session),
      })

      if (!response.ok) {
        console.error('Failed to save session')
      }
    } catch (error) {
      console.error('Error saving session:', error)
    }
  }

  return (
    <div ref={pageRef} className="space-y-6">
      <div className="card bg-base-100 shadow-xl border border-base-300 p-6">
        <h1 className="text-3xl font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          Smart Trainer - AI Exercise Monitor
        </h1>

        {/* Controls */}
        <div ref={controlsRef} className="flex flex-wrap gap-4 mb-6">
          <div className="form-control flex-1 min-w-[200px]">
            <label className="label">
              <span className="label-text font-semibold">Select Exercise</span>
            </label>
            <select
              className="select select-bordered w-full"
              value={selectedExercise}
              onChange={(e) => setSelectedExercise(e.target.value)}
              disabled={isActive}
            >
              {exercises.map(ex => (
                <option key={ex} value={ex}>{ex}</option>
              ))}
            </select>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-semibold">Action</span>
            </label>
            <button
              className={`btn btn-lg ${isActive ? 'btn-error' : 'btn-primary'} shadow-lg hover:shadow-xl transition-all`}
              onClick={handleStartStop}
            >
              {isActive ? '⏹ Stop Session' : '▶ Start Session'}
            </button>
          </div>
        </div>

        {/* Video and Canvas */}
        <div className="relative bg-base-200 rounded-lg overflow-hidden mb-6" style={{ aspectRatio: '4/3' }}>
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover"
            playsInline
            muted
          />
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full"
            style={{ zIndex: 10 }}
          />
          {!isActive && (
            <div className="absolute inset-0 flex items-center justify-center bg-base-300/80 z-20">
              <div className="text-center">
                <div className="text-6xl mb-4">📹</div>
                <p className="text-xl font-semibold">Click "Start Session" to begin</p>
              </div>
            </div>
          )}
        </div>

        {/* Real-time Feedback */}
        {isActive && feedback && (
          <div className="alert alert-info mb-6 shadow-lg">
            <span className="text-lg font-semibold">💬 {feedback}</span>
          </div>
        )}

        {/* Stats Grid */}
        <div ref={statsRef} className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="stat bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg border border-primary/20 p-4">
            <div className="stat-title text-base-content/70">Reps</div>
            <div className="stat-value text-primary text-3xl">{repCount}</div>
          </div>

          <div className="stat bg-gradient-to-br from-secondary/10 to-secondary/5 rounded-lg border border-secondary/20 p-4">
            <div className="stat-title text-base-content/70">Accuracy</div>
            <div className="stat-value text-secondary text-3xl">{accuracy}%</div>
          </div>

          <div className="stat bg-gradient-to-br from-accent/10 to-accent/5 rounded-lg border border-accent/20 p-4">
            <div className="stat-title text-base-content/70">Posture</div>
            <div className="stat-value text-accent text-3xl">{postureScore}%</div>
          </div>

          <div className="stat bg-gradient-to-br from-success/10 to-success/5 rounded-lg border border-success/20 p-4">
            <div className="stat-title text-base-content/70">Exercise</div>
            <div className="stat-value text-success text-lg">{selectedExercise}</div>
          </div>
        </div>

        {/* Joint Angles Display */}
        {isActive && Object.keys(jointAngles).length > 0 && (
          <div className="mt-6 card bg-base-200 p-4">
            <h3 className="font-semibold mb-3">Joint Angles</h3>
            <div className="grid grid-cols-3 gap-4">
              {Object.entries(jointAngles).map(([joint, angle]) => (
                <div key={joint} className="text-center">
                  <div className="text-sm text-base-content/70 capitalize">{joint}</div>
                  <div className="text-2xl font-bold text-primary">{angle}°</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Progress Bar */}
        {isActive && (
          <div className="mt-6">
            <div className="flex justify-between mb-2">
              <span className="text-sm font-semibold">Session Progress</span>
              <span className="text-sm text-base-content/70">{repCount} reps completed</span>
            </div>
            <progress
              className="progress progress-primary w-full h-4"
              value={repCount}
              max={10}
            ></progress>
          </div>
        )}
      </div>
    </div>
  )
}

