import React, { useState } from 'react'
import { Folder } from '../types/database'
import { FolderTree } from './FolderItem'
import { BookOpen, Plus, FileText, Crown, Lock, Sparkles } from 'lucide-react'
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
  collapsed?: boolean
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
  userPlan,
  collapsed = false
}: FolderListProps) {
  const [isCreating, setIsCreating] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')
  const [creating, setCreating] = useState(false)

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return

    setCreating(true)
    try {
      await onCreateFolder(newFolderName.trim())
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
    <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 h-fit transition-all duration-300 ${
      collapsed ? 'w-16 p-2' : 'w-80 p-6'
    }`}>
      <div className={`flex items-center justify-between mb-6 ${
        collapsed ? 'flex-col gap-2' : ''
      }`}>
        <h2 className={`text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2 ${
          collapsed ? 'text-sm' : ''
        }`}>
          <BookOpen className="w-5 h-5 text-indigo-600" />
          {!collapsed && (
            <>
              Notebooks
              {userPlan === 'free' && (
                <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full font-medium">
                  Pro
                </span>
              )}
            </>
          )}
        </h2>
        {userPlan === 'pro' ? (
          <button
            onClick={() => setIsCreating(true)}
            className={`flex items-center gap-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-sm ${
              collapsed ? 'p-1' : 'px-3 py-1.5 text-sm'
            }`}
            title="Create new notebook"
          >
            <Plus className="w-4 h-4" />
            {!collapsed && 'New'}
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
        className={`flex items-center p-3 rounded-lg transition-all duration-200 mb-2 ${
          userPlan === 'free' 
            ? 'cursor-not-allowed opacity-60' 
            : 'cursor-pointer'
        } ${
          selectedFolderId === null
            ? 'bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-700 border border-indigo-200 shadow-sm'
            : 'hover:bg-gray-50 dark:hover:bg-gray-700 hover:shadow-sm text-gray-700 dark:text-gray-300'
        } ${collapsed ? 'justify-center' : 'justify-between'}`}
        title={collapsed ? `All Captures (${captureCount})` : ''}
      >
        <div className="flex items-center gap-3">
          <span className="text-lg">📚</span>
          {!collapsed && <span className="font-medium">All Captures</span>}
        </div>
        {!collapsed && (
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
            captureCount > 0 
              ? 'bg-indigo-100 text-indigo-700' 
              : 'bg-gray-100 text-gray-500'
          }`}>
            {captureCount}
          </span>
        )}
      </div>

      {/* Create New Folder */}
      {isCreating && userPlan === 'pro' && !collapsed && (
        <div className="mb-4 p-4 bg-gradient-to-r from-gray-50 to-indigo-50 rounded-lg border border-indigo-200">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="w-4 h-4 text-indigo-600" />
            <span className="text-sm font-medium text-gray-900">New Notebook</span>
          </div>
          <input
            type="text"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Notebook name..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
            autoFocus
          />
          <div className="flex gap-2 mt-3">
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
            collapsed={collapsed}
          />
        </div>
      ) : (
        {!collapsed && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gradient-to-r from-yellow-100 to-yellow-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-yellow-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Smart Notebooks are a Pro Feature</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 leading-relaxed">
              Organize captures with nested notebooks, templates, and AI-powered categorization.
            </p>
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-4 mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Crown className="w-4 h-4 text-indigo-600" />
                <span className="text-sm font-semibold text-indigo-800">Pro Features:</span>
              </div>
              <ul className="text-xs text-indigo-700 space-y-1 text-left">
                <li>• Create unlimited notebooks</li>
                <li>• Nested organization</li>
                <li>• Smart categorization</li>
                <li>• Custom templates</li>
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
      )}

      {userPlan === 'pro' && folders.length === 0 && !isCreating && !collapsed && (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No notebooks yet</p>
          <p className="text-xs mt-1">Click "New" to create your first notebook</p>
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