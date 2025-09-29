import React, { useState } from 'react'
import { AdminDashboard } from '../components/AdminDashboard'
import { AdminLogin } from '../components/AdminLogin'

export function AdminPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('adminLoggedIn') === 'true'
  })

  const handleLogin = () => {
    setIsLoggedIn(true)
    localStorage.setItem('adminLoggedIn', 'true')
  }

  if (!isLoggedIn) {
    return <AdminLogin onLogin={handleLogin} />
  }

  return <AdminDashboard />
}