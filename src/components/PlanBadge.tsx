import React from 'react'
import { UserPlan } from '../types/database'
import { Crown, Zap } from 'lucide-react'

interface PlanBadgeProps {
  plan: UserPlan
  messagesCount?: number
}

export function PlanBadge({ plan, messagesCount }: PlanBadgeProps) {
  const isPro = plan === 'pro'
  
  return (
    <div className="flex items-center gap-2">
      <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
        isPro 
          ? 'bg-gradient-to-r from-yellow-100 to-yellow-200 text-yellow-800 border border-yellow-300' 
          : 'bg-gray-100 text-gray-700 border border-gray-300'
      }`}>
        {isPro ? (
          <>
            <Crown className="w-3 h-3" />
            Pro
          </>
        ) : (
          <>
            <Zap className="w-3 h-3" />
            Free
          </>
        )}
      </div>
      
      {!isPro && messagesCount !== undefined && (
        <span className="text-xs text-gray-500">
          {messagesCount}/25 messages
        </span>
      )}
    </div>
  )
}