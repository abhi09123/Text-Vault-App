import React from 'react'
import { UserPlan } from '../types/database'
import { Crown, Zap } from 'lucide-react'

interface PlanBadgeProps {
  plan: UserPlan
  messagesCount?: number
  profile?: any
}

export function PlanBadge({ plan, messagesCount, profile }: PlanBadgeProps) {
  const isPro = plan === 'pro'
  
  // Calculate daily usage for free users
  const today = new Date().toISOString().split('T')[0]
  const dailyCount = profile?.last_message_date === today ? profile?.daily_messages_count || 0 : 0
  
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
      
      {!isPro && profile && (
        <span className="text-xs text-gray-500">
          {dailyCount}/2 today
        </span>
      )}
    </div>
  )
}