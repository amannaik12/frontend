"use client"

import { useState } from 'react'
import Link from 'next/link'

export default function SignupPage() {
  const [role, setRole] = useState('patient')
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    age: '',
    condition: '',
    qualification: '',
    licenseId: ''
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // Handle signup logic here
    console.log('Signup:', { role, ...formData })
  }

  return (
    <div className="min-h-[calc(100vh-200px)] -mx-4 sm:-mx-6 -my-8 flex items-center justify-center bg-base-200 px-4 py-12">
      <div className="card bg-base-100 shadow-2xl w-full max-w-2xl">
        <div className="card-body">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-primary mb-2">Create Your Account</h1>
            <p className="text-base-content/70">Join Care Companion and start your recovery journey</p>
          </div>

          <div className="mb-6">
            <label className="label">
              <span className="label-text font-semibold">I am a</span>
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold">Full Name</span>
                </label>
                <input
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  className="input input-bordered w-full"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold">Email</span>
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  className="input input-bordered w-full"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold">Password</span>
                </label>
                <input
                  type="password"
                  name="password"
                  placeholder="Create a password"
                  className="input input-bordered w-full"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold">Confirm Password</span>
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  className="input input-bordered w-full"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {role === 'patient' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">Age</span>
                  </label>
                  <input
                    type="number"
                    name="age"
                    placeholder="Enter your age"
                    className="input input-bordered w-full"
                    value={formData.age}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">Medical Condition (Optional)</span>
                  </label>
                  <input
                    type="text"
                    name="condition"
                    placeholder="e.g., Lower back pain"
                    className="input input-bordered w-full"
                    value={formData.condition}
                    onChange={handleChange}
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">Qualification</span>
                  </label>
                  <input
                    type="text"
                    name="qualification"
                    placeholder="e.g., DPT, MPT"
                    className="input input-bordered w-full"
                    value={formData.qualification}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">License ID</span>
                  </label>
                  <input
                    type="text"
                    name="licenseId"
                    placeholder="Enter your license number"
                    className="input input-bordered w-full"
                    value={formData.licenseId}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            )}

            <div className="form-control mt-6">
              <button type="submit" className="btn btn-primary w-full">
                Create Account
              </button>
            </div>
          </form>

          <div className="divider">OR</div>

          <div className="text-center">
            <p className="text-sm text-base-content/70">
              Already have an account?{' '}
              <Link href="/patient/auth/login" className="link link-primary font-semibold">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
