import React, { useState } from 'react'
import { Capture, Folder } from '../types/database'
import { ExternalLink, Tag, Calendar, Trash2, Pin } from 'lucide-react'
import { renderMarkdown } from '../lib/markdown'
import { CaptureContextMenu } from './CaptureContextMenu'

interface CaptureCardProps {
  capture: Capture
  folders: Folder[]
  onDelete: (id: string) => void
  onUpdateFolder: (captureId: string, folderId: string | null) => void
  onClick?: (capture: Capture, editMode?: boolean) => void
  onCreateFolder?: () => void
  onAddTags?: (capture: Capture) => void
  onPin?: (captureId: string, isPinned: boolean) => void
}

export function CaptureCard({ capture, folders, onDelete, onUpdateFolder, onClick, onCreateFolder, onAddTags, onPin }: CaptureCardProps) {
  const [showContextMenu, setShowContextMenu] = useState(false)
  const [contextMenuPosition, setContextMenuPosition] = useState({ x: 0, y: 0 })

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

  const handleRightClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setContextMenuPosition({ x: e.clientX, y: e.clientY })
    setShowContextMenu(true)
  }

  const handleMoveToFolder = (folderId: string | null) => {
    onUpdateFolder(capture.id, folderId)
  }

  const handleEdit = () => {
    onClick?.(capture, true) // Pass true to open in edit mode
  }

  const handleAddTags = () => {
    onClick?.(capture, true) // Pass true to open in edit mode for adding tags
  }

  const handleCreateFolder = () => {
    onCreateFolder?.()
  }

  return (
    <>
      <div 
        className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow duration-200 cursor-pointer relative"
        onClick={() => onClick && onClick(capture)}
        onContextMenu={handleRightClick}
      >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0 pr-2">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-2 flex items-center gap-2">
              {capture.title || 'Untitled Capture'}
              {capture.is_pinned && (
                <Pin className="w-3 h-3 text-indigo-600 fill-current flex-shrink-0" title="Pinned" />
              )}
            </h3>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              onClick={(e) => {
                e.stopPropagation()
                onPin?.(capture.id, !capture.is_pinned)
              }}
              className={`p-1 rounded-md transition-colors ${
                capture.is_pinned 
                  ? 'text-indigo-600 hover:bg-indigo-50' 
                  : 'text-gray-400 hover:text-indigo-600 hover:bg-indigo-50'
              }`}
              title={capture.is_pinned ? 'Unpin' : 'Pin'}
            >
              <Pin className={`w-4 h-4 ${capture.is_pinned ? 'fill-current' : ''}`} />
            </button>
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
        </div>

        <div className="mb-4">
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed line-clamp-3">
            {capture.content.replace(/<[^>]*>/g, '').replace(/&[^;]+;/g, ' ').trim().substring(0, 150)}{capture.content.replace(/<[^>]*>/g, '').length > 150 ? '...' : ''}
          </p>
        </div>

        {capture.tags && capture.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {capture.tags.map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-50 text-indigo-700 text-sm rounded-full"
              >
                <Tag className="w-3 h-3" />
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            {formatDate(capture.created_at)}
          </div>
          
          {capture.source_url && (
            <a
              href={capture.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              Source
            </a>
          )}
        </div>
      </div>
    </div>

    {/* Enhanced Context Menu */}
    {showContextMenu && (
      <CaptureContextMenu
        capture={capture}
        folders={folders}
        position={contextMenuPosition}
        onClose={() => setShowContextMenu(false)}
        onMoveToFolder={handleMoveToFolder}
        onCreateFolder={handleCreateFolder}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onAddTags={handleAddTags}
      />
    )}
  </>
  )
}