"use client"

import PatientSidebar from '../components/patient/PatientSidebar'

export default function PatientLayout({ children }) {
  return (
    <div className="flex gap-6 min-h-screen bg-base-200 p-6">
      <PatientSidebar userName="Akanksha" />
      <main className="flex-1 max-w-7xl">
        {children}
      </main>
    </div>
  )
}
