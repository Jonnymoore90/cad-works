'use client'
import Link from 'next/link'
import { Brand } from './Brand'

export function Header() {
  return (
    <header className="bg-white/95 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center">
            <Brand />
          </Link>
          
          <nav className="hidden md:flex space-x-8">
            <Link href="/" className="text-gray-700 hover:text-gray-900 font-medium transition-colors">
              Home
            </Link>
            <Link href="/designs" className="text-gray-700 hover:text-gray-900 font-medium transition-colors">
              My Designs
            </Link>
            <Link href="/settings" className="text-gray-700 hover:text-gray-900 font-medium transition-colors">
              Settings
            </Link>
          </nav>

          <div className="flex items-center space-x-4">
            <Link 
              href="/signin" 
              className="text-gray-700 hover:text-gray-900 font-medium transition-colors"
            >
              Sign In
            </Link>
            <Link 
              href="/signup" 
              className="bg-gray-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-800 transition-colors"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}

