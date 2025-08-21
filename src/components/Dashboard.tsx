import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Capture, Folder, Profile } from '../types/database'
import { CaptureCard } from './CaptureCard'
import { CaptureDetailModal } from './CaptureDetailModal'
import { FolderList } from './FolderList'
import { UpgradePrompt } from './UpgradePrompt'
import { PlanDetailsModal } from './PlanDetailsModal'
import { CameraOCR } from './CameraOCR'
import { DesktopOCR } from './DesktopOCR'

import { syncPendingCaptures, getPendingCaptures } from '../lib/localSyncUtils'
import { Search, Filter, LogOut, User, FileText, Tag as TagIcon, Plus, Home, LayoutDashboard, LogIn, DollarSign, Camera, Upload, Wifi, WifiOff } from 'lucide-react'
import { User as SupabaseUser } from '@supabase/supabase-js'
import { sanitizeString, sanitizeUUID, validateFolderName, validateCaptureTitle, validateCaptureContent } from '../lib/validation'
import { getAutoTags } from '../lib/autoTagger'
import { getVoiceTags } from '../lib/voiceTagger'
import { getClipboardTags } from '../lib/clipboardTagger'
import { ClipboardMonitor } from './ClipboardMonitor'

interface DashboardProps {
  user: SupabaseUser
  onSignOut: () => void
}

