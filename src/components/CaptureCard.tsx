import React, { useState } from 'react'
import { Capture, Folder } from '../types/database'
import { ExternalLink, Tag, Calendar, Trash2, FolderOpen } from 'lucide-react'
import { renderMarkdown } from '../lib/markdown'

interface CaptureCardProps {
  capture: Capture
  folders: Folder[]
  onDelete: (id: string) => void
  onUpdateFolder: (captureId: string, folderId: string | null) => void
  onClick?: (capture: Capture) => void
}

export function CaptureCard({ capture, folders, onDelete, onUpdateFolder, onClick }: CaptureCardProps) {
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

  const handleFolderSelect = (folderId: string | null) => {
    onUpdateFolder(capture.id, folderId)
    setShowContextMenu(false)
  }

  const handleClickOutside = () => {
    setShowContextMenu(false)
  }

  return (
    <>
      <div 
        className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200 cursor-pointer relative"
        onClick={() => onClick && onClick(capture)}
        onContextMenu={handleRightClick}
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

    {/* Context Menu */}
    {showContextMenu && (
      <>
        <div 
          className="fixed inset-0 z-40"
          onClick={handleClickOutside}
        />
        <div 
          className="fixed z-50 bg-white rounded-lg shadow-lg border border-gray-200 py-2 min-w-48"
          style={{ left: contextMenuPosition.x, top: contextMenuPosition.y }}
        >
          <div className="px-3 py-2 text-sm font-medium text-gray-700 border-b border-gray-100">
            Move to Folder
          </div>
          <button
            onClick={() => handleFolderSelect(null)}
            className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
          >
            <FolderOpen className="w-4 h-4" />
            No Folder
          </button>
          {folders.map(folder => (
            <button
              key={folder.id}
              onClick={() => handleFolderSelect(folder.id)}
              className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
            >
              <FolderOpen className="w-4 h-4" />
              {folder.name}
            </button>
          ))}
        </div>
      </>
    )}
  </>
  )
}