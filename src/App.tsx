import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { supabase } from './lib/supabase'
import { AuthForm } from './components/AuthForm'
import { Dashboard } from './components/Dashboard'
import { InstallPrompt } from './components/InstallPrompt'
import { PWADebug } from './components/PWADebug'
import { LandingPage } from './pages/LandingPage'
import { LogoutAndRedirect } from './pages/LogoutAndRedirect'
import { Pricing } from './pages/Pricing'
import { PrivacyPolicy } from './pages/PrivacyPolicy'
import { TermsOfService } from './pages/TermsOfService'
import { CookiePolicy } from './pages/CookiePolicy'
import { DataDeletionPolicy } from './pages/DataDeletionPolicy'
import { PublicCapturePage } from './pages/PublicCapturePage'
import { SupportPage } from './pages/SupportPage'
import { User } from '@supabase/supabase-js'

// Protected Route Component
function ProtectedRoute({ user, children, sessionExpiredMessage, onClearSessionMessage }: { 
  user: User | null; 
  children: React.ReactNode;
  sessionExpiredMessage: string;
  onClearSessionMessage: () => void;
}) {
  if (!user) {
    return <AuthForm onAuthSuccess={() => {}} sessionExpiredMessage={sessionExpiredMessage} onClearSessionMessage={onClearSessionMessage} />
  }
  
  return <>{children}</>
}

// Auth Route Component (for login/signup)
function AuthRoute({ user, sessionExpiredMessage, onClearSessionMessage }: { 
  user: User | null
  sessionExpiredMessage: string
  onClearSessionMessage: () => void
}) {
  const navigate = useNavigate()
  
  const handleAuthSuccess = () => {
    onClearSessionMessage()
    navigate('/dashboard')
  }
  
  if (user) {
    // If already logged in, redirect to dashboard
    return <Navigate to="/dashboard" replace />
  }
  
  return <AuthForm onAuthSuccess={handleAuthSuccess} sessionExpiredMessage={sessionExpiredMessage} onClearSessionMessage={onClearSessionMessage} />
}

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState('')

  useEffect(() => {
    // Check if user is already logged in
    supabase.auth.getSession()
      .then(({ data: { session } }) => {
        setUser(session?.user ?? null)
        setLoading(false)
      })
      .catch((error) => {
        // Handle invalid refresh token errors
        if (error.message && (error.message.includes('Invalid Refresh Token') || 
                              error.message.includes('JWT') || 
                              error.message.includes('expired') ||
                              error.message.includes('invalid'))) {
          // Clear the invalid session from local storage
          supabase.auth.signOut()
          setSessionExpiredMessage('Your session has expired. Please log in again.')
        } else {
          // Only log unexpected errors to console
          console.error('Authentication error:', error)
        }
        setUser(null)
        setLoading(false)
      })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED') {
        setSessionExpiredMessage('')
      }
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleSignOut = () => {
    setUser(null)
    setSessionExpiredMessage('')
  }

  const clearSessionExpiredMessage = () => {
    setSessionExpiredMessage('')
  }
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }
  
  // Force re-render on route changes to prevent white screen
  const forceUpdate = React.useReducer(() => ({}), {})[1];
  React.useEffect(() => {
    const timer = setTimeout(() => forceUpdate(), 100);
    return () => clearTimeout(timer);
  }, [window.location.pathname]);

  return (
    <Router>
      <InstallPrompt />
      <PWADebug />
      <div key={window.location.pathname}>
        <Routes>
        {/* Landing Page */}
        <Route path="/" element={<LandingPage user={user} />} />
        
        {/* Authentication Route */}
        <Route path="/auth" element={<AuthRoute user={user} sessionExpiredMessage={sessionExpiredMessage} onClearSessionMessage={clearSessionExpiredMessage} />} />
        
        {/* Session Synchronization Route */}
        <Route path="/logout-and-redirect" element={<LogoutAndRedirect />} />
        
        {/* Protected Dashboard Route */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute user={user} sessionExpiredMessage={sessionExpiredMessage} onClearSessionMessage={clearSessionExpiredMessage}>
              <Dashboard user={user!} onSignOut={handleSignOut} />
            </ProtectedRoute>
          } 
        />
        
        {/* Pricing Page */}
        <Route path="/pricing" element={<Pricing user={user} />} />
        
        {/* Support Page */}
        <Route path="/support" element={<SupportPage />} />
        
        {/* Policy Pages */}
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-of-service" element={<TermsOfService />} />
        <Route path="/cookie-policy" element={<CookiePolicy />} />
        <Route path="/data-deletion" element={<DataDeletionPolicy />} />
        <Route path="/share/:publicId" element={<PublicCapturePage />} />
        
        {/* Catch all - redirect to landing page */}
        <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App