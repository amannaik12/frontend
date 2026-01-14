"use client"

import { useState } from 'react'
import Link from 'next/link'

export default function LoginPage() {
  const [role, setRole] = useState('patient')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    // Handle login logic here
    console.log('Login:', { role, email, password, rememberMe })
  }

  return (
    <div className="min-h-[calc(100vh-200px)] -mx-4 sm:-mx-6 -my-8 flex items-center justify-center bg-base-200 px-4 py-12">
      <div className="card bg-base-100 shadow-2xl w-full max-w-md">
        <div className="card-body">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-primary mb-2">Welcome Back</h1>
            <p className="text-base-content/70">Sign in to continue your physiotherapy journey</p>
          </div>

          <div className="mb-6">
            <label className="label">
              <span className="label-text font-semibold"></span>
            </label>
            <div className="join w-full">
              <button
                onClick={() => setRole('patient')}
                className={`join-item btn flex-1 ${role === 'patient' ? 'btn-primary' : 'btn-outline'}`}
              >
                Patient
              </button>
              <button
                onClick={() => setRole('therapist')}
                className={`join-item btn flex-1 ${role === 'therapist' ? 'btn-primary' : 'btn-outline'}`}
              >
                Therapist
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold">Email</span>
              </label>
              <input
                type="email"
                placeholder="Enter your email"
                className="input input-bordered w-full"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold">Password</span>
              </label>
              <input
                type="password"
                placeholder="Enter your password"
                className="input input-bordered w-full"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="label cursor-pointer gap-2">
                <input
                  type="checkbox"
                  className="checkbox checkbox-primary checkbox-sm"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span className="label-text">Remember me</span>
              </label>
              <Link href="#" className="label-text-alt link link-hover text-primary">
                Forgot password?
              </Link>
            </div>

            <div className="form-control mt-6">
              <button type="submit" className="btn btn-primary w-full">
                Sign In
              </button>
            </div>
          </form>

          <div className="divider">OR</div>

          <div className="text-center">
            <p className="text-sm text-base-content/70">
              Don't have an account?{' '}
              <Link href="/patient/auth/signup" className="link link-primary font-semibold">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
