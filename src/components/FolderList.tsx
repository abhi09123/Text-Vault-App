import React, { useState } from 'react'
import { Folder } from '../types/database'
import { FolderTree } from './FolderItem'
import { Folder as FolderIcon, Plus, FileText, Crown, Lock } from 'lucide-react'
import { Link } from 'react-router-dom'

interface FolderListProps {
  folders: Folder[]
  selectedFolderId: string | null
  onSelectFolder: (folderId: string | null) => void
  onCreateFolder: (name: string, parentId?: string | null) => Promise<void>
  onUpdateFolder: (id: string, name: string) => Promise<void>
  onDeleteFolder: (id: string) => Promise<void>
  captureCount: number
  folderCounts: Record<string, number>
  userPlan: 'free' | 'pro'
}

export function FolderList({
  folders,
  selectedFolderId,
  onSelectFolder,
  onCreateFolder,
  onUpdateFolder,
  onDeleteFolder,
  captureCount,
  folderCounts,
  userPlan
}: FolderListProps) {
  const [isCreating, setIsCreating] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')
  const [creating, setCreating] = useState(false)

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return

    setCreating(true)
    try {
      await onCreateFolder(newFolderName.trim(), selectedFolderId)
      setNewFolderName('')
      setIsCreating(false)
    } catch (error) {
      console.error('Error creating folder:', error)
      alert('Failed to create folder. Please try again.')
    } finally {
      setCreating(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCreateFolder()
    } else if (e.key === 'Escape') {
      setIsCreating(false)
      setNewFolderName('')
    }
  }

  return (
    <div className="w-80 bg-white rounded-xl shadow-sm border border-gray-200 p-6 h-fit">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <FolderIcon className="w-5 h-5" />
          Folders
          {userPlan === 'free' && (
            <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full font-medium">
              Pro
            </span>
          )}
        </h2>
        {userPlan === 'pro' ? (
          <button
            onClick={() => setIsCreating(true)}
            className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            title="Create new folder"
          >
            <Plus className="w-4 h-4" />
          </button>
        ) : (
          <div className="p-2 text-gray-300 cursor-not-allowed" title="Pro feature">
            <Plus className="w-4 h-4" />
          </div>
        )}
      </div>

      {/* All Captures */}
      <div
        onClick={userPlan === 'pro' ? () => onSelectFolder(null) : undefined}
        className={`flex items-center justify-between p-3 rounded-lg transition-colors mb-2 ${
          userPlan === 'free' 
            ? 'cursor-not-allowed opacity-60' 
            : 'cursor-pointer'
        } ${
          selectedFolderId === null
            ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
            : 'hover:bg-gray-50 text-gray-700'
        }`}
      >
        <div className="flex items-center gap-3">
          <FileText className="w-4 h-4" />
          <span className="font-medium">All Captures</span>
        </div>
        <span className="text-sm bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
          {captureCount}
        </span>
      </div>

      {/* Create New Folder */}
      {isCreating && userPlan === 'pro' && (
        <div className="mb-4 p-3 border border-gray-200 rounded-lg">
          <input
            type="text"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Folder name..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
            autoFocus
          />
          <div className="flex gap-2 mt-2">
            <button
              onClick={handleCreateFolder}
              disabled={creating || !newFolderName.trim()}
              className="flex-1 px-3 py-1.5 bg-indigo-600 text-white text-sm rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {creating ? 'Creating...' : 'Create'}
            </button>
            <button
              onClick={() => {
                setIsCreating(false)
                setNewFolderName('')
              }}
              className="flex-1 px-3 py-1.5 bg-gray-100 text-gray-700 text-sm rounded-md hover:bg-gray-200"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Folder List */}
      {userPlan === 'pro' ? (
        <div className="space-y-1">
          <FolderTree
            folders={buildFolderTree(folders)}
            selectedFolderId={selectedFolderId}
            onSelectFolder={onSelectFolder}
            onUpdateFolder={onUpdateFolder}
            onDeleteFolder={onDeleteFolder}
            folderCounts={folderCounts}
            onCreateFolder={onCreateFolder}
          />
        </div>
      ) : (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gradient-to-r from-yellow-100 to-yellow-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-yellow-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Folders are a Pro Feature</h3>
          <p className="text-sm text-gray-600 mb-4 leading-relaxed">
            Organize your captures with custom folders and keep everything perfectly sorted.
          </p>
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-4 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Crown className="w-4 h-4 text-indigo-600" />
              <span className="text-sm font-semibold text-indigo-800">Pro Features:</span>
            </div>
            <ul className="text-xs text-indigo-700 space-y-1 text-left">
              <li>• Create unlimited folders</li>
              <li>• Organize captures by topic</li>
              <li>• Quick folder navigation</li>
              <li>• Advanced search & filters</li>
            </ul>
          </div>
          <Link
            to="/pricing"
            className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-sm hover:shadow-md text-sm font-medium"
          >
            <Crown className="w-4 h-4" />
            Upgrade to Pro
          </Link>
        </div>
      )}

      {userPlan === 'pro' && folders.length === 0 && !isCreating && (
        <div className="text-center py-8 text-gray-500">
          <FolderIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No folders yet</p>
          <p className="text-xs mt-1">Click + to create your first folder</p>
        </div>
      )}
    </div>
  )
}

function buildFolderTree(folders: Folder[]): Folder[] {
  const folderMap = new Map<string, Folder & { children: Folder[] }>()
  const tree: Folder[] = []

  folders.forEach(folder => {
    folderMap.set(folder.id, { ...folder, children: [] })
  })

  folders.forEach(folder => {
    if (folder.parent_id && folderMap.has(folder.parent_id)) {
      folderMap.get(folder.parent_id)?.children.push(folderMap.get(folder.id)!)
    } else {
      tree.push(folderMap.get(folder.id)!)
    }
  })

  return tree
}