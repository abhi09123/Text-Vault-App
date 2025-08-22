import { supabase } from './supabase'
import { NotebookSuggestion } from '../types/database'

export interface NotebookSuggestionResult {
  suggestions: NotebookSuggestion[]
  autoTags: string[]
  confidence: number
}

export async function suggestNotebook(
  content: string, 
  sourceUrl?: string
): Promise<NotebookSuggestionResult> {
  try {
    // Call the database function for suggestions
    const { data, error } = await supabase
      .rpc('suggest_notebook', {
        content_text: content,
        source_url: sourceUrl
      })

    if (error) {
      console.warn('Database suggestion failed:', error)
      return fallbackSuggestion(content, sourceUrl)
    }

    const suggestions = data || []
    const autoTags = generateAutoTags(content, sourceUrl)
    const confidence = suggestions.length > 0 ? suggestions[0].confidence : 0

    return {
      suggestions,
      autoTags,
      confidence
    }
  } catch (error) {
    console.warn('Notebook suggestion error:', error)
    return fallbackSuggestion(content, sourceUrl)
  }
}

function fallbackSuggestion(content: string, sourceUrl?: string): NotebookSuggestionResult {
  const autoTags = generateAutoTags(content, sourceUrl)
  const suggestions: NotebookSuggestion[] = []
  
  // Simple rule-based suggestions
  const contentLower = content.toLowerCase()
  
  if (contentLower.includes('meeting') || contentLower.includes('agenda')) {
    suggestions.push({
      notebook_id: 'meeting-notes',
      notebook_name: 'Meeting Notes',
      confidence: 0.8
    })
  }
  
  if (contentLower.includes('function') || contentLower.includes('class') || contentLower.includes('import')) {
    suggestions.push({
      notebook_id: 'code-snippets',
      notebook_name: 'Code Snippets',
      confidence: 0.8
    })
  }
  
  if (contentLower.includes('recipe') || contentLower.includes('ingredients')) {
    suggestions.push({
      notebook_id: 'recipes',
      notebook_name: 'Recipes',
      confidence: 0.8
    })
  }

  return {
    suggestions,
    autoTags,
    confidence: suggestions.length > 0 ? suggestions[0].confidence : 0.3
  }
}

function generateAutoTags(content: string, sourceUrl?: string): string[] {
  const tags: string[] = []
  const contentLower = content.toLowerCase()
  
  // Content-based tags
  if (contentLower.includes('meeting') || contentLower.includes('agenda')) {
    tags.push('meeting', 'work')
  }
  
  if (contentLower.includes('function') || contentLower.includes('class') || contentLower.includes('import')) {
    tags.push('code', 'programming')
  }
  
  if (contentLower.includes('recipe') || contentLower.includes('ingredients')) {
    tags.push('recipe', 'cooking')
  }
  
  if (contentLower.includes('research') || contentLower.includes('study')) {
    tags.push('research', 'reference')
  }
  
  // URL-based tags
  if (sourceUrl) {
    try {
      const url = new URL(sourceUrl)
      const domain = url.hostname.toLowerCase().replace('www.', '')
      
      const domainTags: Record<string, string[]> = {
        'github.com': ['github', 'code', 'development'],
        'stackoverflow.com': ['stackoverflow', 'programming', 'q&a'],
        'medium.com': ['medium', 'article', 'blog'],
        'dev.to': ['dev', 'programming', 'tutorial'],
        'twitter.com': ['twitter', 'social'],
        'x.com': ['twitter', 'social'],
        'linkedin.com': ['linkedin', 'professional'],
        'youtube.com': ['youtube', 'video'],
        'chatgpt.com': ['chatgpt', 'ai', 'conversation'],
        'claude.ai': ['claude', 'ai', 'conversation'],
        'news.ycombinator.com': ['hackernews', 'tech', 'news'],
        'reddit.com': ['reddit', 'discussion'],
        'wikipedia.org': ['wikipedia', 'reference', 'knowledge']
      }
      
      if (domainTags[domain]) {
        tags.push(...domainTags[domain])
      } else {
        // Add generic domain tag
        const domainName = domain.split('.')[0]
        if (domainName && domainName.length > 2) {
          tags.push(domainName)
        }
      }
    } catch (error) {
      // Invalid URL, skip URL-based tagging
    }
  }
  
  // Content type detection
  if (content.length > 1000) {
    tags.push('long-form', 'article')
  } else if (content.length < 100) {
    tags.push('snippet', 'note')
  }
  
  // Code detection
  if (content.includes('```') || content.includes('function') || content.includes('class ')) {
    tags.push('code')
  }
  
  // URL detection
  if (content.includes('http://') || content.includes('https://')) {
    tags.push('links', 'reference')
  }
  
  // Remove duplicates and return
  return [...new Set(tags)]
}

export async function getNotebookTemplates() {
  try {
    const { data, error } = await supabase
      .from('notebook_templates')
      .select('*')
      .eq('is_system', true)
      .order('name')

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Error fetching notebook templates:', error)
    return []
  }
}

export function applyTemplate(template: string, data: Record<string, any>): string {
  let result = template
  
  // Replace template variables
  Object.entries(data).forEach(([key, value]) => {
    const placeholder = `{${key}}`
    result = result.replace(new RegExp(placeholder, 'g'), String(value || ''))
  })
  
  // Replace common variables
  result = result.replace(/{date}/g, new Date().toLocaleDateString())
  result = result.replace(/{time}/g, new Date().toLocaleTimeString())
  result = result.replace(/{datetime}/g, new Date().toLocaleString())
  
  return result
}