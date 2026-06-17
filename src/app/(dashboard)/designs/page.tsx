'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { ModelPreview } from '@/components/ModelPreview'

interface Design {
  id: string
  prompt: string
  stlPath: string
  status: string
  createdAt: string
}

export default function DesignsPage() {
  const [designs, setDesigns] = useState<Design[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    fetchDesigns()
  }, [])

  async function fetchDesigns() {
    try {
      const res = await fetch('/api/designs')
      const data = await res.json()
      setDesigns(data.designs || [])
    } catch (err) {
      console.error('Failed to fetch designs:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
          <div className="space-y-2 text-center sm:text-left">
            <h1 className="text-3xl font-bold text-gray-900">My Designs</h1>
            <p className="text-gray-600">
              Manage your 3D models, track print status, and download STL files anytime.
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : designs.length === 0 ? (
            <div className="text-center py-12">
              <div className="bg-white rounded-2xl shadow-lg p-10 space-y-4">
                <h3 className="text-lg font-medium text-gray-900 mb-2">No designs yet</h3>
                <p className="text-gray-600 mb-6">Create your first 3D model to get started</p>
                <Link 
                  href="/" 
                  className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Create Design
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {designs.map((design) => (
                <div key={design.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {design.status}
                      </span>
                      <span className="text-sm text-gray-500">
                        {new Date(design.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {design.prompt}
                    </h3>

                    {expandedId === design.id && (
                      <div className="mb-4">
                        <ModelPreview stlUrl={design.stlPath} />
                      </div>
                    )}
                    
                    <div className="flex space-x-3">
                      <a
                        href={design.stlPath}
                        download
                        className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors text-center"
                      >
                        Download STL
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId((current) => (current === design.id ? null : design.id))
                        }
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
                      >
                        {expandedId === design.id ? 'Hide' : 'View 3D'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  )
}

