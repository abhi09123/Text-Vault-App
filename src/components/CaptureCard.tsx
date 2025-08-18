import React, { useState } from 'react'
import { Capture, Folder } from '../types/database'
import { ExternalLink, Tag, Calendar, Trash2, FolderOpen, Plus } from 'lucide-react'
import { renderMarkdown } from '../lib/markdown'

interface CaptureCardProps {
  capture: Capture
  folders: Folder[]
  onDelete: (id: string) => void
  onUpdate: (id: string, updates: Partial<Capture>) => void
  onClick?: (capture: Capture) => void
}

export function CaptureCard({ capture, folders, onDelete, onUpdate, onClick }: CaptureCardProps) {
  const [newTag, setNewTag] = useState('')
  const [isAddingTag, setIsAddingTag] = useState(false)
  const [isCreatingFolder, setIsCreatingFolder] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')
  const [selectedFolderId, setSelectedFolderId] = useState(capture.folder_id || '')
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Unknown date'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this capture?')) {
      onDelete(capture.id)
    }
  }

  const handleFolderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    e.stopPropagation()
    const value = e.target.value
    if (value === 'CREATE_NEW') {
      setIsCreatingFolder(true)
    } else {
      setSelectedFolderId(value)
      setHasUnsavedChanges(value !== (capture.folder_id || ''))
    }
  }

  const handleSaveFolder = (e: React.MouseEvent) => {
    e.stopPropagation()
    const folderId = selectedFolderId || null
    console.log('Saving folder assignment:', { captureId: capture.id, folderId, selectedFolderId })
    // Use the original working update method
    onUpdate(capture.id, { 
      id: capture.id,
      title: capture.title,
      content: capture.content,
      folder_id: folderId,
      tags: capture.tags,
      source_url: capture.source_url
    })
    setHasUnsavedChanges(false)
  }

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (newFolderName.trim()) {
      try {
        // This will be handled by the parent component
        onUpdate(capture.id, { createFolder: newFolderName.trim() })
        setNewFolderName('')
        setIsCreatingFolder(false)
      } catch (error) {
        console.error('Error creating folder:', error)
      }
    }
  }

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (newTag.trim() && !capture.tags?.includes(newTag.trim())) {
      const updatedTags = [...(capture.tags || []), newTag.trim()]
      onUpdate(capture.id, { tags: updatedTags })
      setNewTag('')
      setIsAddingTag(false)
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    const updatedTags = capture.tags?.filter(tag => tag !== tagToRemove) || []
    onUpdate(capture.id, { tags: updatedTags })
  }

  return (
    <div 
      className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200 cursor-pointer"
      onClick={() => onClick && onClick(capture)}
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
              {capture.title || 'Untitled Capture'}
            </h3>

          </div>
          <button
            onClick={(e) => {
              e.stopPropagation()
              handleDelete()
            }}
            className="text-gray-400 hover:text-red-500 transition-colors p-1 rounded-md hover:bg-red-50"
            title="Delete capture"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <div className="mb-4">
          <div 
            className="text-gray-700 leading-relaxed line-clamp-4 prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(capture.content) }}
          />
        </div>

        {/* Quick Actions */}
        <div className="mb-4 space-y-2">
          {/* Folder Selector */}
          <div className="flex items-center gap-2">
            <FolderOpen className="w-4 h-4 text-gray-400" />
            {isCreatingFolder ? (
              <form onSubmit={handleCreateFolder} className="inline-flex gap-1">
                <input
                  type="text"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  onBlur={() => setIsCreatingFolder(false)}
                  placeholder="Folder name"
                  className="text-sm border border-gray-200 rounded px-2 py-1 w-24 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  autoFocus
                />
              </form>
            ) : (
              <div className="flex items-center gap-1">
                <select
                  value={selectedFolderId}
                  onChange={handleFolderChange}
                  onClick={(e) => e.stopPropagation()}
                  className="text-sm border border-gray-200 rounded px-2 py-1 bg-white hover:border-gray-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">No Folder</option>
                  {folders.map(folder => (
                    <option key={folder.id} value={folder.id}>{folder.name}</option>
                  ))}
                  <option value="CREATE_NEW">+ Create New Folder</option>
                </select>
                {hasUnsavedChanges && (
                  <button
                    onClick={handleSaveFolder}
                    className="px-2 py-1 bg-indigo-600 text-white text-xs rounded hover:bg-indigo-700 transition-colors"
                  >
                    Save
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 items-center">
            {capture.tags?.map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 text-xs rounded-full group"
              >
                <Tag className="w-3 h-3" />
                {tag}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleRemoveTag(tag)
                  }}
                  className="ml-1 text-indigo-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ×
                </button>
              </span>
            ))}
            
            {isAddingTag ? (
              <form onSubmit={handleAddTag} className="inline-flex">
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  onBlur={() => setIsAddingTag(false)}
                  placeholder="Tag name"
                  className="text-xs border border-gray-200 rounded px-2 py-1 w-20 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  autoFocus
                />
              </form>
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setIsAddingTag(true)
                }}
                className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full hover:bg-gray-200 transition-colors"
              >
                <Plus className="w-3 h-3" />
                Add Tag
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            {formatDate(capture.created_at)}
          </div>
          
          {capture.source_url && (
            <a
              href={capture.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              Source
            </a>
          )}
        </div>
      </div>
    </div>
  )
}