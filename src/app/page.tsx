'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { ModelPreview } from '@/components/ModelPreview'

type ModelMetadata = {
  prompt: string
  summary: string
  scale?: number
}

export default function Home() {
  const { data: session } = useSession()
  const [prompt, setPrompt] = useState('a standard dinner fork with four tines')
  const [loading, setLoading] = useState(false)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [designId, setDesignId] = useState<string | null>(null)
  const [metadata, setMetadata] = useState<ModelMetadata | null>(null)
  const [scale, setScale] = useState(1)
  const [refinePrompt, setRefinePrompt] = useState('')
  const [updating, setUpdating] = useState(false)
  const [previewVersion, setPreviewVersion] = useState(0)

  const spotlightItems = [
    {
      title: 'Ergonomic Bottle Opener',
      description: 'Reinforced PLA+ with textured grip, optimized for minimal supports.',
      metric: 'Ships in 3 days',
      icon: '🍾',
    },
    {
      title: 'Camera Gimbal Mount',
      description: 'Precision tolerances ±0.2 mm, includes stainless hardware insert callouts.',
      metric: 'Medium tier • $49',
      icon: '🎥',
    },
    {
      title: 'Stackable Storage Bin',
      description: 'Modular lattice walls for strength-to-weight, printed in batches.',
      metric: 'Large tier • $69',
      icon: '📦',
    },
  ]

  const delayClasses = ['motion-delay-100', 'motion-delay-200', 'motion-delay-300']

  async function onGenerate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setDownloadUrl(null)
    setError(null)
    setDesignId(null)
    setMetadata(null)
    setScale(1)
    setRefinePrompt('')
    try {
      const res = await fetch('/api/cad', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, userId: session?.user?.id }),
      })
      
      // Check if response is JSON
      const contentType = res.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        const text = await res.text()
        throw new Error(`Server returned non-JSON response: ${text.substring(0, 100)}`)
      }
      
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate STL')
      }
      if (data?.url) {
        setDownloadUrl(data.url)
        setPreviewVersion((v) => v + 1)
      } else {
        throw new Error('No URL returned from server')
      }
      if (data?.id) {
        setDesignId(data.id)
      }
      if (data?.metadata) {
        setMetadata(data.metadata)
        setScale(data.metadata.scale ?? 1)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while generating')
    } finally {
      setLoading(false)
    }
  }

  async function onUpdateModel(e: React.FormEvent) {
    e.preventDefault()
    if (!designId) return
    setUpdating(true)
    setError(null)
    try {
      const res = await fetch('/api/cad', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: designId,
          scale,
          ...(refinePrompt.trim() && metadata
            ? { prompt: `${metadata.prompt}. ${refinePrompt.trim()}` }
            : {}),
        }),
      })

      const contentType = res.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        const text = await res.text()
        throw new Error(`Server returned non-JSON response: ${text.substring(0, 100)}`)
      }

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update model')
      }
      if (data?.url) {
        setDownloadUrl(data.url)
        setPreviewVersion((v) => v + 1)
      }
      if (data?.metadata) {
        setMetadata(data.metadata)
        setScale(data.metadata.scale ?? 1)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while updating the model')
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="hero-surface text-white">
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
            <div className="relative z-10 grid gap-16 lg:grid-cols-[1.05fr_minmax(0,0.95fr)] items-start">
              <div>
                <div className="motion-fade-up inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium tracking-wide text-white/80 mx-auto lg:mx-0">
                  <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400" aria-hidden />
                  Made-to-order 3D prints • Free US shipping
                </div>

                <h1 className="motion-fade-up motion-delay-100 mt-6 max-w-3xl text-center text-4xl font-extrabold leading-tight sm:text-5xl lg:text-left lg:text-6xl">
                  From idea to shipped part—crafted by our printers, not a marketplace.
                </h1>
                <p className="motion-fade-up motion-delay-200 mt-6 max-w-xl text-center text-lg leading-relaxed text-white/75 sm:text-xl lg:text-left">
                  Describe the part you need, approve the preview, and we print it in-house on industrial FDM machines. Every order ships out with complimentary tracking—no surprise fees.
                </p>

                <div className="motion-fade-scale motion-delay-300 mt-10 max-w-2xl rounded-2xl border border-white/15 bg-white/10 p-6 shadow-2xl shadow-purple-900/20 backdrop-blur-xl mx-auto sm:mx-0 sm:p-8">
                  <form onSubmit={onGenerate} className="space-y-4">
                    <label className="block text-left text-sm font-semibold text-white/80" htmlFor="prompt-input">
                      What can we print for you?
                    </label>
                    <input
                      id="prompt-input"
                      className="w-full rounded-xl border border-white/30 bg-white/95 px-5 py-4 text-base text-gray-900 shadow-lg shadow-purple-900/10 focus:border-blue-500 focus:outline-none"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder={'e.g. Custom camera mount with 1/4" screw'}
                    />
                    <button
                      disabled={loading}
                      className="w-full rounded-xl bg-emerald-400 px-6 py-4 text-lg font-semibold text-emerald-950 shadow-lg shadow-emerald-900/30 transition-all duration-200 hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {loading ? 'Generating preview…' : 'Generate STL preview'}
                    </button>
                  </form>

                  {error && (
                    <div className="mt-6 rounded-xl border border-red-300/50 bg-red-500/15 p-4 text-sm">
                      <p className="font-medium text-red-100">We hit a snag</p>
                      <p className="text-red-200/90">{error}</p>
                    </div>
                  )}

                  {downloadUrl && (
                    <div className="mt-6 rounded-xl border border-emerald-300/50 bg-emerald-500/15 p-4 text-sm">
                      <p className="font-medium text-emerald-100">✅ Your STL is ready!</p>
                      <div className="mt-4">
                        <ModelPreview
                          key={previewVersion}
                          stlUrl={`${downloadUrl}?v=${previewVersion}`}
                        />
                      </div>
                      <a
                        href={downloadUrl}
                        download
                        className="mt-3 inline-flex items-center justify-center rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-300"
                      >
                        Download STL file
                      </a>
                      {metadata && (
                        <div className="mt-4 space-y-4">
                          <p className="text-emerald-50 text-sm">
                            AI interpreted as:{' '}
                            <span className="font-semibold text-emerald-100">{metadata.summary}</span>
                          </p>
                          <form onSubmit={onUpdateModel} className="space-y-3">
                            <label className="flex flex-col text-xs font-medium text-emerald-50/90">
                              <span className="mb-1 uppercase tracking-wide">Overall scale</span>
                              <input
                                type="range"
                                min={0.5}
                                max={2}
                                step={0.05}
                                value={scale}
                                onChange={(e) => setScale(parseFloat(e.target.value))}
                                className="w-full"
                              />
                              <span className="mt-1 text-emerald-100">{scale.toFixed(2)}×</span>
                            </label>
                            <label className="flex flex-col text-xs font-medium text-emerald-50/90">
                              <span className="mb-1 uppercase tracking-wide">Refine with AI (optional)</span>
                              <input
                                className="rounded-lg border border-emerald-200/40 bg-emerald-900/20 px-3 py-2 text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-300/60"
                                value={refinePrompt}
                                onChange={(e) => setRefinePrompt(e.target.value)}
                                placeholder="e.g. longer handle, sharper tines"
                              />
                            </label>
                            <button
                              type="submit"
                              disabled={updating}
                              className="inline-flex items-center rounded-lg bg-emerald-300 px-4 py-2 font-semibold text-emerald-950 transition-colors hover:bg-emerald-200 disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                              {updating ? 'Updating…' : 'Apply changes'}
                            </button>
                          </form>
                        </div>
                      )}
                    </div>
                  )}

                  <p className="mt-6 text-xs text-white/60">
                    Average lead time: 48 hours. Prints ship free via USPS Ground Advantage with tracking and protective packaging.
                  </p>
                </div>
              </div>

              <aside className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 max-w-xl mx-auto lg:mx-0 w-full">
                {spotlightItems.map((item, index) => (
                  <div
                    key={item.title}
                    className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-white/10 p-6 backdrop-blur-xl transition-transform duration-300 hover:-translate-y-1 hover:border-white/20 motion-fade-up ${delayClasses[index] ?? ''}`}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-white/0 to-white/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    <div className="relative flex h-full flex-col gap-4">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-lg font-semibold">
                          {item.icon}
                        </span>
                        <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/70">
                          {item.metric}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold leading-tight text-white">
                        {item.title}
                      </h3>
                      <p className="text-sm text-white/70">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </aside>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="motion-fade-up text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Why Choose CAD Works?
              </h2>
              <p className="motion-fade-up motion-delay-100 text-xl text-gray-600 max-w-2xl mx-auto">
                The fastest way to go from idea to 3D-printable model
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="motion-fade-up motion-delay-100 text-center">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">⚡</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Instant Generation</h3>
                <p className="text-gray-600">Get your STL files in seconds, not hours</p>
              </div>
              
              <div className="motion-fade-up motion-delay-200 text-center">
                <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🎯</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Simple Descriptions</h3>
                <p className="text-gray-600">Just describe what you need in plain English</p>
              </div>
              
              <div className="motion-fade-up motion-delay-300 text-center">
                <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🖨️</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Print Ready</h3>
                <p className="text-gray-600">Optimized STL files ready for any 3D printer</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gray-50">
          <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
            <h2 className="motion-fade-up text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Ready to start creating?
            </h2>
            <p className="motion-fade-up motion-delay-100 text-xl text-gray-600 mb-8">
              Join thousands of makers who are bringing their ideas to life
            </p>
            <div className="motion-fade-up motion-delay-200 flex flex-wrap justify-center gap-4">
              <Link 
                href="/signup" 
                className="inline-block bg-gray-900 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-gray-800 transition-colors"
              >
                Get Started Free
              </Link>
              <Link 
                href="/signin" 
                className="inline-block border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-xl font-semibold text-lg hover:border-gray-400 transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  )
}
