import { cube, cylinder, ellipsoid, roundedCuboid, sphere, torus } from '@jscad/modeling/src/primitives'
import cylinderElliptic from '@jscad/modeling/src/primitives/cylinderElliptic'
import { translate, rotateX, rotateY, rotateZ } from '@jscad/modeling/src/operations/transforms'
import { union, subtract } from '@jscad/modeling/src/operations/booleans'
import { hull } from '@jscad/modeling/src/operations/hulls'
import { z } from 'zod'

type Geom3 = ReturnType<typeof cube>

const vec3 = z.tuple([z.number(), z.number(), z.number()])

const transformFields = {
  translate: vec3.optional(),
  rotate: vec3.optional(),
}

const baseNode = z.object(transformFields)

const buildNodeSchema: z.ZodType<BuildNode> = z.lazy(() =>
  z.discriminatedUnion('op', [
    baseNode.extend({
      op: z.literal('rounded_box'),
      size: vec3,
      roundRadius: z.number().positive().optional(),
    }),
    baseNode.extend({
      op: z.literal('cylinder'),
      height: z.number().positive(),
      radius: z.number().positive(),
      segments: z.number().int().min(8).max(128).optional(),
    }),
    baseNode.extend({
      op: z.literal('tapered_cylinder'),
      height: z.number().positive(),
      startRadius: z.tuple([z.number().positive(), z.number().positive()]),
      endRadius: z.tuple([z.number().positive(), z.number().positive()]),
      segments: z.number().int().min(8).max(128).optional(),
    }),
    baseNode.extend({
      op: z.literal('sphere'),
      radius: z.number().positive(),
      segments: z.number().int().min(8).max(128).optional(),
    }),
    baseNode.extend({
      op: z.literal('ellipsoid'),
      radius: vec3,
      segments: z.number().int().min(8).max(64).optional(),
    }),
    baseNode.extend({
      op: z.literal('torus'),
      outerRadius: z.number().positive(),
      innerRadius: z.number().positive(),
    }),
    baseNode.extend({
      op: z.literal('hull'),
      children: z.array(buildNodeSchema).min(2).max(12),
    }),
    baseNode.extend({
      op: z.literal('union'),
      children: z.array(buildNodeSchema).min(1).max(24),
    }),
    baseNode.extend({
      op: z.literal('subtract'),
      base: buildNodeSchema,
      cut: buildNodeSchema,
    }),
    baseNode.extend({
      op: z.literal('array'),
      count: z.number().int().min(1).max(12),
      spacing: z.number(),
      axis: z.enum(['x', 'y', 'z']),
      child: buildNodeSchema,
    }),
  ])
)

export const buildPlanSchema = z.object({
  summary: z.string().min(1).max(200),
  units: z.literal('mm').default('mm'),
  root: buildNodeSchema,
})

export type BuildNode = {
  translate?: [number, number, number]
  rotate?: [number, number, number]
} & (
  | { op: 'rounded_box'; size: [number, number, number]; roundRadius?: number }
  | { op: 'cylinder'; height: number; radius: number; segments?: number }
  | {
      op: 'tapered_cylinder'
      height: number
      startRadius: [number, number]
      endRadius: [number, number]
      segments?: number
    }
  | { op: 'sphere'; radius: number; segments?: number }
  | { op: 'ellipsoid'; radius: [number, number, number]; segments?: number }
  | { op: 'torus'; outerRadius: number; innerRadius: number }
  | { op: 'hull'; children: BuildNode[] }
  | { op: 'union'; children: BuildNode[] }
  | { op: 'subtract'; base: BuildNode; cut: BuildNode }
  | { op: 'array'; count: number; spacing: number; axis: 'x' | 'y' | 'z'; child: BuildNode }
)

export type BuildPlan = z.infer<typeof buildPlanSchema>

function applyTransform(node: BuildNode, geometry: Geom3): Geom3 {
  let result = geometry as Geom3
  const [rx, ry, rz] = node.rotate ?? [0, 0, 0]
  if (rx) result = rotateX(rx, result) as Geom3
  if (ry) result = rotateY(ry, result) as Geom3
  if (rz) result = rotateZ(rz, result) as Geom3
  const [tx, ty, tz] = node.translate ?? [0, 0, 0]
  if (tx || ty || tz) result = translate([tx, ty, tz], result) as Geom3
  return result
}

