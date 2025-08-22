import React, { useEffect, useRef } from 'react'
import { Folder, Plus, Tag, Edit, Trash2, Copy, ExternalLink, Star } from 'lucide-react'
import { Capture, Folder as FolderType } from '../types/database'

interface CaptureContextMenuProps {
  capture: Capture
  folders: FolderType[]
  position: { x: number; y: number }
  onClose: () => void
  onMoveToFolder: (folderId: string | null) => void
  onCreateFolder: () => void
  onEdit: () => void
  onDelete: () => void
  onAddTags: () => void
}

export const CaptureContextMenu: React.FC<CaptureContextMenuProps> = ({
  capture,
  folders,
  position,
  onClose,
  onMoveToFolder,
  onCreateFolder,
  onEdit,
  onDelete,
  onAddTags
}) => {
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose()
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [onClose])

  const getSuggestedFolder = (): FolderType | null => {
    const content = capture.content.toLowerCase()
    const sourceUrl = capture.source_url?.toLowerCase() || ''

    // Smart suggestions based on content
    if (content.includes('meeting') || content.includes('standup')) {
      return folders.find(f => f.name.toLowerCase().includes('meeting')) || null
    }
    if (content.includes('react') || content.includes('usestate')) {
      return folders.find(f => f.name.toLowerCase().includes('react')) || null
    }
    if (content.includes('function') || sourceUrl.includes('github.com')) {
      return folders.find(f => f.name.toLowerCase().includes('code')) || null
    }
    if (content.includes('recipe') || content.includes('ingredients')) {
      return folders.find(f => f.name.toLowerCase().includes('recipe')) || null
    }

    return null
  }

  const suggestedFolder = getSuggestedFolder()
  const buildFolderTree = (folders: FolderType[], parentId: string | null = null): FolderType[] => {
    return folders
      .filter(f => f.parent_id === parentId)
      .sort((a, b) => a.name.localeCompare(b.name))
  }

  const renderFolderTree = (folders: FolderType[], level = 0) => {
    return folders.map(folder => {
      const children = buildFolderTree(folders, folder.id)
      const isSuggested = suggestedFolder?.id === folder.id
      
      return (
        <div key={folder.id}>
          <button
            className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 flex items-center gap-2 ${
              isSuggested ? 'bg-yellow-50 text-yellow-800' : 'text-gray-700'
            }`}
            style={{ paddingLeft: `${12 + level * 16}px` }}
            onClick={() => {
              onMoveToFolder(folder.id)
              onClose()
            }}
          >
            {isSuggested && <Star className="w-3 h-3 text-yellow-500" />}
            <span className="text-base">{folder.icon}</span>
            <span className="flex-1">{folder.name}</span>
          </button>
          {children.length > 0 && renderFolderTree(children, level + 1)}
        </div>
      )
    })
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    onClose()
  }

  return (
    <div
      ref={menuRef}
      className="fixed bg-white rounded-lg shadow-lg border border-gray-200 py-2 min-w-48 z-50"
      style={{
        left: position.x,
        top: position.y,
        maxHeight: '400px',
        overflowY: 'auto'
      }}
    >
      {/* Move to Folder Section */}
      <div className="px-3 py-1 text-xs font-medium text-gray-500 uppercase tracking-wide">
        Move to Notebook
      </div>
      
      {/* All Captures */}
      <button
        className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 flex items-center gap-2 text-gray-700"
        onClick={() => {
          onMoveToFolder(null)
          onClose()
        }}
      >
        <span className="text-base">📚</span>
        <span>All Captures</span>
      </button>

      {/* Suggested Folder */}
      {suggestedFolder && (
        <button
          className="w-full text-left px-3 py-2 text-sm bg-yellow-50 hover:bg-yellow-100 flex items-center gap-2 text-yellow-800"
          onClick={() => {
            onMoveToFolder(suggestedFolder.id)
            onClose()
          }}
        >
          <Star className="w-3 h-3 text-yellow-500" />
          <span className="text-base">{suggestedFolder.icon}</span>
          <span>Suggested: {suggestedFolder.name}</span>
        </button>
      )}

      {/* Folder Tree */}
      <div className="max-h-32 overflow-y-auto">
        {renderFolderTree(buildFolderTree(folders))}
      </div>

      {/* Create New Folder */}
      <button
        className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 flex items-center gap-2 text-gray-700"
        onClick={() => {
          onCreateFolder()
          onClose()
        }}
      >
        <Plus className="w-4 h-4" />
        <span>Create New Notebook...</span>
      </button>

      <div className="border-t border-gray-100 my-1"></div>

      {/* Other Actions */}
      <button
        className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 flex items-center gap-2 text-gray-700"
        onClick={() => {
          onAddTags()
          onClose()
        }}
      >
        <Tag className="w-4 h-4" />
        <span>Add Tags</span>
      </button>

      <button
        className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 flex items-center gap-2 text-gray-700"
        onClick={() => copyToClipboard(capture.content)}
      >
        <Copy className="w-4 h-4" />
        <span>Copy Content</span>
      </button>

      {capture.source_url && (
        <button
          className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 flex items-center gap-2 text-gray-700"
          onClick={() => {
            window.open(capture.source_url!, '_blank')
            onClose()
          }}
        >
          <ExternalLink className="w-4 h-4" />
          <span>Open Source</span>
        </button>
      )}

      <button
        className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 flex items-center gap-2 text-gray-700"
        onClick={() => {
          onEdit()
          onClose()
        }}
      >
        <Edit className="w-4 h-4" />
        <span>Edit Capture</span>
      </button>

      <div className="border-t border-gray-100 my-1"></div>

      <button
        className="w-full text-left px-3 py-2 text-sm hover:bg-red-50 flex items-center gap-2 text-red-600"
        onClick={() => {
          onDelete()
          onClose()
        }}
      >
        <Trash2 className="w-4 h-4" />
        <span>Delete</span>
      </button>
    </div>
  )
}