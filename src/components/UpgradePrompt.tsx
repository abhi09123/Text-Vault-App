import React from 'react'
import { Link } from 'react-router-dom'
import { Crown, Check, AlertCircle } from 'lucide-react'

interface UpgradePromptProps {
  messagesCount: number
}

export function UpgradePrompt({ messagesCount }: UpgradePromptProps) {
  const isNearLimit = messagesCount >= 20
  const isAtLimit = messagesCount >= 25
  
  return (
    <div className={`mb-8 rounded-xl border-2 ${
      isAtLimit 
        ? 'bg-red-50 border-red-200' 
        : isNearLimit 
        ? 'bg-yellow-50 border-yellow-200' 
        : 'bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200'
    }`}>
      <div className="p-6">
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
            isAtLimit 
              ? 'bg-red-100' 
              : isNearLimit 
              ? 'bg-yellow-100' 
              : 'bg-gradient-to-r from-indigo-100 to-purple-100'
          }`}>
            {isAtLimit ? (
              <AlertCircle className="w-6 h-6 text-red-600" />
            ) : (
              <Crown className="w-6 h-6 text-indigo-600" />
            )}
          </div>
          
          <div className="flex-1">
            <h3 className={`text-lg font-semibold mb-2 ${
              isAtLimit ? 'text-red-900' : isNearLimit ? 'text-yellow-900' : 'text-gray-900'
            }`}>
              {isAtLimit 
                ? 'Free Plan Limit Reached!' 
                : isNearLimit 
                ? 'Approaching Free Plan Limit' 
                : 'Upgrade to Pro for More Features'
              }
            </h3>
            
            <p className={`text-sm mb-4 ${
              isAtLimit ? 'text-red-700' : isNearLimit ? 'text-yellow-700' : 'text-gray-600'
            }`}>
              {isAtLimit 
                ? `You've used all 25 free messages. Upgrade to Pro for unlimited captures from any website.`
                : isNearLimit 
                ? `You've used ${messagesCount}/25 free messages. Consider upgrading to Pro for unlimited access.`
                : 'Upgrade to Pro for unlimited messages and advanced features.'}
            </p>
            <p className="text-xs text-gray-500 self-center">
              Secure payment processing required
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Free Plan */}
              <div className="bg-white rounded-lg p-4 border border-gray-200">
                <h4 className="font-semibold text-gray-900 mb-2">Free Plan</h4>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    25 messages max
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    ChatGPT only
                  </li>
                  <li className="flex items-center gap-2 opacity-50">
                    <span className="w-4 h-4 text-gray-400">×</span>
                    No folders or tags
                  </li>
                  <li className="flex items-center gap-2 opacity-50">
                    <span className="w-4 h-4 text-gray-400">×</span>
                    No search or filters
                  </li>
                </ul>
              </div>
              
              {/* Pro Plan */}
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg p-4 text-white">
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Crown className="w-4 h-4" />
                  Pro Plan
                </h4>
                <ul className="space-y-1 text-sm">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    Unlimited saved messages
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    Save from any website
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    Organize with folders & tags
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    Advanced search & filters
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    Date range filtering
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    Export capabilities
                  </li>
                </ul>
                <div className="mt-3 pt-3 border-t border-white/20">
                  <p className="text-xs opacity-90">$3/month or $15/year (58% off)</p>
                </div>
              </div>
            </div>
            
            <div className="mt-4 flex gap-3">
              <Link
                to="/pricing"
                className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-sm hover:shadow-md font-medium"
              >
                <Crown className="w-4 h-4" />
                Upgrade to Pro
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}