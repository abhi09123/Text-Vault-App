import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Users, CreditCard, FileText, Crown } from 'lucide-react'

export function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    proUsers: 0,
    totalCaptures: 0,
    totalPayments: 0
  })
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAdminData()
  }, [])

  const loadAdminData = async () => {
    try {
      console.log('Loading admin data...')
      
      // Get auth users first
      const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers()
      console.log('Auth users:', authUsers, 'Error:', authError)
      
      // Get profiles data
      const { data: profiles, error: profilesError } = await supabase.from('profiles').select('*')
      console.log('Profiles:', profiles, 'Error:', profilesError)

      // Get captures count
      const { count: capturesCount, error: capturesError } = await supabase
        .from('captures')
        .select('*', { count: 'exact', head: true })
      console.log('Captures count:', capturesCount, 'Error:', capturesError)

      // Calculate stats
      const totalUsers = authUsers?.users?.length || 0
      const proUsers = profiles?.filter(p => p.plan === 'pro').length || 0
      const totalCaptures = capturesCount || 0
      const totalPayments = profiles?.filter(p => p.payment_status === 'active').length || 0

      console.log('Calculated stats:', { totalUsers, proUsers, totalCaptures, totalPayments })

      setStats({
        totalUsers,
        proUsers,
        totalCaptures,
        totalPayments
      })

      // Combine auth users with profiles
      const usersWithProfiles = authUsers?.users?.map(user => {
        const profile = profiles?.find(p => p.id === user.id)
        return { ...user, profile }
      }) || []
      
      console.log('Users with profiles:', usersWithProfiles)
      setUsers(usersWithProfiles)
    } catch (error) {
      console.error('Admin data load error:', error)
    } finally {
      setLoading(false)
    }
  }

  const activateProPlan = async (userId: string) => {
    const now = new Date()
    const expiresAt = new Date(now.getTime() + 30*24*60*60*1000)
    
    await supabase.from('profiles').upsert({
      id: userId,
      plan: 'pro',
      payment_status: 'active',
      is_active: true,
      sub_started_at: now.toISOString(),
      sub_expires_at: expiresAt.toISOString(),
      billing_cycle: 'monthly'
    })
    
    loadAdminData()
  }

  const deleteUser = async (userId: string, email: string) => {
    if (!confirm(`Delete user ${email}? This will permanently delete all their data.`)) {
      return
    }
    
    try {
      // Delete from auth (cascades to profiles, captures, folders, etc.)
      const { error } = await supabase.auth.admin.deleteUser(userId)
      if (error) throw error
      
      alert('User deleted successfully')
      loadAdminData()
    } catch (error) {
      console.error('Delete user error:', error)
      alert('Failed to delete user: ' + error.message)
    }
  }

  if (loading) return <div>Loading admin data...</div>

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
      
      {/* Stats */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center gap-3">
            <Users className="w-8 h-8 text-blue-600" />
            <div>
              <p className="text-2xl font-bold">{stats.totalUsers}</p>
              <p className="text-gray-600">Total Users</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center gap-3">
            <Crown className="w-8 h-8 text-yellow-600" />
            <div>
              <p className="text-2xl font-bold">{stats.proUsers}</p>
              <p className="text-gray-600">Pro Users</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center gap-3">
            <FileText className="w-8 h-8 text-green-600" />
            <div>
              <p className="text-2xl font-bold">{stats.totalCaptures}</p>
              <p className="text-gray-600">Total Captures</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center gap-3">
            <CreditCard className="w-8 h-8 text-purple-600" />
            <div>
              <p className="text-2xl font-bold">{stats.totalPayments}</p>
              <p className="text-gray-600">Payments</p>
            </div>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b">
          <h2 className="text-xl font-semibold">Users</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Plan</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {user.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      user.profile?.plan === 'pro' 
                        ? 'bg-yellow-100 text-yellow-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {user.profile?.plan || 'free'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      user.profile?.is_active 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {user.profile?.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                    {user.profile?.plan !== 'pro' && (
                      <button
                        onClick={() => activateProPlan(user.id)}
                        className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
                      >
                        Activate Pro
                      </button>
                    )}
                    <button
                      onClick={() => deleteUser(user.id, user.email)}
                      className="px-3 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}