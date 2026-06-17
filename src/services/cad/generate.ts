import { serialize as serializeSTL } from '@jscad/stl-serializer'
import {
  applyPlanScale,
  executeBuildPlan,
  type BuildPlan,
} from '@/services/cad/buildPlan'
import { interpretPromptToBuildPlan } from '@/services/cad/llmInterpreter'

type SerializedPart = string | ArrayBuffer | Uint8Array

export type GeneratedModelMetadata = {
  prompt: string
  summary: string
  plan: BuildPlan
  /** @deprecated Legacy field for older records */
  shape?: string
  /** Overall scale factor last applied via parameter UI */
  scale?: number
}

export type GeneratedModel = {
  buffer: Buffer
  metadata: GeneratedModelMetadata
}

function toBuffer(parts: SerializedPart[]): Buffer {
  const buffers = parts.map((part) => {
    if (Buffer.isBuffer(part)) return part
    if (part instanceof Uint8Array) return Buffer.from(part)
    if (typeof part === 'string') return Buffer.from(part)
    return Buffer.from(new Uint8Array(part))
  })
  return Buffer.concat(buffers)
}

export function generateModelFromBuildPlan(prompt: string, plan: BuildPlan, scale = 1): GeneratedModel {
  const scaledPlan = scale === 1 ? plan : applyPlanScale(plan, scale)
  const geometry = executeBuildPlan(scaledPlan)
  const parts = serializeSTL({ binary: true }, geometry) as SerializedPart[]
  const buffer = toBuffer(parts)

  return {
    buffer,
    metadata: {
      prompt,
      summary: scaledPlan.summary,
      plan: scaledPlan,
      scale: scale === 1 ? undefined : scale,
    },
  }
}

export async function generateModelFromPrompt(prompt: string): Promise<GeneratedModel> {
  const plan = await interpretPromptToBuildPlan(prompt)
  return generateModelFromBuildPlan(prompt, plan)
}

export async function regenerateModel(
  metadata: GeneratedModelMetadata,
  options?: { prompt?: string; scale?: number }
): Promise<GeneratedModel> {
  const prompt = options?.prompt ?? metadata.prompt
  const plan = options?.prompt
    ? await interpretPromptToBuildPlan(options.prompt)
    : metadata.plan

  if (!plan) {
    throw new Error('No build plan stored for this design')
  }

  return generateModelFromBuildPlan(prompt, plan, options?.scale ?? metadata.scale ?? 1)
}

/** @deprecated Use metadata.summary */
export function getDisplayLabel(metadata: GeneratedModelMetadata): string {
  return metadata.summary ?? metadata.shape ?? 'model'
}
