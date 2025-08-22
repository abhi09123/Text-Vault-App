import { supabase } from './supabase'
import { Capture } from '../types/database'

export interface SearchFilters {
  query: string
  tags: string[]
  folders: string[]
  dateRange: { start: string; end: string }
  sources: string[]
  contentType: string
}

export interface SearchResult {
  captures: Capture[]
  totalCount: number
  suggestions: string[]
  facets: {
    tags: { name: string; count: number }[]
    sources: { domain: string; count: number }[]
    folders: { id: string; name: string; count: number }[]
  }
}

export class SearchService {
  static async search(
    userId: string, 
    filters: SearchFilters, 
    page = 0, 
    pageSize = 20
  ): Promise<SearchResult> {
    let query = supabase
      .from('captures')
      .select('*', { count: 'exact' })
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(page * pageSize, (page + 1) * pageSize - 1)

    // Text search with ranking
    if (filters.query.trim()) {
      const searchTerms = this.parseSearchQuery(filters.query)
      
      if (searchTerms.text) {
        // Full-text search on title and content
        query = query.or(`title.ilike.%${searchTerms.text}%,content.ilike.%${searchTerms.text}%`)
      }
      
      if (searchTerms.sources.length > 0) {
        const sourceConditions = searchTerms.sources.map(source => 
          `source_url.ilike.%${source}%`
        ).join(',')
        query = query.or(sourceConditions)
      }
    }

    // Tag filters
    if (filters.tags.length > 0) {
      query = query.overlaps('tags', filters.tags)
    }

    // Folder filters
    if (filters.folders.length > 0) {
      query = query.in('folder_id', filters.folders)
    }

    // Date range filters
    if (filters.dateRange.start) {
      query = query.gte('created_at', filters.dateRange.start)
    }
    if (filters.dateRange.end) {
      const endDate = new Date(filters.dateRange.end)
      endDate.setDate(endDate.getDate() + 1)
      query = query.lt('created_at', endDate.toISOString())
    }

    // Content type filters
    query = this.applyContentTypeFilter(query, filters.contentType)

    const { data, error, count } = await query

    if (error) throw error

    // Get search suggestions and facets
    const suggestions = await this.getSearchSuggestions(userId, filters.query)
    const facets = await this.getSearchFacets(userId, filters)

    return {
      captures: data || [],
      totalCount: count || 0,
      suggestions,
      facets
    }
  }

  private static parseSearchQuery(query: string) {
    const sources: string[] = []
    let text = query

    // Extract source: operators
    const sourceMatches = query.match(/source:(\S+)/g)
    if (sourceMatches) {
      sourceMatches.forEach(match => {
        const domain = match.replace('source:', '')
        sources.push(domain)
        text = text.replace(match, '').trim()
      })
    }

    return { text, sources }
  }

  private static applyContentTypeFilter(query: any, contentType: string) {
    switch (contentType) {
      case 'code':
        return query.or('content.ilike.%function%,content.ilike.%class%,content.ilike.%import%,source_url.ilike.%github.com%')
      case 'links':
        return query.or('content.ilike.%http%,source_url.not.is.null')
      case 'long':
        return query.gte('content', 'length', 500)
      case 'short':
        return query.lt('content', 'length', 100)
      default:
        return query
    }
  }

  private static async getSearchSuggestions(userId: string, query: string): Promise<string[]> {
    if (!query.trim()) return []

    try {
      // Get popular tags that match the query
      const { data: tagData } = await supabase
        .from('captures')
        .select('tags')
        .eq('user_id', userId)
        .not('tags', 'is', null)

      const allTags = tagData?.flatMap(c => c.tags || []) || []
      const matchingTags = [...new Set(allTags)]
        .filter(tag => tag.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 5)

      // Get recent similar searches from localStorage
      const recentSearches = JSON.parse(localStorage.getItem('recentSearches') || '[]')
      const similarSearches = recentSearches
        .filter((search: string) => 
          search.toLowerCase().includes(query.toLowerCase()) && search !== query
        )
        .slice(0, 3)

      return [...matchingTags, ...similarSearches]
    } catch (error) {
      console.error('Error getting search suggestions:', error)
      return []
    }
  }

  private static async getSearchFacets(userId: string, filters: SearchFilters) {
    try {
      // Get tag facets
      const { data: captures } = await supabase
        .from('captures')
        .select('tags, source_url, folder_id')
        .eq('user_id', userId)

      const tagCounts: Record<string, number> = {}
      const sourceCounts: Record<string, number> = {}
      const folderCounts: Record<string, number> = {}

      captures?.forEach(capture => {
        // Count tags
        capture.tags?.forEach(tag => {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1
        })

        // Count sources
        if (capture.source_url) {
          try {
            const domain = new URL(capture.source_url).hostname.replace('www.', '')
            sourceCounts[domain] = (sourceCounts[domain] || 0) + 1
          } catch (e) {
            // Invalid URL, skip
          }
        }

        // Count folders
        if (capture.folder_id) {
          folderCounts[capture.folder_id] = (folderCounts[capture.folder_id] || 0) + 1
        }
      })

      // Get folder names
      const { data: folders } = await supabase
        .from('folders')
        .select('id, name')
        .eq('user_id', userId)

      return {
        tags: Object.entries(tagCounts)
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 10),
        sources: Object.entries(sourceCounts)
          .map(([domain, count]) => ({ domain, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 10),
        folders: Object.entries(folderCounts)
          .map(([id, count]) => ({
            id,
            name: folders?.find(f => f.id === id)?.name || 'Unknown',
            count
          }))
          .sort((a, b) => b.count - a.count)
      }
    } catch (error) {
      console.error('Error getting search facets:', error)
      return { tags: [], sources: [], folders: [] }
    }
  }

  static async saveSearch(query: string) {
    const recentSearches = JSON.parse(localStorage.getItem('recentSearches') || '[]')
    const updated = [query, ...recentSearches.filter(s => s !== query)].slice(0, 10)
    localStorage.setItem('recentSearches', JSON.stringify(updated))
  }
}