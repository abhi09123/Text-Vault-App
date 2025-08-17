import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Capture } from '../types/database'
import { FileText } from 'lucide-react'
import { renderMarkdown } from '../lib/markdown'

export function PublicCapturePage() {
  const { publicId } = useParams<{ publicId: string }>()
  const [capture, setCapture] = useState<Capture | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchCapture = async () => {
      if (!publicId) {
        setError('No public ID provided.')
        setLoading(false)
        return
      }

      try {
        const { data, error } = await supabase
          .from('captures')
          .select('*')
          .eq('public_id', publicId)
          .eq('is_public', true)
          .single()

        if (error) throw error
        setCapture(data)
      } catch (err) {
        setError('Capture not found or not public.')
      } finally {
        setLoading(false)
      }
    }

    fetchCapture()
  }, [publicId])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading capture...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-semibold text-gray-900">Text Vault</h1>
          </div>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {capture && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{capture.title}</h2>
            <div className="text-gray-800 leading-relaxed prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: renderMarkdown(capture.content) }} />
            <div className="mt-4 text-sm text-gray-600">
              <p><strong>Tags:</strong> {capture.tags?.join(', ') || 'None'}</p>
              <p><strong>Source:</strong> {capture.source_url || 'Unknown'}</p>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}