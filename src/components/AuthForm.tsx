import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Mail, Lock, User, AlertCircle } from 'lucide-react'
import { AppHeader } from './AppHeader'
import { validateEmail, validatePassword, sanitizeString } from '../lib/validation'

interface AuthFormProps {
  onAuthSuccess: () => void
  sessionExpiredMessage?: string
  onClearSessionMessage?: () => void
}

export function AuthForm({ onAuthSuccess, sessionExpiredMessage, onClearSessionMessage }: AuthFormProps) {
  const [isLogin, setIsLogin] = useState(true)
  const [isResettingPassword, setIsResettingPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [resetEmail, setResetEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Clear session expired message when component mounts or form mode changes
  useEffect(() => {
    if (onClearSessionMessage) {
      onClearSessionMessage()
    }
  }, [isLogin, onClearSessionMessage])
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')
    if (onClearSessionMessage) {
      onClearSessionMessage()
    }

    try {
      // Validate inputs
      const cleanEmail = sanitizeString(email, 254)
      const cleanPassword = sanitizeString(password, 128)
      
      if (!validateEmail(cleanEmail)) {
        throw new Error('Please enter a valid email address')
      }
      
      if (!validatePassword(cleanPassword)) {
        throw new Error('Password must be 6-128 characters long')
      }
      
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: cleanPassword,
        })
        if (error) throw error
        setSuccess('Login successful! You are now logged into the web dashboard. Note: You\'ll need to log in separately for the Chrome extension.')
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password: cleanPassword,
        })
        if (error) throw error
        
        // Auth confirmation email handled by Supabase
        
        // Check if email confirmation is required
        if (!data.session) {
          // Email confirmation is required
          setSuccess(`Account created successfully! 📧 Please check your email inbox for a confirmation link to activate your account. 
          
Don't forget to check your:
• Spam/Junk folder
• Promotions folder (Gmail)
• Social folder (Gmail)

Once you click the confirmation link in the email, you'll be able to log in to both the web dashboard and Chrome extension.`)
          // Don't call onAuthSuccess() since user needs to confirm email first
          setLoading(false)
          return
        } else {
          // User was immediately logged in (email confirmation disabled)
          setSuccess('Account created successfully! You are now logged into the web dashboard. Note: You\'ll need to log in separately for the Chrome extension.')
        }
      }
      
      // Delay the redirect slightly to show the success message
      setTimeout(() => {
        onAuthSuccess()
      }, 2000)
    } catch (error: any) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')
    if (onClearSessionMessage) {
      onClearSessionMessage()
    }

    try {
      const cleanResetEmail = sanitizeString(resetEmail, 254)
      
      if (!validateEmail(cleanResetEmail)) {
        throw new Error('Please enter a valid email address')
      }
      
      const { error } = await supabase.auth.resetPasswordForEmail(cleanResetEmail, {
        redirectTo: `${window.location.origin}/auth?mode=reset-password`,
      })
      
      if (error) throw error
      
      // Password reset email handled by Supabase
      
      setSuccess(`Password reset email sent to ${resetEmail}! Please check your inbox and follow the instructions to reset your password.`)
      setResetEmail('')
      
      // Switch back to login form after a delay
      setTimeout(() => {
        setIsResettingPassword(false)
        setSuccess('')
      }, 5000)
    } catch (error: any) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const resetFormState = () => {
    setError('')
    setSuccess('')
    setResetEmail('')
    if (onClearSessionMessage) {
      onClearSessionMessage()
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <AppHeader />
      
      <div className="flex items-center justify-center p-4 pt-20 min-h-screen">
        <div className="max-w-md">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden" style={{width: '400px'}}>
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-6 text-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-white mb-2">Text Vault Dashboard</h1>
              <p className="text-indigo-100">Access your captured content</p>
            </div>

            <div className="p-8">
              {sessionExpiredMessage && (
                <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0" />
                  <p className="text-yellow-800 text-sm font-medium">{sessionExpiredMessage}</p>
                </div>
              )}

              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}

              {success && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
                  <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs">✓</span>
                  </div>
                  <p className="text-green-700 text-sm">{success}</p>
                </div>
              )}
              
              {isResettingPassword ? (
                // Password Reset Form
                <form onSubmit={handlePasswordReset} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="email"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                        placeholder="Enter your email address"
                        required
                      />
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      We'll send you a link to reset your password
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Sending Reset Email...' : 'Send Reset Email'}
                  </button>
                </form>
              ) : (
                // Login/Signup Form
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                        placeholder="your@email.com"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                        placeholder="Password"
                        required
                        minLength={6}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
                  </button>
                </form>
              )}

              <div className="mt-6 text-center">
                {isResettingPassword ? (
                  <button
                    type="button"
                    onClick={() => {
                      setIsResettingPassword(false)
                      resetFormState()
                    }}
                    className="text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
                  >
                    ← Back to Sign In
                  </button>
                ) : (
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => {
                        setIsLogin(!isLogin)
                        setError('')
                        setSuccess('')
                        if (onClearSessionMessage) {
                          onClearSessionMessage()
                        }
                      }}
                      className="text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
                    >
                      {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
                    </button>
                    
                    {isLogin && (
                      <div>
                        <button
                          type="button"
                          onClick={() => {
                            setIsResettingPassword(true)
                            resetFormState()
                          }}
                          className="text-sm text-gray-600 hover:text-indigo-600 transition-colors"
                        >
                          Forgot your password?
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}