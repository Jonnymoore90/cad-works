'use client'

import dynamic from 'next/dynamic'

export const ModelPreview = dynamic(
  () => import('@/components/STLViewer').then((mod) => mod.STLViewer),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[320px] w-full items-center justify-center rounded-xl border border-white/20 bg-[#0b1220] text-sm text-white/70 sm:h-[360px]">
        Loading 3D preview…
      </div>
    ),
  }
)
