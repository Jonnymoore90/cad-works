import Link from 'next/link'

import { Brand } from './Brand'

export function Footer() {
  return (
    <footer className="bg-gray-950 text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <Brand invert showTagline />
            <p className="mt-5 text-sm text-white/70 max-w-md">
              We design, print, finish, and ship your bespoke parts from our Phoenix studio. Free tracked shipping on every order.
            </p>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-white/80 uppercase tracking-wider mb-4">
              Product
            </h3>
            <ul className="space-y-2">
              <li><Link href="/" className="text-white/70 hover:text-white transition-colors">Home</Link></li>
              <li><Link href="/designs" className="text-white/70 hover:text-white transition-colors">My Designs</Link></li>
              <li><Link href="/settings" className="text-white/70 hover:text-white transition-colors">Settings</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-white/80 uppercase tracking-wider mb-4">
              Support
            </h3>
            <ul className="space-y-2">
              <li><a href="#" className="text-white/70 hover:text-white transition-colors">Help Center</a></li>
              <li><a href="#" className="text-white/70 hover:text-white transition-colors">Contact</a></li>
              <li><a href="#" className="text-white/70 hover:text-white transition-colors">Privacy</a></li>
            </ul>
          </div>
        </div>
        
        <div className="mt-8 pt-8 border-t border-white/10">
          <p className="text-center text-white/50 text-sm">
            © {new Date().getFullYear()} CAD Works. Built, printed, and shipped in the USA.
          </p>
        </div>
      </div>
    </footer>
  )
}

