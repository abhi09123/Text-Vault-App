import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export function LogoutAndRedirect() {
  const navigate = useNavigate()

  useEffect(() => {
    const performLogoutAndRedirect = async () => {
      try {
        // Sign out from the web dashboard's Supabase client
        await supabase.auth.signOut()
        console.log('Web dashboard session cleared')
      } catch (error) {
        console.error('Error signing out from web dashboard:', error)
      } finally {
        // After signing out, redirect to the dashboard (which will then handle re-authentication)
        navigate('/auth', { replace: true })
      }
    }

    performLogoutAndRedirect()
  }, [navigate])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Synchronizing dashboard session...</p>
        <p className="text-sm text-gray-500 mt-2">Clearing previous session and redirecting...</p>
        <p className="text-sm text-gray-500 mt-2">Clearing previous session and redirecting...</p>
      </div>
    </div>
  )
}