function buildNode(node: BuildNode): Geom3 {
  let geometry: Geom3

  switch (node.op) {
    case 'rounded_box': {
      const [sx, sy, sz] = node.size
      const roundRadius = node.roundRadius ?? Math.min(sx, sy, sz) / 8
      geometry = roundedCuboid({ size: [sx, sy, sz], roundRadius }) as Geom3
      break
    }
    case 'cylinder':
      geometry = cylinder({
        height: node.height,
        radius: node.radius,
        segments: node.segments ?? 48,
      }) as Geom3
      break
    case 'tapered_cylinder':
      geometry = cylinderElliptic({
        height: node.height,
        startRadius: node.startRadius,
        endRadius: node.endRadius,
        segments: node.segments ?? 32,
      }) as Geom3
      break
    case 'sphere':
      geometry = sphere({ radius: node.radius, segments: node.segments ?? 48 }) as Geom3
      break
    case 'ellipsoid':
      geometry = ellipsoid({ radius: node.radius, segments: node.segments ?? 24 }) as Geom3
      break
    case 'torus':
      geometry = torus({
        outerRadius: node.outerRadius,
        innerRadius: node.innerRadius,
        outerSegments: 64,
        innerSegments: 32,
      }) as Geom3
      break
    case 'hull':
      geometry = hull(...node.children.map(buildNode)) as Geom3
      break
    case 'union':
      geometry = union(...node.children.map(buildNode)) as Geom3
      break
    case 'subtract':
      geometry = subtract(buildNode(node.base), buildNode(node.cut)) as Geom3
      break
    case 'array': {
      const parts: Geom3[] = []
      const offset = -(node.count - 1) * node.spacing * 0.5
      for (let i = 0; i < node.count; i++) {
        const axisOffset = offset + i * node.spacing
        const baseTranslate = [...(node.child.translate ?? [0, 0, 0])] as [number, number, number]
        if (node.axis === 'x') baseTranslate[0] += axisOffset
        if (node.axis === 'y') baseTranslate[1] += axisOffset
        if (node.axis === 'z') baseTranslate[2] += axisOffset
        const positioned: BuildNode = { ...node.child, translate: baseTranslate }
        parts.push(buildNode(positioned))
      }
      geometry = union(...parts) as Geom3
      break
    }
    default:
      throw new Error(`Unknown build op`)
  }

  return applyTransform(node, geometry)
}

export function executeBuildPlan(plan: BuildPlan): Geom3 {
  return buildNode(plan.root)
}

/** Scale numeric fields in the plan when the user tweaks sliders in the UI. */
export function applyPlanScale(plan: BuildPlan, scale: number): BuildPlan {
  if (scale === 1) return plan

  const scaleValue = (value: number) => value * scale

  const walk = (node: BuildNode): BuildNode => {
    const next = { ...node } as BuildNode
    if (next.translate) {
      next.translate = next.translate.map(scaleValue) as [number, number, number]
    }

    switch (next.op) {
      case 'rounded_box':
        next.size = next.size.map(scaleValue) as [number, number, number]
        if (next.roundRadius) next.roundRadius = scaleValue(next.roundRadius)
        break
      case 'cylinder':
        next.height = scaleValue(next.height)
        next.radius = scaleValue(next.radius)
        break
      case 'tapered_cylinder':
        next.height = scaleValue(next.height)
        next.startRadius = next.startRadius.map(scaleValue) as [number, number]
        next.endRadius = next.endRadius.map(scaleValue) as [number, number]
        break
      case 'sphere':
        next.radius = scaleValue(next.radius)
        break
      case 'ellipsoid':
        next.radius = next.radius.map(scaleValue) as [number, number, number]
        break
      case 'torus':
        next.outerRadius = scaleValue(next.outerRadius)
        next.innerRadius = scaleValue(next.innerRadius)
        break
      case 'hull':
        next.children = next.children.map(walk)
        break
      case 'union':
        next.children = next.children.map(walk)
        break
      case 'subtract':
        next.base = walk(next.base)
        next.cut = walk(next.cut)
        break
      case 'array':
        next.spacing = scaleValue(next.spacing)
        next.child = walk(next.child)
        break
      default:
        break
    }
    return next
  }

  return { ...plan, root: walk(plan.root) }
}
