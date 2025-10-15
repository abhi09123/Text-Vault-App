import React, { useState, useEffect, useRef } from 'react'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import { Capture, Folder } from '../types/database'
import { X, Edit3, Save, Download, FileText, Calendar, Tag as TagIcon, ExternalLink, Share2 } from 'lucide-react'
import { ShareModal } from './ShareModal'
import { supabase } from '../lib/supabase'
import { renderMarkdown } from '../lib/markdown'
import { VoiceRecorder } from './VoiceRecorder'
import { ZettelkastenView } from './ZettelkastenView'
import { NetworkGraph } from './NetworkGraph'
import { ZettelkastenTutorial } from './ZettelkastenTutorial'
import { parseZettelLinks, setupZettelNavigation } from '../lib/zettelUtils'

interface CaptureDetailModalProps {
  isOpen: boolean
  onClose: () => void
  capture: Capture | null
  folders: Folder[]
  onSave: (updatedCapture: Partial<Capture>) => Promise<void>
  userPlan: string
  canEdit?: boolean
  startInEditMode?: boolean
  onNavigateToNote?: (captureId: string) => void
}

export function CaptureDetailModal({ isOpen, onClose, capture, folders, onSave, userPlan, canEdit = true, startInEditMode = false, onNavigateToNote }: CaptureDetailModalProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editedTitle, setEditedTitle] = useState('')
  const [editedContent, setEditedContent] = useState('')
  const [editedTags, setEditedTags] = useState('')
  const [editedFolderId, setEditedFolderId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [isShareModalOpen, setIsShareModalOpen] = useState(false)
  const [showZettelTutorial, setShowZettelTutorial] = useState(false)
  const captureContentRef = useRef<HTMLDivElement>(null)
  const contentDisplayRef = useRef<HTMLDivElement>(null)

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
      // If content looks like plain text (no HTML tags), convert to HTML
      const content = capture.content || ''
      const isHtml = /<([A-Za-z][A-Za-z0-9]*)\b[^>]*>(.*?)<\/\1>/.test(content)
      setEditedContent(isHtml ? content : `<p>${content.replace(/\n/g, '<br />')}</p>`)
      setEditedTags(capture.tags?.join(', ') || '')
      setEditedFolderId(capture.folder_id || null)
      setIsEditing(startInEditMode) // Use startInEditMode prop
    }
  }, [capture, isCreating, startInEditMode])

  // Setup Zettel navigation
  useEffect(() => {
    if (!isEditing && contentDisplayRef.current && onNavigateToNote) {
      return setupZettelNavigation(contentDisplayRef.current, onNavigateToNote)
    }
  }, [isEditing, capture, onNavigateToNote])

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
      // Always save content as HTML
      const captureData = {
        ...(capture && { id: capture.id }),
        title: editedTitle.trim() || 'Untitled Capture',
        content: editedContent.trim(), // ReactQuill value is HTML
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
    <div className="fixed inset-0 bg-white dark:bg-gray-900 z-50">
      <div className="flex flex-col h-full">
        {/* Header */}
        <header className="flex-shrink-0 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="w-6 h-6 text-indigo-600" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                {isCreating ? 'New Capture' : 'Capture Details'}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              {isCreating || isEditing ? (
                canEdit ? (
                  <div className="flex gap-2">
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                    >
                      <Save className="w-4 h-4" />
                      {saving ? (isCreating ? 'Creating...' : 'Saving...') : (isCreating ? 'Create' : 'Save')}
                    </button>
                    <button
                      onClick={handleCancel}
                      className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Editing requires Pro plan
                  </div>
                )
              ) : (
                canEdit ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                    Edit
                  </button>
                ) : (
                  <div className="relative">
                    <button
                      disabled
                      className="flex items-center gap-2 px-4 py-2 bg-gray-300 text-gray-500 rounded-lg cursor-not-allowed opacity-60"
                    >
                      <Edit3 className="w-4 h-4" />
                      Edit
                      <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full font-medium ml-2">
                        Pro
                      </span>
                    </button>
                  </div>
                )
              )}
              <button
                onClick={onClose}
                className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-4xl mx-auto">
            {/* Title */}
            <div className="mb-6">
              {isEditing ? (
                <input
                  type="text"
                  value={editedTitle}
                  onChange={(e) => setEditedTitle(e.target.value)}
                  className="w-full text-3xl font-bold text-gray-900 border-b-2 border-transparent focus:border-indigo-500 outline-none pb-2"
                  placeholder="Enter title..."
                />
              ) : (
                <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {capture?.title || 'Untitled Capture'}
                </h3>
              )}
            </div>

            {/* Folder & Tags Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {isProUser && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Notebook</label>
                  {isEditing ? (
                    <select
                      value={editedFolderId || ''}
                      onChange={(e) => setEditedFolderId(e.target.value || null)}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="">No Notebook</option>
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
                          {folders.find(f => f.id === capture?.folder_id)?.name || 'Unknown Notebook'}
                        </span>
                      ) : (
                        <span className="text-gray-500">No notebook assigned</span>
                      )}
                    </div>
                  )}
                </div>
              )}
              <div>
                <label className={`block text-sm font-medium mb-2 ${isProUser ? 'text-gray-700 dark:text-gray-300' : 'text-gray-400'}`}>
                  Tags {!isProUser && '(Pro feature)'}
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editedTags}
                    onChange={(e) => setEditedTags(e.target.value)}
                    disabled={!isProUser}
                    className={`w-full px-4 py-2 border rounded-lg ${isProUser ? 'border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500' : 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'}`}
                    placeholder={isProUser ? "Enter tags separated by commas..." : "Tags available in Pro plan"}
                  />
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {isProUser && capture?.tags && capture.tags.length > 0 ? (
                      capture?.tags.map((tag, index) => (
                        <span key={index} className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-50 text-indigo-700 text-sm rounded-full">
                          <TagIcon className="w-3 h-3" />
                          {tag}
                        </span>
                      ))
                    ) : isProUser ? (
                      <span className="text-gray-500 text-sm">No tags</span>
                    ) : (
                      <span className="text-gray-400 text-sm">Tags available in Pro plan</span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Content Area */}
            <div className="mb-6">
              {isEditing ? (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-gray-700">Content</label>
                    <VoiceRecorder
                      onTranscription={(text) => {
                        setEditedContent(prev => {
                          // If content is empty, just add the new text
                          if (!prev || prev.trim() === '' || prev === '<p><br></p>') {
                            return `<p>${text}</p>`;
                          }
                          // If content exists, append the new text
                          const withoutClosingP = prev.replace(/<\/p>\s*$/, '');
                          return `${withoutClosingP} ${text}</p>`;
                        });
                      }}
                      onError={(error) => {
                        console.error('Voice recording error:', error);
                      }}
                      isProUser={isProUser}
                      onUpgradeClick={() => {
                        alert('Voice recording is a Pro feature. Upgrade to Pro to use voice notes!');
                      }}
                    />
                  </div>
                  <ReactQuill
                    value={editedContent}
                    onChange={setEditedContent}
                    className="w-full text-lg text-gray-800"
                    style={{ height: '400px' }}
                  />
                </div>
              ) : (
                <div 
                  ref={(el) => {
                    captureContentRef.current = el;
                    contentDisplayRef.current = el;
                  }}
                  className="text-lg text-gray-800 dark:text-gray-200 leading-relaxed min-h-[200px] p-4 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 prose prose-lg max-w-none dark:prose-invert" 
                  dangerouslySetInnerHTML={{ 
                    __html: renderMarkdown(parseZettelLinks(capture?.content || 'No content', onNavigateToNote || (() => {}))) 
                  }} 
                />
              )}
            </div>

            {/* Zettelkasten Connections */}
            {!isCreating && capture && isProUser && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Zettelkasten Network</h3>
                  <button
                    onClick={() => setShowZettelTutorial(true)}
                    className="text-sm text-blue-600 hover:text-blue-800 underline"
                  >
                    How does this work?
                  </button>
                </div>
                <ZettelkastenView 
                  captureId={capture.id} 
                  onLinkNote={(targetId, type) => {
                    console.log('Link note:', targetId, type);
                  }}
                  onNavigateToNote={onNavigateToNote}
                />
                <NetworkGraph 
                  captureId={capture.id}
                  onNodeClick={onNavigateToNote || (() => {})}
                />
              </div>
            )}

            {/* Metadata */}
            {!isCreating && (
              <div className="text-sm text-gray-500">
                <p>Created: {formatDate(capture?.created_at || null)}</p>
                {capture?.zettel_id && <p>Zettel ID: <span className="font-mono text-indigo-600">[[{capture.zettel_id}]]</span></p>}
                {capture?.source_url && <p>Source: <a href={capture.source_url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">{capture.source_url}</a></p>}
              </div>
            )}
          </div>
        </main>

        {/* Footer */}
        <footer className="flex-shrink-0 bg-gray-50 border-t border-gray-200 px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-end gap-2">
            {!isCreating && (
              <>
                <button onClick={() => setIsShareModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  <Share2 className="w-4 h-4" />
                  Share
                </button>
                <button onClick={handleDownloadText} className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors">
                  <Download className="w-4 h-4" />
                  Text
                </button>
                <button onClick={handleDownloadPdf} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
                  <Download className="w-4 h-4" />
                  PDF
                </button>
                <button onClick={handleDownloadJson} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
                  <Download className="w-4 h-4" />
                  JSON
                </button>
              </>
            )}
          </div>
        </footer>
      </div>
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        publicUrl={`${window.location.origin}/share/${capture?.public_id}`}
        isPublic={capture?.is_public || false}
        onTogglePublic={handleTogglePublic}
      />
      <ZettelkastenTutorial
        isOpen={showZettelTutorial}
        onClose={() => setShowZettelTutorial(false)}
      />
    </div>
  )
}