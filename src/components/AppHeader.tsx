import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FileText, Home, LayoutDashboard, LogIn, DollarSign, Mail, HelpCircle } from 'lucide-react'
import { User } from '@supabase/supabase-js'

interface AppHeaderProps {
  user?: User | null
  logoIcon?: React.ComponentType<{ className?: string }>
  maxWidthClass?: string
  title?: string
}

export function AppHeader({ 
  user = null, 
  logoIcon: LogoIcon = FileText, 
  maxWidthClass = "max-w-7xl",
  title = "Text Vault App"
}: AppHeaderProps) {
  const navigate = useNavigate()

  const handleDashboardClick = (e: React.MouseEvent) => {
    e.preventDefault()
    if (user) {
      navigate('/dashboard')
    } else {
      navigate('/auth')
    }
  }

  return (
    <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
      <div className={`${maxWidthClass} mx-auto px-4 sm:px-6 lg:px-8`}>
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
              <LogoIcon className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-gray-900">{title}</h1>
          </Link>
          
          <nav className="flex items-center gap-6">
            <Link 
              to="/" 
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              <Home className="w-4 h-4" />
              Home
            </Link>
            
            <button
              onClick={handleDashboardClick}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </button>
            
            {!user && (
              <Link 
                to="/auth" 
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
              >
                <LogIn className="w-4 h-4" />
                Login/Signup
              </Link>
            )}
            
            <Link 
              to="/pricing" 
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              <DollarSign className="w-4 h-4" />
              Pricing
            </Link>
            
            <Link 
              to="/help" 
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
              Help
            </Link>
            
            <Link 
              to="/contact" 
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              <Mail className="w-4 h-4" />
              Contact
            </Link>
          </nav>
        </div>
      </div>
    </header>
  )
}