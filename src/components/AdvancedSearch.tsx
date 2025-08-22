import React, { useState, useEffect } from 'react'
import { Search, Filter, Calendar, Tag, Globe, X, Clock } from 'lucide-react'
import { Folder } from '../types/database'

interface SearchFilters {
  query: string
  tags: string[]
  folders: string[]
  dateRange: { start: string; end: string }
  sources: string[]
  contentType: string
}

interface AdvancedSearchProps {
  onSearch: (filters: SearchFilters) => void
  folders: Folder[]
  allTags: string[]
  isProUser: boolean
}

export const AdvancedSearch: React.FC<AdvancedSearchProps> = ({
  onSearch,
  folders,
  allTags,
  isProUser
}) => {
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    tags: [],
    folders: [],
    dateRange: { start: '', end: '' },
    sources: [],
    contentType: 'all'
  })
  
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [recentSearches, setRecentSearches] = useState<string[]>([])

  useEffect(() => {
    // Load recent searches from localStorage
    const saved = localStorage.getItem('recentSearches')
    if (saved) {
      setRecentSearches(JSON.parse(saved))
    }
  }, [])

  const handleSearch = () => {
    onSearch(filters)
    
    // Save to recent searches
    if (filters.query.trim()) {
      const updated = [filters.query, ...recentSearches.filter(s => s !== filters.query)].slice(0, 5)
      setRecentSearches(updated)
      localStorage.setItem('recentSearches', JSON.stringify(updated))
    }
  }

  const addTag = (tag: string) => {
    if (!filters.tags.includes(tag)) {
      setFilters(prev => ({ ...prev, tags: [...prev.tags, tag] }))
    }
  }

  const removeTag = (tag: string) => {
    setFilters(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }))
  }

  const addFolder = (folderId: string) => {
    if (!filters.folders.includes(folderId)) {
      setFilters(prev => ({ ...prev, folders: [...prev.folders, folderId] }))
    }
  }

  const removeFolder = (folderId: string) => {
    setFilters(prev => ({ ...prev, folders: prev.folders.filter(f => f !== folderId) }))
  }

  const clearFilters = () => {
    setFilters({
      query: '',
      tags: [],
      folders: [],
      dateRange: { start: '', end: '' },
      sources: [],
      contentType: 'all'
    })
  }

  const commonSources = [
    { domain: 'github.com', icon: '💻', name: 'GitHub' },
    { domain: 'stackoverflow.com', icon: '❓', name: 'Stack Overflow' },
    { domain: 'medium.com', icon: '📰', name: 'Medium' },
    { domain: 'twitter.com', icon: '🐦', name: 'Twitter' },
    { domain: 'chatgpt.com', icon: '🤖', name: 'ChatGPT' },
    { domain: 'youtube.com', icon: '📺', name: 'YouTube' }
  ]

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      {/* Main Search Bar */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder={isProUser ? "Search..." : "Pro only"}
          value={filters.query}
          onChange={(e) => setFilters(prev => ({ ...prev, query: e.target.value }))}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          disabled={!isProUser}
          className={`w-full pl-10 pr-32 sm:pr-28 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
            !isProUser ? 'bg-gray-50 text-gray-400 cursor-not-allowed' : ''
          }`}
        />
        <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`p-1 rounded ${showAdvanced ? 'text-indigo-600' : 'text-gray-400'} hover:text-indigo-600`}
            disabled={!isProUser}
          >
            <Filter className="w-4 h-4" />
          </button>
          {(filters.query || filters.tags.length > 0 || filters.folders.length > 0) && (
            <button
              onClick={() => {
                clearFilters()
                onSearch({
                  query: '',
                  tags: [],
                  folders: [],
                  dateRange: { start: '', end: '' },
                  sources: [],
                  contentType: 'all'
                })
              }}
              className="p-1 text-gray-600 hover:text-gray-800"
              title="Clear"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={handleSearch}
            disabled={!isProUser}
            className="px-2 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50 text-xs sm:text-sm"
          >
            <span className="hidden sm:inline">Search</span>
            <Search className="w-4 h-4 sm:hidden" />
          </button>
        </div>
      </div>

      {/* Recent Searches */}
      {recentSearches.length > 0 && !showAdvanced && (
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-600">Recent searches</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((search, index) => (
              <button
                key={index}
                onClick={() => setFilters(prev => ({ ...prev, query: search }))}
                className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200"
              >
                {search}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Advanced Filters */}
      {showAdvanced && isProUser && (
        <div className="space-y-4 border-t border-gray-200 pt-4">
          {/* Selected Filters Display */}
          {(filters.tags.length > 0 || filters.folders.length > 0) && (
            <div className="flex flex-wrap gap-2 p-3 bg-gray-50 rounded-lg">
              {filters.tags.map(tag => (
                <span key={tag} className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-100 text-indigo-800 rounded text-sm">
                  <Tag className="w-3 h-3" />
                  {tag}
                  <button onClick={() => removeTag(tag)} className="ml-1 hover:text-indigo-600">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              {filters.folders.map(folderId => {
                const folder = folders.find(f => f.id === folderId)
                return folder ? (
                  <span key={folderId} className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm">
                    <span>{folder.icon}</span>
                    {folder.name}
                    <button onClick={() => removeFolder(folderId)} className="ml-1 hover:text-blue-600">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ) : null
              })}
              <button onClick={clearFilters} className="text-xs text-gray-500 hover:text-gray-700">
                Clear all
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Tags Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
              <div className="max-h-32 overflow-y-auto border border-gray-200 rounded-lg p-2">
                {allTags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => addTag(tag)}
                    disabled={filters.tags.includes(tag)}
                    className={`block w-full text-left px-2 py-1 text-sm rounded hover:bg-gray-100 ${
                      filters.tags.includes(tag) ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700'
                    }`}
                  >
                    <Tag className="w-3 h-3 inline mr-2" />
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Notebooks Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Notebooks</label>
              <div className="max-h-32 overflow-y-auto border border-gray-200 rounded-lg p-2">
                {folders.map(folder => (
                  <button
                    key={folder.id}
                    onClick={() => addFolder(folder.id)}
                    disabled={filters.folders.includes(folder.id)}
                    className={`block w-full text-left px-2 py-1 text-sm rounded hover:bg-gray-100 ${
                      filters.folders.includes(folder.id) ? 'bg-blue-50 text-blue-700' : 'text-gray-700'
                    }`}
                  >
                    <span className="mr-2">{folder.icon}</span>
                    {folder.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Date Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={filters.dateRange.start}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    dateRange: { ...prev.dateRange, start: e.target.value }
                  }))}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500"
                />
                <input
                  type="date"
                  value={filters.dateRange.end}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    dateRange: { ...prev.dateRange, end: e.target.value }
                  }))}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Content Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Content Type</label>
              <select
                value={filters.contentType}
                onChange={(e) => setFilters(prev => ({ ...prev, contentType: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All Content</option>
                <option value="text">Text Only</option>
                <option value="code">Code Snippets</option>
                <option value="links">With Links</option>
                <option value="long">Long Form (500+ chars)</option>
                <option value="short">Short Notes (&lt;100 chars)</option>
              </select>
            </div>
          </div>

          {/* Common Sources */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Common Sources</label>
            <div className="flex flex-wrap gap-2">
              {commonSources.map(source => (
                <button
                  key={source.domain}
                  onClick={() => setFilters(prev => ({ 
                    ...prev, 
                    query: prev.query + ` source:${source.domain}` 
                  }))}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200"
                >
                  <span>{source.icon}</span>
                  {source.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Pro Feature Notice */}
      {!isProUser && (
        <div className="mt-4 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Search className="w-4 h-4 text-indigo-600" />
            <span className="text-sm font-medium text-gray-900">Advanced Search is a Pro Feature</span>
          </div>
          <p className="text-sm text-gray-600 mb-3">
            Unlock powerful search with filters, tags, date ranges, and smart suggestions.
          </p>
          <button className="text-sm bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700">
            Upgrade to Pro
          </button>
        </div>
      )}
    </div>
  )
}