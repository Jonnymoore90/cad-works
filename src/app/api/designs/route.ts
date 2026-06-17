import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    return NextResponse.json({ designs: [] })
  }

  const designs = await prisma.design.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      prompt: true,
      stlPath: true,
      status: true,
      createdAt: true,
    },
  })

  return NextResponse.json({
    designs: designs.map((design) => ({
      ...design,
      createdAt: design.createdAt.toISOString(),
    })),
  })
}
