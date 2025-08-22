import React, { useState } from 'react'
import { Folder } from '../types/database'
import { Folder as FolderIcon, Edit3, Trash2, Check, X, ChevronRight, Plus } from 'lucide-react'

interface FolderTreeProps {
  folders: Folder[]
  selectedFolderId: string | null
  onSelectFolder: (folderId: string | null) => void
  onUpdateFolder: (id: string, name: string) => Promise<void>
  onDeleteFolder: (id: string) => Promise<void>
  folderCounts: Record<string, number>
  onCreateFolder: (name: string, parentId?: string) => Promise<void>
  level?: number
}

export function FolderTree({ folders, selectedFolderId, onSelectFolder, onUpdateFolder, onDeleteFolder, folderCounts, onCreateFolder, level = 0 }: FolderTreeProps) {
  return (
    <div style={{ marginLeft: `${level * 20}px` }}>
      {folders.map(folder => (
        <FolderItem
          folder={folder}
          isSelected={selectedFolderId === folder.id}
          captureCount={folderCounts[folder.id] || 0}
          onSelect={() => onSelectFolder(folder.id)}
          onUpdate={onUpdateFolder}
          onDelete={onDeleteFolder}
          selectedFolderId={selectedFolderId}
          onSelectFolder={onSelectFolder}
          folderCounts={folderCounts}
          onCreateFolder={onCreateFolder}
          collapsed={collapsed}
        />
      ))}
    </div>
  )
}

interface FolderItemProps {
  folder: Folder
  isSelected: boolean
  captureCount: number
  onSelect: () => void
  onUpdate: (id: string, name: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
  selectedFolderId: string | null
  onSelectFolder: (folderId: string | null) => void
  folderCounts: Record<string, number>
  onCreateFolder: (name: string, parentId?: string) => Promise<void>
}

export function FolderItem({
  folder,
  isSelected,
  captureCount,
  onSelect,
  onUpdate,
  onDelete,
  selectedFolderId,
  onSelectFolder,
  folderCounts,
  onCreateFolder
}: FolderItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [isCreatingSubfolder, setIsCreatingSubfolder] = useState(false)
  const [newSubfolderName, setNewSubfolderName] = useState('')
  const [creating, setCreating] = useState(false)
  const [editName, setEditName] = useState(folder.name)
  const [updating, setUpdating] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleUpdate = async () => {
    if (!editName.trim() || editName.trim() === folder.name) {
      setIsEditing(false)
      setEditName(folder.name)
      return
    }

    setUpdating(true)
    try {
      await onUpdate(folder.id, editName.trim())
      setIsEditing(false)
    } catch (error) {
      console.error('Error updating folder:', error)
      alert('Failed to update folder. Please try again.')
      setEditName(folder.name)
    } finally {
      setUpdating(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete the folder "${folder.name}"? This will also delete all of its subfolders. Captures in this folder and its subfolders will be moved to "All Captures".`)) {
      return
    }

    setDeleting(true)
    try {
      await onDelete(folder.id)
    } catch (error) {
      console.error('Error deleting folder:', error)
      alert('Failed to delete folder. Please try again.')
    } finally {
      setDeleting(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleUpdate()
    } else if (e.key === 'Escape') {
      setIsEditing(false)
      setEditName(folder.name)
    }
  }

  const handleCreateSubfolder = async () => {
    if (!newSubfolderName.trim()) return

    setCreating(true)
    try {
      await onCreateFolder(newSubfolderName.trim(), folder.id)
      setNewSubfolderName('')
      setIsCreatingSubfolder(false)
    } catch (error) {
      console.error('Error creating subfolder:', error)
      alert('Failed to create subfolder. Please try again.')
    } finally {
      setCreating(false)
    }
  }

  if (isEditing) {
    return (
      <div className="p-3 border border-indigo-200 rounded-lg bg-indigo-50">
        <input
          type="text"
          value={editName}
          onChange={(e) => setEditName(e.target.value)}
          onKeyDown={handleKeyPress}
          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          autoFocus
        />
        <div className="flex gap-1 mt-2">
          <button
            onClick={handleUpdate}
            disabled={updating}
            className="flex-1 flex items-center justify-center gap-1 px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 disabled:opacity-50"
          >
            <Check className="w-3 h-3" />
            {updating ? 'Saving...' : 'Save'}
          </button>
          <button
            onClick={() => {
              setIsEditing(false)
              setEditName(folder.name)
            }}
            className="flex-1 flex items-center justify-center gap-1 px-2 py-1 bg-gray-500 text-white text-xs rounded hover:bg-gray-600"
          >
            <X className="w-3 h-3" />
            Cancel
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <div
        className={`group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
          isSelected
            ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
            : 'hover:bg-gray-50 text-gray-700'
        }`}
      >
        <div className="flex items-center gap-3 flex-1 min-w-0" onClick={onSelect}>
          <div className="flex items-center gap-1">
            {folder.children && folder.children.length > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setIsExpanded(!isExpanded)
                }}
                className="p-1 rounded hover:bg-gray-200"
              >
                <ChevronRight className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
              </button>
            )}
            <FolderIcon className="w-4 h-4 flex-shrink-0" />
          </div>
          <span className="font-medium truncate">{folder.name}</span>
          <span className="text-sm bg-gray-100 text-gray-600 px-2 py-1 rounded-full flex-shrink-0">
            {captureCount}
          </span>
        </div>
        
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation()
              setIsCreatingSubfolder(true)
            }}
            className="p-1 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded transition-colors"
            title="Add subfolder"
          >
            <Plus className="w-3 h-3" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              setIsEditing(true)
            }}
            className="p-1 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
            title="Edit folder"
          >
            <Edit3 className="w-3 h-3" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              handleDelete()
            }}
            disabled={deleting}
            className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
            title="Delete folder"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
      {isExpanded && folder.children && (
        <FolderTree
          folders={folder.children}
          selectedFolderId={selectedFolderId}
          onSelectFolder={onSelectFolder}
          onUpdateFolder={onUpdate}
          onDeleteFolder={onDelete}
          folderCounts={folderCounts}
          onCreateFolder={onCreateFolder}
          level={1}
        />
      )}
      {!collapsed && isCreatingSubfolder && (
        <div className="ml-5 mt-2">
          <input
            type="text"
            value={newSubfolderName}
            onChange={(e) => setNewSubfolderName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreateSubfolder()}
            placeholder="New subfolder..."
            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
            autoFocus
          />
          <div className="flex gap-1 mt-1">
            <button
              onClick={handleCreateSubfolder}
              disabled={creating}
              className="flex-1 text-xs bg-green-600 text-white rounded py-1"
            >
              Create
            </button>
            <button
              onClick={() => setIsCreatingSubfolder(false)}
              className="flex-1 text-xs bg-gray-500 text-white rounded py-1"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </>
  )
}