export function Dashboard({ user, onSignOut }: DashboardProps) {
  const [captures, setCaptures] = useState<Capture[]>([])
  const [folders, setFolders] = useState<Folder[]>([])
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedTag, setSelectedTag] = useState('')
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [allTags, setAllTags] = useState<string[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedCapture, setSelectedCapture] = useState<Capture | null>(null)
  const [currentPage, setCurrentPage] = useState(0)
  const [hasMoreCaptures, setHasMoreCaptures] = useState(true)
  const [totalCapturesCount, setTotalCapturesCount] = useState(0)
  const [isLoadingMore, setIsLoadingMore] = useState(false)

  const [isNewCaptureModalOpen, setIsNewCaptureModalOpen] = useState(false)
  const [folderCounts, setFolderCounts] = useState<Record<string, number>>({})
  const [showPlanDetailsModal, setShowPlanDetailsModal] = useState(false)
  const [showCameraOCR, setShowCameraOCR] = useState(false)
  const [showDesktopOCR, setShowDesktopOCR] = useState(false)
  const [pendingCapturesCount, setPendingCapturesCount] = useState(0)
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncMessage, setSyncMessage] = useState<string | null>(null)
  const [clipboardMonitorEnabled, setClipboardMonitorEnabled] = useState(false)

  // Load clipboard settings from extension
  useEffect(() => {
    const loadClipboardSettings = async () => {
      if (typeof chrome !== 'undefined' && chrome.runtime) {
        try {
          const response = await chrome.runtime.sendMessage({ action: 'getClipboardSettings' })
          if (response?.success) {
            setClipboardMonitorEnabled(response.enabled)
          }
        } catch (error) {
          console.warn('Could not load clipboard settings from extension:', error)
        }
      }
    }
    loadClipboardSettings()
  }, [])

  // Sync clipboard settings with extension
  const syncClipboardSettings = async (enabled: boolean) => {
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      try {
        await chrome.runtime.sendMessage({ 
          action: 'setClipboardSettings',
          data: { enabled }
        })
      } catch (error) {
        console.warn('Could not sync clipboard settings with extension:', error)
      }
    }
  }
  const navigate = useNavigate()

  // Helper function to check if user has active Pro access
  const hasActiveProAccess = (profile: Profile | null): boolean => {
    if (!profile || profile.plan !== 'pro') return false
    
    // If payment_status is 'trial', check if trial has expired
    if (profile.payment_status === 'trial') {
      if (!profile.sub_expires_at) return false
      const now = new Date()
      const expiresAt = new Date(profile.sub_expires_at)
      return now < expiresAt
    }
    
    // For paid Pro users, check if subscription is active
    return profile.is_active === true
  }

  useEffect(() => {
    loadUserProfile()
    fetchFolders()
    fetchCaptures(0, false, searchTerm)
    checkAndSyncPendingCaptures()

    
    // Set up periodic refresh for desktop captures (fallback)
    const refreshInterval = setInterval(() => {
      fetchCaptures()
    }, 30000) // Refresh every 30 seconds
    
    // Listen for messages from extension
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === 'refreshCaptures') {
          console.log('Received refresh request from extension');
          // Force refresh captures and folder counts with delay
          setTimeout(() => {
            fetchCaptures(0, false, searchTerm);
            calculateFolderCounts();
          }, 500);
        } else if (request.action === 'clipboardSettingsChanged') {
          console.log('Clipboard settings changed from extension:', request.enabled);
          setClipboardMonitorEnabled(request.enabled);
        }
      });
    }
    
    // Set up real-time subscriptions with better error handling
    const capturesSubscription = supabase
      .channel('captures_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'captures', filter: `user_id=eq.${user.id}` },
        (payload) => {
          console.log('Real-time capture change:', payload)
          if (payload.eventType === 'INSERT') {
            setCaptures(prev => [payload.new as Capture, ...prev])
            // Also refresh counts and tags
            calculateFolderCounts()
            const newCapture = payload.new as Capture
            if (newCapture.tags) {
              setAllTags(prev => {
                const newTags = new Set([...prev, ...newCapture.tags])
                return Array.from(newTags).sort()
              })
            }
          } else if (payload.eventType === 'UPDATE') {
            setCaptures(prev => prev.map(c => c.id === payload.new.id ? payload.new as Capture : c))
          } else if (payload.eventType === 'DELETE') {
            setCaptures(prev => prev.filter(c => c.id !== payload.old.id))
            calculateFolderCounts()
          }
        }
      )
      .on('subscribe', (status) => {
        console.log('Captures subscription status:', status)
      })
      .subscribe()
    
    // Set up real-time subscription for profile changes
    const profileSubscription = supabase
      .channel('profile_changes')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'profiles', filter: `id=eq.${user.id}` },
        (payload) => {
          console.log('Real-time profile change:', payload)
          if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
            setProfile(payload.new as Profile)
          }
        }
      )
      .subscribe()
    
    return () => {
      supabase.removeChannel(capturesSubscription)
      supabase.removeChannel(profileSubscription)
      clearInterval(refreshInterval)
    }
  }, [])

  const checkAndSyncPendingCaptures = async () => {
    try {
      const pendingCaptures = getPendingCaptures()
      setPendingCapturesCount(pendingCaptures.length)
      
      if (pendingCaptures.length > 0) {
        console.log(`📱 Found ${pendingCaptures.length} pending captures, syncing...`)
        setIsSyncing(true)
        setSyncMessage(`Syncing ${pendingCaptures.length} pending captures...`)
        
        const result = await syncPendingCaptures()
        
        if (result.synced > 0) {
          setSyncMessage(`✅ Synced ${result.synced} captures successfully!`)
          // Refresh captures to show the newly synced ones
          fetchCaptures()
          setPendingCapturesCount(getPendingCaptures().length)
        }
        
        if (result.failed > 0) {
          setSyncMessage(`⚠️ ${result.synced} synced, ${result.failed} failed to sync`)
        }
        
        setTimeout(() => {
          setSyncMessage(null)
          setIsSyncing(false)
        }, 5000)
      }
    } catch (error) {
      console.error('Error syncing pending captures:', error)
      setSyncMessage('❌ Failed to sync pending captures')
      setTimeout(() => {
        setSyncMessage(null)
        setIsSyncing(false)
      }, 5000)
    }
  }

  const loadUserProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle()

      if (error) throw error
      
      if (data) {
        setProfile(data)
      } else {
        // No profile exists yet, set default profile
        setProfile({
          id: user.id,
          plan: 'free',
          messages_count: 0,
          daily_messages_count: 0,
          last_message_date: new Date().toISOString().split('T')[0],
          ocr_count: 0,
          daily_ocr_count: 0,
          last_ocr_date: new Date().toISOString().split('T')[0],
          monthly_ocr_count: 0,
          last_ocr_month: new Date().toISOString().slice(0, 7),
          billing_cycle: 'monthly',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          payment_status: null,
          payu_sub_id: null,
          sub_started_at: null,
          sub_expires_at: null,
          is_active: null,
          trial_used: false
        })
      }
    } catch (error) {
      console.error('Error loading user profile:', error)
      // Set default profile if none exists
      setProfile({
        id: user.id,
        plan: 'free',
        messages_count: 0,
        daily_messages_count: 0,
        last_message_date: new Date().toISOString().split('T')[0],
        ocr_count: 0,
        daily_ocr_count: 0,
        last_ocr_date: new Date().toISOString().split('T')[0],
        monthly_ocr_count: 0,
        last_ocr_month: new Date().toISOString().slice(0, 7),
        billing_cycle: 'monthly',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        payment_status: null,
        payu_sub_id: null,
        sub_started_at: null,
        sub_expires_at: null,
        is_active: null,
        trial_used: false
      })
    }
  }

  const fetchFolders = async () => {
    try {
      const { data, error } = await supabase
        .from('folders')
        .select('*')
        .order('name')

      if (error) throw error
      setFolders(data || [])
    } catch (error) {
      console.error('Error fetching folders:', error)
    }
  }

  const fetchCaptures = async (page = 0, append = false, searchQuery = '') => {
    try {
      const pageSize = 20
      const from = page * pageSize
      const to = from + pageSize - 1

      let query = supabase
        .from('captures')
        .select('*', { count: 'exact' })
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .range(from, to)

      // Apply search filter using full-text search
      if (searchQuery.trim()) {
        query = query.or(`content.fts.${searchQuery.trim()},title.fts.${searchQuery.trim()}`)
      }

      // Apply folder filter if selected
      if (selectedFolderId) {
        query = query.eq('folder_id', selectedFolderId)
      }

      // Apply date filters if provided
      if (startDate) {
        query = query.gte('created_at', startDate)
      }
      if (endDate) {
        const endDateTime = new Date(endDate)
        endDateTime.setDate(endDateTime.getDate() + 1)
        query = query.lt('created_at', endDateTime.toISOString())
      }

      const { data, error, count } = await query

      if (error) throw error

      console.log('Fetched captures:', data?.length, 'page:', page, 'total:', count)
      
      if (append && page > 0) {
        setCaptures(prev => [...prev, ...(data || [])])
      } else {
        setCaptures(data || [])
      }
      
      setTotalCapturesCount(count || 0)
      setHasMoreCaptures((data?.length || 0) === pageSize)
      setCurrentPage(page)
      
      // Extract all unique tags (only on first page or search)
      if (page === 0 || searchQuery) {
        const tags = new Set<string>()
        data?.forEach(capture => {
          capture.tags?.forEach(tag => tags.add(tag))
        })
        setAllTags(Array.from(tags).sort())
      }

      // Calculate folder counts (only on first page)
      if (page === 0) {
        await calculateFolderCounts()
      }
    } catch (error) {
      console.error('Error fetching captures:', error)
    } finally {
      setLoading(false)
      setIsLoadingMore(false)
    }
  }

  const calculateFolderCounts = async () => {
    try {
      // Use aggregation query for better performance
      const { data, error } = await supabase
        .rpc('get_folder_counts', { p_user_id: user.id })

      if (error) {
        // Fallback to original method if RPC doesn't exist
        const { data: fallbackData, error: fallbackError } = await supabase
          .from('captures')
          .select('folder_id')
          .eq('user_id', user.id)

        if (fallbackError) throw fallbackError

        const counts: Record<string, number> = {}
        fallbackData?.forEach(capture => {
          if (capture.folder_id) {
            counts[capture.folder_id] = (counts[capture.folder_id] || 0) + 1
          }
        })
        setFolderCounts(counts)
        return
      }

      // Convert RPC result to counts object
      const counts: Record<string, number> = {}
      data?.forEach((item: any) => {
        if (item.folder_id) {
          counts[item.folder_id] = item.count
        }
      })
      console.log('Folder counts calculated:', counts)
      setFolderCounts(counts)
    } catch (error) {
      console.error('Error calculating folder counts:', error)
    }
  }

  const handleCreateFolder = async (name: string, parentId?: string | null) => {
    try {
      const cleanName = sanitizeString(name, 100)
      const cleanParentId = parentId ? sanitizeUUID(parentId) : null
      
      if (!validateFolderName(cleanName)) {
        throw new Error('Folder name must be 1-100 characters and contain no special characters')
      }
      
      const { data, error } = await supabase
        .from('folders')
        .insert({ name: cleanName, user_id: user.id, parent_id: cleanParentId })
        .select()
        .single()

      if (error) throw error

      setFolders([...folders, data])
    } catch (error) {
      console.error('Error creating folder:', error)
      throw error
    }
  }

  const handleUpdateFolder = async (id: string, name: string) => {
    try {
      const cleanId = sanitizeUUID(id)
      const cleanName = sanitizeString(name, 100)
      
      if (!cleanId || !validateFolderName(cleanName)) {
        throw new Error('Invalid folder data')
      }
      
      const { error } = await supabase
        .from('folders')
        .update({ name: cleanName, updated_at: new Date().toISOString() })
        .eq('id', cleanId)

      if (error) throw error

      setFolders(folders.map(folder => 
        folder.id === id 
          ? { ...folder, name, updated_at: new Date().toISOString() }
          : folder
      ))
    } catch (error) {
      console.error('Error updating folder:', error)
      throw error
    }
  }

  const handleDeleteFolder = async (id: string) => {
    try {
      // First, update all captures in this folder to have no folder
      // The ON DELETE CASCADE constraint in the database will handle deleting subfolders
      // and moving captures to "All Captures".

      // Then delete the folder
      const { error } = await supabase
        .from('folders')
        .delete()
        .eq('id', id)

      if (error) throw error

      setFolders(folders.filter(folder => folder.id !== id))
      
      // If the deleted folder was selected, reset to show all captures
      if (selectedFolderId === id) {
        setSelectedFolderId(null)
      }

      // Refresh captures and counts
      fetchCaptures()
    } catch (error) {
      console.error('Error deleting folder:', error)
      throw error
    }
  }

  const handleSelectFolder = (folderId: string | null) => {
    setSelectedFolderId(folderId)
    // Fetch captures will be called by useEffect when selectedFolderId changes
  }

  // Refetch captures when folder selection changes
  useEffect(() => {
    if (!loading) {
      setCurrentPage(0)
      fetchCaptures(0, false, searchTerm)
    }
  }, [selectedFolderId])

  // Debounced search effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (!loading) {
        setCurrentPage(0)
        fetchCaptures(0, false, searchTerm)
      }
    }, 300) // 300ms debounce

    return () => clearTimeout(timeoutId)
  }, [searchTerm])

  // Load more captures function
  const loadMoreCaptures = async () => {
    if (hasMoreCaptures && !isLoadingMore) {
      setIsLoadingMore(true)
      await fetchCaptures(currentPage + 1, true, searchTerm)
    }
  }



  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('captures')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id) // Ensure user can only delete their own captures

      if (error) {
        console.error('Delete error details:', error)
        throw error
      }

      // Update local state immediately for better UX
      setCaptures(prev => prev.filter(c => c.id !== id))
      calculateFolderCounts()
    } catch (error) {
      console.error('Error deleting capture:', error)
      alert(`Failed to delete capture: ${error.message || 'Unknown error'}. Please try again.`)
    }
  }

  const handleUpdateCapture = async (updatedCapture: Partial<Capture>) => {
    try {
      console.log('Updating capture:', updatedCapture.id, 'with folder_id:', updatedCapture.folder_id)
      
      const { data, error } = await supabase
        .from('captures')
        .update({
          title: updatedCapture.title,
          content: updatedCapture.content,
          folder_id: updatedCapture.folder_id,
          tags: updatedCapture.tags,
          updated_at: new Date().toISOString(),
        })
        .eq('id', updatedCapture.id)
        .select()

      console.log('Update result:', { data, error })
      
      if (error) throw error
      
      if (!data || data.length === 0) {
        throw new Error('No rows updated')
      }

      // Update local state immediately
      setCaptures(prev => prev.map(c => 
        c.id === updatedCapture.id ? { ...c, ...updatedCapture, updated_at: new Date().toISOString() } : c
      ))

      // Update selected capture if it's the one being edited
      if (selectedCapture?.id === updatedCapture.id) {
        setSelectedCapture({ ...selectedCapture, ...updatedCapture, updated_at: new Date().toISOString() })
      }

      // Refresh tags
      const tags = new Set<string>()
      captures.forEach(capture => {
        if (capture.id === updatedCapture.id) {
          updatedCapture.tags?.forEach(tag => tags.add(tag))
        } else {
          capture.tags?.forEach(tag => tags.add(tag))
        }
      })
      setAllTags(Array.from(tags).sort())

      // Recalculate folder counts
      calculateFolderCounts()

    } catch (error) {
      console.error('Error updating capture:', error)
      throw error
    }
  }

  const handleCaptureClick = (capture: Capture) => {
    setSelectedCapture(capture)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedCapture(null)
  }

  const handleCloseNewCaptureModal = () => {
    setIsNewCaptureModalOpen(false)
  }

  const handleCreateCapture = async (newCaptureData: Partial<Capture>) => {
    try {
      const cleanTitle = sanitizeString(newCaptureData.title || 'Untitled Capture', 200)
      const cleanContent = sanitizeString(newCaptureData.content || '', 50000)
      const cleanFolderId = newCaptureData.folder_id ? sanitizeUUID(newCaptureData.folder_id) : null
      
      // Check if this is a voice note (no source URL means created in dashboard)
      const isVoiceNote = !newCaptureData.source_url
      
      // Auto-tag based on source URL or voice note
      let autoTags = []
      if (isVoiceNote) {
        autoTags = getVoiceTags(cleanContent)
      } else {
        autoTags = getAutoTags(newCaptureData.source_url)
      }
      
      const userTags = (newCaptureData.tags || []).map(tag => sanitizeString(tag, 50))
      const allTags = [...new Set([...autoTags, ...userTags])].slice(0, 20)
      
      if (!validateCaptureTitle(cleanTitle) || !validateCaptureContent(cleanContent)) {
        throw new Error('Invalid capture data')
      }
      
      console.log('Creating capture with data:', { title: cleanTitle, content: cleanContent.slice(0, 100) + '...' })
      
      const { data, error } = await supabase
        .from('captures')
        .insert({
          title: cleanTitle,
          content: cleanContent,
          folder_id: cleanFolderId,
          tags: allTags,
          user_id: user.id
        })
        .select()
        .single()

      console.log('Supabase response:', { data, error })
      if (error) throw error

      // Real-time subscription will handle adding the capture
      // setCaptures([data, ...captures]) - removed to prevent duplicates

      // Update tags
      const tags = new Set<string>()
      captures.forEach(capture => {
        capture.tags?.forEach(tag => tags.add(tag))
      })
      newCaptureData.tags?.forEach(tag => tags.add(tag))
      setAllTags(Array.from(tags).sort())

      // Recalculate folder counts
      calculateFolderCounts()

      // Close the modal
      setIsNewCaptureModalOpen(false)

      // Reload profile to update OCR counts if this was an OCR capture
      if (newCaptureData.tags?.includes('ocr')) {
        await loadUserProfile()
      }

    } catch (error) {
      console.error('Error creating capture:', {
        error,
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code
      })
      alert(`Failed to create capture: ${error.message || 'Unknown error'}. Please try again.`)
      throw error
    }
  }

  const checkOCRLimit = (type: 'mobile' | 'desktop') => {
    if (!profile) return false
    
    // Active Pro users have monthly limit of 300
    if (hasActiveProAccess(profile)) {
      const currentMonth = new Date().toISOString().slice(0, 7) // YYYY-MM format
      const monthlyOCRCount = profile.last_ocr_month === currentMonth ? (profile.monthly_ocr_count || 0) : 0
      return monthlyOCRCount < 300
    }
    
    // Desktop OCR is Pro-only
    if (type === 'desktop') {
      return false // Free/expired trial users cannot use desktop OCR
    }
    
    // Free and expired trial users have total limit of 2 (mobile only)
    return (profile.ocr_count || 0) < 2
  }

  const handleOCRClick = (type: 'mobile' | 'desktop') => {
    // Desktop OCR requires active Pro plan
    if (type === 'desktop' && !hasActiveProAccess(profile)) {
      const result = confirm(
        'Desktop OCR is a Pro feature.\n\n' +
        'Upgrade to Pro for desktop OCR + 300 monthly extractions.\n\n' +
        'Click OK to view pricing, or Cancel to continue.'
      )
      if (result) {
        navigate('/pricing')
      }
      return
    }
    
    if (!checkOCRLimit(type)) {
      if (hasActiveProAccess(profile)) {
        const result = confirm(
          'Monthly OCR limit reached (300 per month).\n\n' +
          'Need more OCR extractions? Contact our support team.\n\n' +
          'Click OK to contact support, or Cancel to continue.'
        )
        if (result) {
          window.open('mailto:support@textvault.com?subject=OCR Limit Increase Request&body=Hi, I need to increase my monthly OCR limit beyond 300. Please help.', '_blank')
        }
      } else {
        const result = confirm(
          'Total OCR limit reached (2 total).\n\n' +
          'Upgrade to Pro for 300 OCR extractions per month.\n\n' +
          'Click OK to view pricing, or Cancel to continue.'
        )
        if (result) {
          navigate('/pricing')
        }
      }
      return
    }
    
    // Show warning when approaching limits
    if (profile) {
      if (hasActiveProAccess(profile)) {
        const currentMonth = new Date().toISOString().slice(0, 7)
        const monthlyCount = profile.last_ocr_month === currentMonth ? (profile.monthly_ocr_count || 0) : 0
        if (monthlyCount >= 280) { // Warning at 280/300
          alert(`OCR Usage Warning: ${monthlyCount}/300 monthly extractions used. ${300 - monthlyCount} remaining.`)
        }
      } else if (type === 'mobile') {
        const totalCount = profile.ocr_count || 0
        if (totalCount >= 1) { // Warning at 1/2
          alert(`OCR Usage Warning: ${totalCount}/2 total extractions used. ${2 - totalCount} remaining.`)
        }
      }
    }
    
    if (type === 'mobile') {
      setShowCameraOCR(true)
    } else {
      setShowDesktopOCR(true)
    }
  }

  const handleStartTrial = async () => {
    try {
      // Calculate trial expiration (7 days from now)
      const now = new Date()
      const trialExpires = new Date(now.getTime() + (7 * 24 * 60 * 60 * 1000)) // 7 days

      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          plan: 'pro',
          payment_status: 'trial',
          sub_started_at: now.toISOString(),
          sub_expires_at: trialExpires.toISOString(),
          is_active: true,
          trial_used: true,
          updated_at: now.toISOString()
        })

      if (error) throw error

      // Reload user profile to update UI
      await loadUserProfile()
      
      alert('🎉 7-day Pro trial activated! Enjoy unlimited features.')
    } catch (error) {
      console.error('Error starting trial:', error)
      alert('Failed to start trial. Please try again.')
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    onSignOut()
  }

  const filteredCaptures = captures.filter(capture => {
    // For free users and expired trials, ignore search and tag filters
    if (!hasActiveProAccess(profile)) {
      return true
    }
    
    // For active pro users, apply all filters
    const matchesSearch = !searchTerm || 
      capture.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      capture.title.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesTag = !selectedTag || capture.tags?.includes(selectedTag)
    return matchesSearch && matchesTag
  })

  // Apply date filtering only for active Pro users
  const dateFilteredCaptures = filteredCaptures.filter(capture => {
    // For free users and expired trials, ignore date filters
    if (!hasActiveProAccess(profile)) {
      return true
    }
    
    if (!startDate && !endDate) return true
    
    const captureDate = new Date(capture.created_at || '')
    const start = startDate ? new Date(startDate) : null
    const end = endDate ? new Date(endDate) : null
    
    if (start && captureDate < start) return false
    if (end && captureDate > end) return false
    
    return true
  })

  // Get all captures count for "All Captures" folder
  const getAllCapturesCount = async () => {
    try {
      const { count, error } = await supabase
        .from('captures')
        .select('*', { count: 'exact', head: true })

      if (error) throw error
      return count || 0
    } catch (error) {
      console.error('Error getting all captures count:', error)
      return captures.length
    }
  }

  const [allCapturesCount, setAllCapturesCount] = useState(0)

  useEffect(() => {
    getAllCapturesCount().then(setAllCapturesCount)
  }, [captures])

  const stats = {
    total: allCapturesCount,
    thisWeek: dateFilteredCaptures.filter(c => {
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)
      return new Date(c.created_at || '') > weekAgo
    }).length,
    totalTags: allTags.length
  }

  const getSelectedFolderName = () => {
    if (!selectedFolderId) return 'All Captures'
    const folder = folders.find(f => f.id === selectedFolderId)
    return folder ? folder.name : 'Unknown Folder'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your captures...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-lg sm:text-xl font-semibold text-gray-900 hidden sm:block">Text Vault Dashboard</h1>
              <h1 className="text-lg font-semibold text-gray-900 sm:hidden">Text Vault</h1>

            </div>
            
            <div className="flex items-center gap-2">
              {/* Navigation Links - Hidden on mobile */}
              <nav className="hidden md:flex items-center gap-4 mr-6">
                <Link 
                  to="/" 
                  className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors text-sm"
                >
                  <Home className="w-4 h-4" />
                  Home
                </Link>
                
                <button
                  onClick={() => navigate('/dashboard')}
                  className="flex items-center gap-2 text-indigo-600 font-medium text-sm"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </button>
                
                <Link 
                  to="/pricing" 
                  className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors text-sm"
                >
                  <DollarSign className="w-4 h-4" />
                  Pricing
                </Link>
                
                <Link 
                  to="/support" 
                  className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors text-sm"
                >
                  <User className="w-4 h-4" />
                  Support
                </Link>
              </nav>
              
              {/* User Actions */}
              <div className="hidden sm:flex items-center gap-2 text-sm text-gray-600">
                <User className="w-4 h-4" />
                <span className="hidden md:inline">{user.email}</span>
              </div>
              <button
                onClick={() => setShowPlanDetailsModal(true)}
                className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
              >
                <FileText className="w-4 h-4" />
                <span className="hidden md:inline">Plan Details</span>
              </button>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-8">
          {/* Left Sidebar - Folders - Hidden on mobile, show as dropdown */}
          <div className="lg:flex-shrink-0 lg:block">
            <div className="lg:hidden mb-4">
              <select 
                value={selectedFolderId || ''} 
                onChange={(e) => handleSelectFolder(e.target.value || null)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">All Captures ({allCapturesCount})</option>
                {folders.map(folder => (
                  <option key={folder.id} value={folder.id}>
                    {folder.name} ({folderCounts[folder.id] || 0})
                  </option>
                ))}
              </select>
            </div>
            <div className="hidden lg:block">
              <FolderList
                folders={folders}
                selectedFolderId={selectedFolderId}
                onSelectFolder={handleSelectFolder}
                onCreateFolder={handleCreateFolder}
                onUpdateFolder={handleUpdateFolder}
                onDeleteFolder={handleDeleteFolder}
                captureCount={allCapturesCount}
                folderCounts={folderCounts}
                userPlan={profile?.plan || 'free'}
              />
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Sync Status Indicator */}
            {(isSyncing || syncMessage || pendingCapturesCount > 0) && (
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center gap-3">
                  {isSyncing ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                  ) : pendingCapturesCount > 0 ? (
                    <WifiOff className="w-5 h-5 text-orange-600" />
                  ) : (
                    <Wifi className="w-5 h-5 text-green-600" />
                  )}
                  <div className="flex-1">
                    {syncMessage ? (
                      <p className="text-blue-800 font-medium">{syncMessage}</p>
                    ) : pendingCapturesCount > 0 ? (
                      <div>
                        <p className="text-orange-800 font-medium">
                          {pendingCapturesCount} capture{pendingCapturesCount !== 1 ? 's' : ''} pending sync
                        </p>
                        <p className="text-orange-600 text-sm">
                          These will sync automatically when connection improves
                        </p>
                      </div>
                    ) : null}
                  </div>
                  {pendingCapturesCount > 0 && !isSyncing && (
                    <button
                      onClick={checkAndSyncPendingCaptures}
                      className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors"
                    >
                      Retry Sync
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Upgrade Prompt for Free Users and Expired Trials */}
            {!hasActiveProAccess(profile) && (
              <UpgradePrompt
                messagesCount={profile.messages_count}
                profile={profile}
                onStartTrial={handleStartTrial}
              />
            )}
            
            {/* Clipboard Monitor */}
            <div className="mb-6">
              <ClipboardMonitor
                isEnabled={clipboardMonitorEnabled}
                onToggle={(enabled) => {
                  setClipboardMonitorEnabled(enabled)
                  syncClipboardSettings(enabled)
                }}
                onSaveClipboard={(text) => {
                  const clipboardTags = getClipboardTags(text);
                  handleCreateCapture({
                    title: text.length > 50 ? text.substring(0, 50) + '...' : text,
                    content: text,
                    tags: clipboardTags
                  });
                }}
                isProUser={hasActiveProAccess(profile)}
              />
            </div>

            {/* Action Buttons */}
            {hasActiveProAccess(profile) ? (
              <div className="mb-6 flex gap-2">
                <button
                  onClick={() => setIsNewCaptureModalOpen(true)}
                  className="flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-md hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 text-sm"
                >
                  <Plus className="w-3 h-3" />
                  <span>New Capture</span>
                </button>

                <button
                  onClick={() => handleOCRClick('mobile')}
                  className="md:hidden flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-md hover:from-green-700 hover:to-emerald-700 transition-all duration-200 text-sm"
                >
                  <Camera className="w-3 h-3" />
                  <span>Mobile OCR</span>
                </button>
                <button
                  onClick={() => handleOCRClick('desktop')}
                  className="hidden md:flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-md hover:from-orange-700 hover:to-red-700 transition-all duration-200 text-sm"
                >
                  <Upload className="w-3 h-3" />
                  <span>Upload Image</span>
                </button>
              </div>
            ) : (
              <div className="mb-6 flex gap-2">
                <button
                  disabled
                  className="flex items-center gap-1 px-3 py-1.5 bg-gray-300 text-gray-500 rounded-md cursor-not-allowed opacity-60 text-sm"
                >
                  <Plus className="w-3 h-3" />
                  <span>New Capture</span>
                  <span className="text-xs bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded-full font-medium ml-1">
                    Pro
                  </span>
                </button>
                <button
                  onClick={() => handleOCRClick('mobile')}
                  className="md:hidden flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-md hover:from-green-700 hover:to-emerald-700 transition-all duration-200 text-sm"
                >
                  <Camera className="w-3 h-3" />
                  <span>Mobile OCR</span>
                </button>
                <button
                  onClick={() => handleOCRClick('desktop')}
                  className="hidden md:flex items-center gap-1 px-3 py-1.5 bg-gray-300 text-gray-500 rounded-md hover:bg-gray-400 transition-colors text-sm"
                >
                  <Upload className="w-3 h-3" />
                  <span>Upload Image</span>
                  <span className="text-xs bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded-full font-medium ml-1">
                    Pro
                  </span>
                </button>
              </div>
            )}
            
            {/* Current Folder Header */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">{getSelectedFolderName()}</h2>
              <p className="text-gray-600">
                {totalCapturesCount} capture{totalCapturesCount !== 1 ? 's' : ''}
                {selectedFolderId && ' in this folder'}
                {searchTerm && ` matching "${searchTerm}"`}
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.total}</p>
                    <p className="text-xs sm:text-sm text-gray-600">Total Captures</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.thisWeek}</p>
                    <p className="text-xs sm:text-sm text-gray-600">This Week</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <TagIcon className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.totalTags}</p>
                    <p className="text-xs sm:text-sm text-gray-600">Unique Tags</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 mb-6 sm:mb-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder={hasActiveProAccess(profile) ? "Search captures..." : "Search available in Pro plan"}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      disabled={!hasActiveProAccess(profile)}
                      className={`w-full pl-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                        !hasActiveProAccess(profile) 
                          ? 'pr-16 bg-gray-50 text-gray-400 cursor-not-allowed' 
                          : 'pr-4'
                      }`}
                    />
                    {!hasActiveProAccess(profile) && (
                      <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full font-medium">
                        Pro
                      </span>
                    )}
                  </div>
                </div>
                
                <div>
                  <div className="relative">
                    <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <select
                      value={selectedTag}
                      onChange={(e) => setSelectedTag(e.target.value)}
                      disabled={!hasActiveProAccess(profile)}
                      className={`w-full pl-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none ${
                        !hasActiveProAccess(profile) 
                          ? 'pr-16 bg-gray-50 text-gray-400 cursor-not-allowed' 
                          : 'pr-4 bg-white'
                      }`}
                    >
                      <option value="">{hasActiveProAccess(profile) ? 'All Tags' : 'Tags (Pro only)'}</option>
                      {hasActiveProAccess(profile) && allTags.map(tag => (
                        <option key={tag} value={tag}>{tag}</option>
                      ))}
                    </select>
                    {!hasActiveProAccess(profile) && (
                      <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full font-medium">
                        Pro
                      </span>
                    )}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Date {!hasActiveProAccess(profile) && '(Pro)'}
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => {
                        setStartDate(e.target.value)
                        // Refetch captures when date filter changes
                        setTimeout(fetchCaptures, 100)
                      }}
                      disabled={!hasActiveProAccess(profile)}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                        !hasActiveProAccess(profile) 
                          ? 'bg-gray-50 text-gray-400 cursor-not-allowed pr-16' 
                          : ''
                      }`}
                    />
                    {!hasActiveProAccess(profile) && (
                      <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full font-medium">
                        Pro
                      </span>
                    )}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Date {!hasActiveProAccess(profile) && '(Pro)'}
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => {
                        setEndDate(e.target.value)
                        // Refetch captures when date filter changes
                        setTimeout(fetchCaptures, 100)
                      }}
                      disabled={!hasActiveProAccess(profile)}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                        !hasActiveProAccess(profile) 
                          ? 'bg-gray-50 text-gray-400 cursor-not-allowed pr-16' 
                          : ''
                      }`}
                    />
                    {!hasActiveProAccess(profile) && (
                      <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full font-medium">
                        Pro
                      </span>
                    )}
                  </div>
                </div>
              </div>
              
              {hasActiveProAccess(profile) && (startDate || endDate) && (
                <div className="mt-4 flex items-center justify-between">
                  <p className="text-sm text-gray-600">
                    Showing captures {startDate && `from ${new Date(startDate).toLocaleDateString()}`} 
                    {startDate && endDate && ' '}
                    {endDate && `to ${new Date(endDate).toLocaleDateString()}`}
                  </p>
                  <button
                    onClick={() => {
                      setStartDate('')
                      setEndDate('')
                      fetchCaptures()
                    }}
                    className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    Clear Date Filters
                  </button>
                </div>
              )}
              
              {/* Pro Feature Notice for Free Users and Expired Trials */}
              {!hasActiveProAccess(profile) && (
                <div className="mt-6 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-yellow-100 to-yellow-200 rounded-full flex items-center justify-center">
                      <Filter className="w-4 h-4 text-yellow-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">Advanced Filtering is a Pro Feature</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Unlock powerful search, tag filtering, and date range capabilities to find your captures instantly.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Search className="w-4 h-4 text-indigo-600" />
                      <span>Search through all content</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <TagIcon className="w-4 h-4 text-indigo-600" />
                      <span>Filter by tags</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Filter className="w-4 h-4 text-indigo-600" />
                      <span>Date range filtering</span>
                    </div>
                  </div>
                  <Link
                    to="/pricing"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-sm hover:shadow-md text-sm font-medium"
                  >
                    <TagIcon className="w-4 h-4" />
                    Upgrade to Pro
                  </Link>
                </div>
              )}
            </div>

            {/* Captures Grid */}
            {captures.length === 0 && !loading ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {totalCapturesCount === 0 ? 'No captures yet' : 'No captures match your filters'}
                </h3>
                <p className="text-gray-600">
                  {totalCapturesCount === 0 
                    ? 'Start capturing text from websites using your Chrome extension!'
                    : 'Try adjusting your search or filter criteria.'
                  }
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {captures.map(capture => (
                    <CaptureCard
                      key={capture.id}
                      capture={capture}
                      folders={folders}
                      onDelete={handleDelete}
                      onUpdateFolder={(captureId, folderId) => {
                        handleUpdateCapture({ id: captureId, folder_id: folderId })
                      }}
                      onClick={handleCaptureClick}
                    />
                  ))}
                </div>
                
                {/* Load More Button */}
                {hasMoreCaptures && (
                  <div className="text-center mt-8">
                    <button
                      onClick={loadMoreCaptures}
                      disabled={isLoadingMore}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {isLoadingMore ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          Loading...
                        </>
                      ) : (
                        'Load More Captures'
                      )}
                    </button>
                  </div>
                )}
                
                {/* Pagination Info */}
                <div className="text-center mt-4 text-sm text-gray-500">
                  Showing {captures.length} of {totalCapturesCount} captures
                </div>
              </>
            )}
          </div>
        </div>
        
        {/* Capture Detail Modal - All users can view */}
        <CaptureDetailModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          capture={selectedCapture}
          folders={folders}
          onSave={handleUpdateCapture}
          userPlan={hasActiveProAccess(profile) ? 'pro' : 'free'}
          canEdit={hasActiveProAccess(profile)}
        />
        
        {/* New Capture Modal */}
        <CaptureDetailModal
          isOpen={isNewCaptureModalOpen}
          onClose={handleCloseNewCaptureModal}
          capture={null}
          folders={folders}
          onSave={handleCreateCapture}
          userPlan={profile?.plan || 'free'}
        />
        
        {/* Plan Details Modal */}
        <PlanDetailsModal
          isOpen={showPlanDetailsModal}
          onClose={() => setShowPlanDetailsModal(false)}
          userEmail={user.email || ''}
          profile={profile}
          onPlanChange={loadUserProfile}
        />
        
        {/* Camera OCR Modal */}
        <CameraOCR
          isOpen={showCameraOCR}
          onClose={() => setShowCameraOCR(false)}
          onTextExtracted={async (text) => {
            try {
              // Create a new capture with the extracted text
              await handleCreateCapture({
                title: 'OCR Extracted Text',
                content: text,
                tags: ['ocr']
              })
              // Force refresh captures to ensure it shows up
              setTimeout(() => {
                fetchCaptures()
                calculateFolderCounts()
              }, 1000)
            } catch (error) {
              console.error('OCR capture creation failed:', error)
            }
            setShowCameraOCR(false)
          }}
        />
        
        {/* Desktop OCR Modal */}
        <DesktopOCR
          isOpen={showDesktopOCR}
          onClose={() => setShowDesktopOCR(false)}
          onTextExtracted={async (text) => {
            try {
              // Create a new capture with the extracted text
              await handleCreateCapture({
                title: 'OCR Extracted Text',
                content: text,
                tags: ['ocr']
              })
              // Force refresh captures to ensure it shows up
              setTimeout(() => {
                fetchCaptures()
                calculateFolderCounts()
              }, 1000)
            } catch (error) {
              console.error('OCR capture creation failed:', error)
            }
            setShowDesktopOCR(false)
          }}
        />
        

      </main>
    </div>
  )
}