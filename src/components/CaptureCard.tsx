import React from 'react'
import { Capture } from '../types/database'
import { ExternalLink, Tag, Calendar, Trash2 } from 'lucide-react'

interface CaptureCardProps {
  capture: Capture
  onDelete: (id: string) => void
  onClick?: (capture: Capture) => void
}

export function CaptureCard({ capture, onDelete, onClick }: CaptureCardProps) {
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

  const sanitizeHtml = (html: string) => {
    // Check if content is actually HTML or just plain text
    if (!html.includes('<') || !html.includes('>')) {
      return html; // Return as plain text
    }
    
    // Simple HTML sanitization - remove script tags and dangerous attributes
    const tempDiv = document.createElement('div')
    tempDiv.innerHTML = html
    
    // Remove script and style tags
    const scripts = tempDiv.querySelectorAll('script, style')
    scripts.forEach(el => el.remove())
    
    // Remove dangerous attributes
    const walker = document.createTreeWalker(
      tempDiv,
      NodeFilter.SHOW_ELEMENT,
      null,
      false
    )
    
    const elements = []
    let node
    while (node = walker.nextNode()) {
      elements.push(node)
    }
    
    elements.forEach(element => {
      const attributes = Array.from(element.attributes)
      attributes.forEach(attr => {
        if (!['style', 'class'].includes(attr.name.toLowerCase())) {
          element.removeAttribute(attr.name)
        }
      })
    })
    
    const cleaned = tempDiv.innerHTML
    
    // If cleaned HTML is the same as plain text, return plain text
    const plainText = tempDiv.textContent || tempDiv.innerText || ''
    if (cleaned === plainText || !cleaned.match(/<(strong|b|em|i|u|h[1-6]|p|br|ul|ol|li|blockquote|code|pre)\b[^>]*>/i)) {
      return plainText
    }
    
    return cleaned
  }

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this capture?')) {
      onDelete(capture.id)
    }
  }

  return (
    <div 
      className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200 cursor-pointer"
      onClick={() => onClick && onClick(capture)}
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
          {capture.content.includes('<') && capture.content.includes('>') ? (
            <div 
              className="text-gray-700 leading-relaxed line-clamp-4 prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(capture.content) }}
            />
          ) : (
            <p className="text-gray-700 leading-relaxed line-clamp-4">
              {capture.content}
            </p>
          )}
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
  )
}