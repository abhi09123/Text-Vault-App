import React, { useState } from 'react'
import { AdminDashboard } from '../components/AdminDashboard'
import { AdminLogin } from '../components/AdminLogin'

export function AdminPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  if (!isLoggedIn) {
    return <AdminLogin onLogin={() => setIsLoggedIn(true)} />
  }

  return <AdminDashboard />
}