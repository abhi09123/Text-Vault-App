import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { AdminDashboard } from '../components/AdminDashboard'
import { Navigate } from 'react-router-dom'

export function AdminPage() {
  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  // Add your admin email here
  const ADMIN_EMAILS = ['your-admin-email@example.com']

  useEffect(() => {
    checkAdminAccess()
  }, [])

  const checkAdminAccess = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      
      if (user && ADMIN_EMAILS.includes(user.email)) {
        setIsAdmin(true)
      }
    } catch (error) {
      console.error('Admin check error:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  if (!user || !isAdmin) {
    return <Navigate to="/dashboard" replace />
  }

  return <AdminDashboard />
}