import React, { useEffect, useRef, useState } from 'react'
import { Folder, Plus, Tag, Edit, Trash2, Copy, ExternalLink, Star, Search, ChevronDown, ChevronRight } from 'lucide-react'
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
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedSections, setExpandedSections] = useState({
    autoCreated: true,
    personal: true,
    archive: false
  })
  const [showNotebookDropdown, setShowNotebookDropdown] = useState(false)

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

  const categorizeFolder = (folder: FolderType): 'autoCreated' | 'personal' | 'archive' => {
    const autoCreatedNames = ['meeting notes', 'code snippets', 'email notes', 'ai conversations', 'social media', 'articles', 'recipes']
    if (autoCreatedNames.includes(folder.name.toLowerCase())) {
      return 'autoCreated'
    }
    // Simple heuristic: folders with no captures in last 30 days = archive
    return 'personal'
  }

  const filterFolders = (folders: FolderType[]) => {
    if (!searchTerm) return folders
    return folders.filter(f => f.name.toLowerCase().includes(searchTerm.toLowerCase()))
  }

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }))
  }

  const suggestedFolder = getSuggestedFolder()
  const filteredFolders = filterFolders(folders)
  
  const categorizedFolders = {
    autoCreated: filteredFolders.filter(f => categorizeFolder(f) === 'autoCreated'),
    personal: filteredFolders.filter(f => categorizeFolder(f) === 'personal'),
    archive: filteredFolders.filter(f => categorizeFolder(f) === 'archive')
  }

  const renderFolderSection = (title: string, folders: FolderType[], sectionKey: keyof typeof expandedSections, icon: string) => {
    if (folders.length === 0) return null
    
    const isExpanded = expandedSections[sectionKey]
    
    return (
      <div key={sectionKey}>
        <button
          className="w-full text-left px-3 py-2 text-xs font-medium text-gray-500 hover:bg-gray-50 flex items-center gap-2"
          onClick={() => toggleSection(sectionKey)}
        >
          {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          <span>{icon}</span>
          <span>{title} ({folders.length})</span>
        </button>
        {isExpanded && folders.map(folder => {
          const isSuggested = suggestedFolder?.id === folder.id
          return (
            <button
              key={folder.id}
              className={`w-full text-left px-6 py-2 text-sm hover:bg-gray-100 flex items-center gap-2 ${
                isSuggested ? 'bg-yellow-50 text-yellow-800' : 'text-gray-700'
              }`}
              onClick={() => {
                onMoveToFolder(folder.id)
                onClose()
              }}
            >
              {isSuggested && <Star className="w-3 h-3 text-yellow-500" />}
              <span className="text-base">{folder.icon || '📁'}</span>
              <span className="flex-1">{folder.name}</span>
            </button>
          )
        })}
      </div>
    )
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    onClose()
  }

  return (
    <div
      ref={menuRef}
      className="fixed bg-white rounded-lg shadow-lg border border-gray-200 py-2 min-w-56 z-50"
      style={{
        left: position.x,
        top: position.y,
        maxHeight: '400px',
        overflowY: 'auto'
      }}
    >
      {/* Move to Notebook Section */}
      <button
        className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 flex items-center justify-between text-gray-700 font-medium"
        onClick={() => setShowNotebookDropdown(!showNotebookDropdown)}
      >
        <div className="flex items-center gap-2">
          <Folder className="w-4 h-4" />
          <span>Move to Notebook</span>
        </div>
        {showNotebookDropdown ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
      </button>
      
      {showNotebookDropdown && (
        <div className="bg-gray-50 border-l-2 border-indigo-200">
          {/* Search Box */}
          <div className="px-3 py-2">
            <div className="relative">
              <Search className="w-3 h-3 absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search notebooks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-7 pr-2 py-1 text-xs border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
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
          {suggestedFolder && !searchTerm && (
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

          {/* Folder Sections */}
          {searchTerm ? (
            // Show flat filtered list when searching
            <div className="max-h-48 overflow-y-auto">
              {filteredFolders.map(folder => {
                const isSuggested = suggestedFolder?.id === folder.id
                return (
                  <button
                    key={folder.id}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 flex items-center gap-2 ${
                      isSuggested ? 'bg-yellow-50 text-yellow-800' : 'text-gray-700'
                    }`}
                    onClick={() => {
                      onMoveToFolder(folder.id)
                      onClose()
                    }}
                  >
                    {isSuggested && <Star className="w-3 h-3 text-yellow-500" />}
                    <span className="text-base">{folder.icon || '📁'}</span>
                    <span className="flex-1">{folder.name}</span>
                  </button>
                )
              })}
            </div>
          ) : (
            // Show categorized sections when not searching
            <div className="max-h-48 overflow-y-auto">
              {renderFolderSection('Auto-Created', categorizedFolders.autoCreated, 'autoCreated', '🤖')}
              {renderFolderSection('Personal', categorizedFolders.personal, 'personal', '👤')}
              {renderFolderSection('Archive', categorizedFolders.archive, 'archive', '📦')}
            </div>
          )}

          {/* Create New Folder */}
          <button
            className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 flex items-center gap-2 text-gray-700 border-t border-gray-200"
            onClick={() => {
              onCreateFolder()
              onClose()
            }}
          >
            <Plus className="w-4 h-4" />
            <span>Create New Notebook...</span>
          </button>
        </div>
      )}

      <div className="border-t border-gray-100 my-1"></div>

      {/* Perform Tasks Section */}
      <div className="px-3 py-1 text-xs font-medium text-gray-500 uppercase tracking-wide">
        Perform Tasks
      </div>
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