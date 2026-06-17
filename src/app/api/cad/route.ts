import { NextRequest, NextResponse } from 'next/server'
import {
  generateModelFromPrompt,
  regenerateModel,
  type GeneratedModelMetadata,
} from '@/services/cad/generate'
import { CadInterpreterError } from '@/services/cad/llmInterpreter'
import { buildPlanSchema } from '@/services/cad/buildPlan'
import { prisma } from '@/lib/prisma'
import { writeFileSync, mkdirSync } from 'fs'
import { join } from 'path'
import { Prisma } from '@prisma/client'

export async function POST(req: NextRequest) {
  try {
    let body
    try {
      body = await req.json()
    } catch {
      return NextResponse.json({ error: 'Invalid JSON in request body' }, { status: 400 })
    }
    const { prompt, userId } = body
    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ error: 'prompt required' }, { status: 400 })
    }

    const model = await generateModelFromPrompt(prompt)
    const dir = join(process.cwd(), 'public', 'designs')
    mkdirSync(dir, { recursive: true })
    const id = Math.random().toString(36).slice(2)
    const filename = `${id}.stl`
    const filePath = join(dir, filename)
    writeFileSync(filePath, model.buffer)
    const designData = {
      prompt,
      stlPath: `/designs/${filename}`,
      metadata: toJson(model.metadata) ?? Prisma.JsonNull,
      userId: userId ?? null,
      status: 'ready',
    } as Prisma.DesignUncheckedCreateInput
    const record = await prisma.design.create({ data: designData })
    return NextResponse.json({ id: record.id, url: record.stlPath, metadata: model.metadata })
  } catch (e) {
    if (e instanceof CadInterpreterError) {
      const status = e.code === 'missing_api_key' ? 503 : 502
      return NextResponse.json({ error: e.message, code: e.code }, { status })
    }
    console.error('CAD generation error:', e)
    const errorMessage = e instanceof Error ? e.message : 'internal error'
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    let body
    try {
      body = await req.json()
    } catch {
      return NextResponse.json({ error: 'Invalid JSON in request body' }, { status: 400 })
    }

    const { id, prompt, scale } = body ?? {}
    if (!id || typeof id !== 'string') {
      return NextResponse.json({ error: 'design id required' }, { status: 400 })
    }

    const design = await prisma.design.findUnique({ where: { id } })
    if (!design) {
      return NextResponse.json({ error: 'design not found' }, { status: 404 })
    }

    const existing = parseMetadata(design.metadata)
    let modelResult

    if (typeof prompt === 'string' && prompt.trim().length > 0) {
      modelResult = await generateModelFromPrompt(prompt)
    } else if (existing?.plan) {
      const numericScale = typeof scale === 'number' ? scale : Number(scale)
      modelResult = await regenerateModel(existing, {
        scale: Number.isFinite(numericScale) && numericScale > 0 ? numericScale : undefined,
      })
    } else {
      return NextResponse.json(
        { error: 'Provide a new prompt or open a design created with AI generation' },
        { status: 400 }
      )
    }

    const filePath = join(
      process.cwd(),
      'public',
      design.stlPath.startsWith('/') ? design.stlPath.slice(1) : design.stlPath
    )
    mkdirSync(join(process.cwd(), 'public', 'designs'), { recursive: true })
    writeFileSync(filePath, modelResult.buffer)

    const updated = await prisma.design.update({
      where: { id: design.id },
      data: {
        prompt: modelResult.metadata.prompt,
        metadata: toJson(modelResult.metadata) ?? Prisma.JsonNull,
      },
    })

    return NextResponse.json({ id: updated.id, url: updated.stlPath, metadata: modelResult.metadata })
  } catch (e) {
    if (e instanceof CadInterpreterError) {
      const status = e.code === 'missing_api_key' ? 503 : 502
      return NextResponse.json({ error: e.message, code: e.code }, { status })
    }
    console.error('CAD update error:', e)
    const errorMessage = e instanceof Error ? e.message : 'internal error'
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}

function parseMetadata(value: unknown): GeneratedModelMetadata | null {
  if (!value || typeof value !== 'object') {
    return null
  }
  const candidate = value as GeneratedModelMetadata
  if (typeof candidate.prompt !== 'string') {
    return null
  }

  const planResult = buildPlanSchema.safeParse((candidate as { plan?: unknown }).plan)
  if (planResult.success) {
    return {
      prompt: candidate.prompt,
      summary: planResult.data.summary,
      plan: planResult.data,
      scale: typeof candidate.scale === 'number' ? candidate.scale : undefined,
    }
  }

  return null
}

function toJson(metadata: GeneratedModelMetadata | null | undefined): Prisma.InputJsonValue | undefined {
  if (!metadata) {
    return undefined
  }
  return metadata as unknown as Prisma.JsonObject
}
