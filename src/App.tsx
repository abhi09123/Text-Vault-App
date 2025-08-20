import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { supabase } from './lib/supabase'
import { AuthForm } from './components/AuthForm'
import { Dashboard } from './components/Dashboard'
import { CaptureFromShare } from './components/CaptureFromShare'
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
import { ContactUs } from './pages/ContactUs'
import { PaymentSuccess } from './pages/PaymentSuccess'
import { TestWebShare } from './pages/TestWebShare'
import { AdminPage } from './pages/AdminPage'
import { Checkout } from './pages/Checkout'
import { ErrorBoundary } from './components/ErrorBoundary'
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
    
    // Check for returnTo parameter
    const urlParams = new URLSearchParams(window.location.search)
    const returnTo = urlParams.get('returnTo')
    const isShared = urlParams.get('shared') === 'true'
    
    if (returnTo === 'capture' && isShared) {
      navigate('/capture?shared=true')
    } else if (returnTo) {
      navigate(`/${returnTo}`)
    } else {
      navigate('/dashboard')
    }
  }
  
  if (user) {
    // If already logged in, check for returnTo parameter
    const urlParams = new URLSearchParams(window.location.search)
    const returnTo = urlParams.get('returnTo')
    const isShared = urlParams.get('shared') === 'true'
    
    if (returnTo === 'capture' && isShared) {
      return <Navigate to="/capture?shared=true" replace />
    } else if (returnTo) {
      return <Navigate to={`/${returnTo}`} replace />
    } else {
      return <Navigate to="/dashboard" replace />
    }
  }
  
  return <AuthForm onAuthSuccess={handleAuthSuccess} sessionExpiredMessage={sessionExpiredMessage} onClearSessionMessage={onClearSessionMessage} />
}

function App() {
  console.log('App component loading...')
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState('')

  useEffect(() => {
    // Check for shared content redirect
    const urlParams = new URLSearchParams(window.location.search)
    const isShared = urlParams.get('shared') === 'true'
    const redirectTo = urlParams.get('redirect')
    
    if (isShared && redirectTo === 'capture') {
      // Clear the URL parameters and redirect to capture page
      window.history.replaceState({}, document.title, window.location.pathname)
      // We'll handle the redirect after auth check
    }

    // Check if user is already logged in
    supabase.auth.getSession()
      .then(({ data: { session } }) => {
        setUser(session?.user ?? null)
        setLoading(false)
        
        // Handle shared content redirect after auth check
        if (isShared && redirectTo === 'capture') {
          if (session?.user) {
            // User is logged in, redirect to capture page
            window.location.href = '/capture?shared=true'
          } else {
            // User not logged in, redirect to auth with return URL
            window.location.href = '/auth?returnTo=capture&shared=true'
          }
        }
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
        
        // Handle shared content redirect for unauthenticated users
        if (isShared && redirectTo === 'capture') {
          window.location.href = '/auth?returnTo=capture&shared=true'
        }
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

  return (
    <ErrorBoundary>
      <Router>
        <InstallPrompt />
        <PWADebug />
        <Routes>
        {/* Landing Page with Checkout handling */}
        <Route
          path="/"
          element={
            // Check if URL has _ptxn parameter for checkout
            new URLSearchParams(window.location.search).has('_ptxn') ? (
              <Checkout />
            ) : user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <LandingPage user={user} />
            )
          }
        />
        
        {/* Landing Page (explicit route for when users want to see it) */}
        <Route path="/home" element={<LandingPage user={user} />} />
        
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
        
        {/* Protected Capture Route - for Web Share Target API */}
        <Route
          path="/capture"
          element={
            <ProtectedRoute user={user} sessionExpiredMessage={sessionExpiredMessage} onClearSessionMessage={clearSessionExpiredMessage}>
              <CaptureFromShare user={user!} />
            </ProtectedRoute>
          }
        />
        
        {/* Pricing Page */}
        <Route path="/pricing" element={<Pricing user={user} />} />
        
        {/* Payment Success Page */}
        <Route path="/payment/success" element={<PaymentSuccess user={user} />} />
        
        {/* Support Page */}
        <Route path="/support" element={<SupportPage />} />
        
        {/* Contact Us Page */}
        <Route path="/contact" element={<ContactUs />} />
        
        {/* Admin Page */}
        <Route path="/admin" element={<AdminPage />} />
        
        {/* Test Web Share (Development only) */}
        <Route path="/test-web-share" element={<TestWebShare />} />
        
        {/* Policy Pages */}
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-of-service" element={<TermsOfService />} />
        <Route path="/cookie-policy" element={<CookiePolicy />} />
        <Route path="/data-deletion" element={<DataDeletionPolicy />} />
        <Route path="/share/:publicId" element={<PublicCapturePage />} />
        
        {/* Catch all - redirect to landing page */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  </ErrorBoundary>
)
}

export default App