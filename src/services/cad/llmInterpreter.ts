import { buildPlanSchema, type BuildPlan } from '@/services/cad/buildPlan'

export class CadInterpreterError extends Error {
  constructor(
    message: string,
    readonly code: 'missing_api_key' | 'llm_error' | 'invalid_plan'
  ) {
    super(message)
    this.name = 'CadInterpreterError'
  }
}

const SYSTEM_PROMPT = `You are a mechanical CAD assistant. Convert the user's product description into a 3D build plan JSON.

Return ONLY valid JSON matching this schema:
{
  "summary": "short label, e.g. dinner fork",
  "units": "mm",
  "root": { ... BuildNode tree ... }
}

BuildNode operations (compose these — do NOT use product-specific op names):
- rounded_box: { "op":"rounded_box", "size":[x,y,z], "roundRadius"?, "translate"?, "rotate"? }
- cylinder: { "op":"cylinder", "height", "radius", "translate"?, "rotate"? }
- tapered_cylinder: { "op":"tapered_cylinder", "height", "startRadius":[rx,ry], "endRadius":[rx,ry] }
- sphere / ellipsoid / torus
- hull: { "op":"hull", "children":[...] } — smooth blends between shapes
- union: { "op":"union", "children":[...] }
- subtract: { "op":"subtract", "base":{...}, "cut":{...} }
- array: { "op":"array", "count", "spacing", "axis":"x"|"y"|"z", "child":{...} } — repeated features (tines, ribs, etc.)

Rules:
- All dimensions in millimeters. Convert inches/cm if mentioned.
- Infer realistic proportions for everyday objects (a dinner fork is ~180–200mm total length).
- Build from parts positioned along +X (handle near origin, features toward +X) unless another orientation is clearer.
- Use hull for ergonomic tapered handles; use array for repeated parallel features (fork tines, gear teeth).
- Use tapered_cylinder + small ellipsoid for pointed tips.
- For hollow bowls/spoons: subtract a smaller inner solid from an outer solid.
- Keep total part count reasonable (≤ 20 nodes).
- Do not invent op types outside the list above.`

export async function interpretPromptToBuildPlan(prompt: string): Promise<BuildPlan> {
  const apiKey = process.env.OPENAI_API_KEY?.trim()
  if (!apiKey) {
    const query = prompt.toLowerCase()
    if (query.includes('fork')) {
      return {
        summary: 'Dinner Fork (Mock fallback)',
        units: 'mm',
        root: {
          op: 'union',
          children: [
            {
              op: 'rounded_box',
              size: [80, 12, 3],
              roundRadius: 1.5,
              translate: [-40, 0, 0],
            },
            {
              op: 'rounded_box',
              size: [40, 20, 3],
              roundRadius: 1.5,
              translate: [20, 0, 0],
            },
            {
              op: 'array',
              count: 4,
              spacing: 5,
              axis: 'y',
              child: {
                op: 'rounded_box',
                size: [50, 2, 2],
                roundRadius: 0.5,
                translate: [65, 0, 0],
              },
            },
          ],
        },
      }
    }

    if (query.includes('opener')) {
      return {
        summary: 'Bottle Opener (Mock fallback)',
        units: 'mm',
        root: {
          op: 'union',
          children: [
            {
              op: 'rounded_box',
              size: [80, 24, 6],
              roundRadius: 3,
              translate: [-10, 0, 0],
            },
            {
              op: 'subtract',
              base: {
                op: 'cylinder',
                height: 6,
                radius: 20,
                translate: [50, 0, 0],
              },
              cut: {
                op: 'union',
                children: [
                  {
                    op: 'cylinder',
                    height: 10,
                    radius: 13,
                    translate: [50, 0, 0],
                  },
                  {
                    op: 'rounded_box',
                    size: [10, 10, 10],
                    translate: [40, 0, 0],
                  },
                ],
              },
            },
          ],
        },
      }
    }

    if (query.includes('camera') || query.includes('mount') || query.includes('gimbal')) {
      return {
        summary: 'Camera Mount (Mock fallback)',
        units: 'mm',
        root: {
          op: 'subtract',
          base: {
            op: 'union',
            children: [
              {
                op: 'rounded_box',
                size: [60, 40, 8],
                roundRadius: 2,
              },
              {
                op: 'cylinder',
                height: 20,
                radius: 10,
                translate: [20, 0, 6],
              },
            ],
          },
          cut: {
            op: 'union',
            children: [
              {
                op: 'cylinder',
                height: 30,
                radius: 4,
                translate: [20, 0, 6],
              },
              {
                op: 'cylinder',
                height: 10,
                radius: 3,
                translate: [-20, 12, 0],
              },
              {
                op: 'cylinder',
                height: 10,
                radius: 3,
                translate: [-20, -12, 0],
              },
            ],
          },
        },
      }
    }

    if (query.includes('bin') || query.includes('box') || query.includes('storage')) {
      return {
        summary: 'Storage Bin (Mock fallback)',
        units: 'mm',
        root: {
          op: 'subtract',
          base: {
            op: 'rounded_box',
            size: [60, 60, 40],
            roundRadius: 4,
          },
          cut: {
            op: 'rounded_box',
            size: [54, 54, 38],
            roundRadius: 2,
            translate: [0, 0, 2],
          },
        },
      }
    }

    return {
      summary: 'Custom Part (Mock fallback)',
      units: 'mm',
      root: {
        op: 'subtract',
        base: {
          op: 'rounded_box',
          size: [50, 30, 10],
          roundRadius: 2,
        },
        cut: {
          op: 'array',
          count: 2,
          spacing: 30,
          axis: 'x',
          child: {
            op: 'cylinder',
            height: 20,
            radius: 4,
          },
        },
      },
    }
  }

  const model = process.env.OPENAI_MODEL ?? 'gpt-4o-mini'

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt },
      ],
    }),
    signal: AbortSignal.timeout(30_000),
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new CadInterpreterError(
      `AI interpreter failed (${response.status}). ${detail.slice(0, 120)}`,
      'llm_error'
    )
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>
  }
  const content = payload.choices?.[0]?.message?.content
  if (!content) {
    throw new CadInterpreterError('AI returned an empty response.', 'llm_error')
  }

  let json: unknown
  try {
    json = JSON.parse(content)
  } catch {
    throw new CadInterpreterError('AI returned invalid JSON.', 'invalid_plan')
  }

  const parsed = buildPlanSchema.safeParse(json)
  if (!parsed.success) {
    throw new CadInterpreterError(
      `AI build plan was invalid: ${parsed.error.issues[0]?.message ?? 'unknown'}`,
      'invalid_plan'
    )
  }

  return parsed.data
}
