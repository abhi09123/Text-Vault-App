import React, { useState, useEffect, useRef } from 'react'
import { Capture, Folder } from '../types/database'
import { X, Edit3, Save, Download, FileText, Calendar, Tag as TagIcon, ExternalLink, Share2 } from 'lucide-react'
import { ShareModal } from './ShareModal'
import { supabase } from '../lib/supabase'

interface CaptureDetailModalProps {
  isOpen: boolean
  onClose: () => void
  capture: Capture | null
  folders: Folder[]
  onSave: (updatedCapture: Partial<Capture>) => Promise<void>
  userPlan: string
}

export function CaptureDetailModal({ isOpen, onClose, capture, folders, onSave, userPlan }: CaptureDetailModalProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editedTitle, setEditedTitle] = useState('')
  const [editedContent, setEditedContent] = useState('')
  const [editedTags, setEditedTags] = useState('')
  const [editedFolderId, setEditedFolderId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [isShareModalOpen, setIsShareModalOpen] = useState(false)
  const captureContentRef = useRef<HTMLDivElement>(null)

  const isCreating = capture === null
  const isProUser = userPlan === 'pro'

  useEffect(() => {
    if (isCreating) {
      // Initialize empty values for new capture
      setEditedTitle('')
      setEditedContent('')
      setEditedTags('')
      setEditedFolderId(null)
      setIsEditing(true) // Start in edit mode for new captures
    } else if (capture) {
      setEditedTitle(capture.title || '')
      setEditedContent(capture.content || '')
      setEditedTags(capture.tags?.join(', ') || '')
      setEditedFolderId(capture.folder_id || null)
      setIsEditing(false) // Start in view mode for existing captures
    }
  }, [capture, isCreating])

  if (!isOpen) return null

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Unknown date'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const captureData = {
        ...(capture && { id: capture.id }),
        title: editedTitle.trim() || 'Untitled Capture',
        content: editedContent.trim(),
        folder_id: editedFolderId,
        tags: editedTags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0)
      }
      
      await onSave(captureData)
      setIsEditing(false)
    } catch (error) {
      console.error('Error saving capture:', error)
      alert('Failed to save changes. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleDownloadText = () => {
    if (!capture) return
    const content = `Title: ${capture.title || 'Untitled Capture'}\n\nContent:\n${capture.content}\n\nTags: ${capture.tags?.join(', ') || 'None'}\n\nSource: ${capture.source_url || 'Unknown'}\n\nCaptured: ${formatDate(capture.created_at)}`
    
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${capture.title || 'capture'}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleDownloadJson = () => {
    if (!capture) return
    const jsonContent = JSON.stringify(capture, null, 2)
    const blob = new Blob([jsonContent], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${capture.title || 'capture'}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleDownloadPdf = () => {
    if (captureContentRef.current) {
      const { jsPDF } = window.jspdf
      const html2canvas = window.html2canvas

      html2canvas(captureContentRef.current).then(canvas => {
        const imgData = canvas.toDataURL('image/png')
        const pdf = new jsPDF()
        const pdfWidth = pdf.internal.pageSize.getWidth()
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
        pdf.save(`${capture?.title || 'capture'}.pdf`)
      })
    }
  }

  const handleCancel = () => {
    if (isCreating) {
      onClose()
    } else {
      setEditedTitle(capture?.title || '')
      setEditedContent(capture?.content || '')
      setEditedTags(capture?.tags?.join(', ') || '')
      setEditedFolderId(capture?.folder_id || null)
    }
    setIsEditing(false)
  }

  const handleTogglePublic = async (isPublic: boolean) => {
    if (!capture) return

    try {
      const { error } = await supabase
        .from('captures')
        .update({ is_public: isPublic })
        .eq('id', capture.id)

      if (error) throw error

      onSave({ ...capture, is_public: isPublic })
    } catch (error) {
      console.error('Error updating public status:', error)
      alert('Failed to update public status. Please try again.')
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="w-6 h-6 text-white" />
            <h2 className="text-xl font-semibold text-white">
              {isCreating ? 'New Capture' : 'Capture Details'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {!isEditing && !isCreating ? (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 px-3 py-1.5 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors"
              >
                <Edit3 className="w-4 h-4" />
                Edit
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-2 px-3 py-1.5 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {saving ? (isCreating ? 'Creating...' : 'Saving...') : (isCreating ? 'Create' : 'Save')}
                </button>
                <button
                  onClick={handleCancel}
                  className="flex items-center gap-2 px-3 py-1.5 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors"
                >
                  Cancel
                </button>
              </div>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-white hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Title */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
            {isEditing ? (
              <input
                type="text"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Enter title..."
              />
            ) : (
              <h3 className="text-xl font-semibold text-gray-900">
                {capture?.title || 'Untitled Capture'}
              </h3>
            )}
          </div>

          {/* Content */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
            {isEditing ? (
              <textarea
                value={editedContent}
                onChange={(e) => setEditedContent(e.target.value)}
                rows={8}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-vertical"
                placeholder="Enter content..."
              />
            ) : (
              <div ref={captureContentRef} className="bg-gray-50 rounded-lg p-4 border">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  {capture?.title || 'Untitled Capture'}
                </h3>
                <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">
                  {capture?.content || 'No content'}
                </p>
                <div className="mt-4 text-sm text-gray-600">
                  <p><strong>Tags:</strong> {capture?.tags?.join(', ') || 'None'}</p>
                  <p><strong>Source:</strong> {capture?.source_url || 'Unknown'}</p>
                  <p><strong>Captured:</strong> {formatDate(capture?.created_at || null)}</p>
                </div>
              </div>
            )}
          </div>

          {/* Folder Selection */}
          {isProUser && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Folder</label>
              {isEditing ? (
                <select
                  value={editedFolderId || ''}
                  onChange={(e) => setEditedFolderId(e.target.value || null)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="">No Folder</option>
                  {folders.map(folder => (
                    <option key={folder.id} value={folder.id}>
                      {folder.name}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="text-gray-800">
                  {capture?.folder_id ? (
                    <span className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full">
                      <FileText className="w-4 h-4" />
                      {folders.find(f => f.id === capture?.folder_id)?.name || 'Unknown Folder'}
                    </span>
                  ) : (
                    <span className="text-gray-500">No folder assigned</span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Tags */}
          <div className="mb-6">
            <label className={`block text-sm font-medium mb-2 ${
              isProUser ? 'text-gray-700' : 'text-gray-400'
            }`}>
              Tags {!isProUser && '(Pro feature)'}
            </label>
            {isEditing ? (
              <div className="relative">
                <input
                  type="text"
                  value={editedTags}
                  onChange={(e) => setEditedTags(e.target.value)}
                  disabled={!isProUser}
                  className={`w-full px-4 py-2 border rounded-lg ${
                    isProUser
                      ? 'border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500'
                      : 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
                  }`}
                  placeholder={isProUser ? "Enter tags separated by commas..." : "Tags available in Pro plan"}
                />
                {!isProUser && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full font-medium">
                      Pro
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {isProUser && capture?.tags && capture.tags.length > 0 ? (
                  capture?.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-50 text-indigo-700 text-sm rounded-full"
                    >
                      <TagIcon className="w-3 h-3" />
                      {tag}
                    </span>
                  ))
                ) : isProUser ? (
                  <span className="text-gray-500 text-sm">No tags</span>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400 text-sm">Tags available in Pro plan</span>
                    <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full font-medium">
                      Pro
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Metadata */}
          {!isCreating && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="w-4 h-4" />
              <span>Created: {formatDate(capture?.created_at || null)}</span>
            </div>
            {capture?.source_url && (
              <div className="flex items-center gap-2 text-sm">
                <ExternalLink className="w-4 h-4 text-gray-600" />
                <a
                  href={capture?.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 hover:text-indigo-700 truncate"
                >
                  {capture?.source_url}
                </a>
              <button
                onClick={() => setIsShareModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Share2 className="w-4 h-4" />
                Share
              </button>
              </div>
            )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 px-6 py-4 bg-gray-50">
          <div className="flex items-center justify-between">
            {!isCreating && (
              <div className="flex gap-3">
              <button
                onClick={handleDownloadText}
                className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                Download as Text
              </button>
              <button
                onClick={handleDownloadPdf}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                Download as PDF
              </button>
              <button
                onClick={handleDownloadJson}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                Download as JSON
              </button>
              </div>
            )}
            {isCreating && <div></div>}
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        publicUrl={`${window.location.origin}/share/${capture?.public_id}`}
        isPublic={capture?.is_public || false}
        onTogglePublic={handleTogglePublic}
      />
    </div>
  )
}