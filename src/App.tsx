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
import { PaddleSuccess } from './pages/PaddleSuccess'

import { TestWebShare } from './pages/TestWebShare'
import { AdminPage } from './pages/AdminPage'
import { HelpPage } from './pages/HelpPage'
import { ChatGPTExporterLanding } from './pages/ChatGPTExporterLanding'
import { ExportChatGPTFree } from './pages/ExportChatGPTFree'
import ChromeExtensionNotes from './pages/ChromeExtensionNotes'
import PKMSLanding from './pages/PKMSLanding'
import { DownloadPage } from './pages/DownloadPage'

import { SaveChatGPTResponsesBlog } from './pages/SaveChatGPTResponsesBlog'
import { ExportChatGPTBlog } from './pages/ExportChatGPTBlog'
import { SaveOnlineNotesBlog } from './pages/SaveOnlineNotesBlog'
import { StudentNoteTakingBlog } from './pages/StudentNoteTakingBlog'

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
  const [networkError, setNetworkError] = useState(false)

  useEffect(() => {
    // Check for shared content redirect
    const urlParams = new URLSearchParams(window.location.search)
    const isShared = urlParams.get('shared') === 'true'
    const redirectTo = urlParams.get('redirect')
    const sharedText = urlParams.get('text')
    const sharedTitle = urlParams.get('title')
    
    // Handle Android share intent
    if (isShared && sharedText) {
      // Store shared data in sessionStorage for the capture page
      sessionStorage.setItem('sharedText', sharedText)
      if (sharedTitle) {
        sessionStorage.setItem('sharedTitle', sharedTitle)
      }
      // Clear URL parameters
      window.history.replaceState({}, document.title, window.location.pathname)
    }
    
    if (isShared && redirectTo === 'capture') {
      // Clear the URL parameters and redirect to capture page
      window.history.replaceState({}, document.title, window.location.pathname)
      // We'll handle the redirect after auth check
    }

    // Add network error detection
    const networkTimeout = setTimeout(() => {
      if (loading) {
        console.warn('Network timeout detected')
        setNetworkError(true)
        setLoading(false)
      }
    }, 15000) // 15 second timeout for mobile

    // Check if user is already logged in
    supabase.auth.getSession()
      .then(({ data: { session } }) => {
        clearTimeout(networkTimeout)
        console.log('🔐 Auth Session:', {
          session: session,
          user: session?.user,
          userId: session?.user?.id,
          userEmail: session?.user?.email
        })
        setUser(session?.user ?? null)
        setLoading(false)
        setNetworkError(false)
        
        // Handle shared content redirect after auth check
        if (isShared && (redirectTo === 'capture' || sharedText)) {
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
        clearTimeout(networkTimeout)
        // Handle invalid refresh token errors
        if (error.message && (error.message.includes('Invalid Refresh Token') ||
                              error.message.includes('JWT') ||
                              error.message.includes('expired') ||
                              error.message.includes('invalid'))) {
          // Clear the invalid session from local storage
          supabase.auth.signOut()
          setSessionExpiredMessage('Your session has expired. Please log in again.')
        } else {
          // Check if it's a network error
          if (error.message?.includes('fetch') || error.message?.includes('network') || !navigator.onLine) {
            setNetworkError(true)
          }
          console.error('Authentication error:', error)
        }
        setUser(null)
        setLoading(false)
        
        // Handle shared content redirect for unauthenticated users
        if (isShared && (redirectTo === 'capture' || sharedText)) {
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Text Vault...</p>
          <p className="text-xs text-gray-400 mt-2">If this takes too long, try refreshing</p>
        </div>
      </div>
    )
  }

  if (networkError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <div className="text-red-500 text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-800 mb-4">Connection Problem</h2>
          <p className="text-gray-600 mb-6">
            Unable to connect to Text Vault. Please check your internet connection and try again.
          </p>
          <div className="space-y-3">
            <button
              onClick={() => {
                setNetworkError(false)
                setLoading(true)
                window.location.reload()
              }}
              className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              Try Again
            </button>
            <button
              onClick={() => {
                localStorage.clear()
                sessionStorage.clear()
                window.location.reload()
              }}
              className="w-full px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
            >
              Clear Data & Retry
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-4">
            Online: {navigator.onLine ? 'Yes' : 'No'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen w-full max-w-full overflow-x-hidden">
        <Router>
          <InstallPrompt />
          <PWADebug />
          <Routes>
        {/* Landing Page - redirect to dashboard if authenticated */}
        <Route
          path="/"
          element={
            user ? <Navigate to="/dashboard" replace /> : <LandingPage user={user} />
          }
        />
        
        {/* Landing Page (explicit route for when users want to see it) */}
        <Route path="/home" element={<LandingPage user={user} />} />
        
        {/* ChatGPT Exporter Landing Page */}
        <Route path="/Chatgpt-Exporter" element={<ChatGPTExporterLanding />} />
        
        {/* Export ChatGPT Free Landing Page */}
        <Route path="/export-chatgpt-conversations-easily" element={<ExportChatGPTFree />} />
        
        {/* Chrome Extension for Notes Landing Page */}
        <Route path="/chrome-extension-for-notes" element={<ChromeExtensionNotes />} />
        
        {/* PKMS Landing Page */}
        <Route path="/pkms" element={<PKMSLanding />} />
        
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
        

        

        
        {/* Support Page */}
        <Route path="/support" element={<SupportPage />} />
        
        {/* Help Page */}
        <Route path="/help" element={<HelpPage user={user} />} />
        
        {/* Download Page */}
        <Route path="/download" element={<DownloadPage />} />
        
        {/* Blog Posts */}
        <Route path="/blog/export-chatgpt-conversations" element={<ExportChatGPTBlog />} />
        <Route path="/blog/save-chatgpt-responses" element={<SaveChatGPTResponsesBlog />} />
        <Route path="/blog/save-online-notes" element={<SaveOnlineNotesBlog />} />
        <Route path="/blog/student-note-taking-app" element={<StudentNoteTakingBlog />} />
        
        {/* Contact Us Page */}
        <Route path="/contact" element={<ContactUs />} />
        
        {/* Paddle Success Page */}
        <Route path="/paddle-success" element={<PaddleSuccess user={user} />} />
        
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
      </div>
    </ErrorBoundary>
  )
}

export default App