import type { JSONSchema7 } from 'json-schema'
import { faker } from '@faker-js/faker'
import { getExplicitValue } from './utils/get-explicit-value.js'

/**
 * Half of the smallest step between the generated numbers (0.01).
 * Excludes the bound itself while keeping the closest number to it.
 */
const EXCLUSIVE_OFFSET = 0.005

/**
 * @see https://json-schema.org/understanding-json-schema/reference/numeric#number
 */
export function seedNumber(schema: JSONSchema7): number {
  const explicitValue = getExplicitValue(schema)

  if (typeof explicitValue !== 'undefined') {
    return explicitValue as number
  }

  const minimum =
    schema.exclusiveMinimum != null
      ? schema.exclusiveMinimum + EXCLUSIVE_OFFSET
      : (schema.minimum ?? 0)
  const maximum =
    schema.exclusiveMaximum != null
      ? schema.exclusiveMaximum - EXCLUSIVE_OFFSET
      : (schema.maximum ?? minimum + Math.max(100, schema.multipleOf ?? 0))

  return faker.number.float({
    min: minimum,
    max: maximum,
    fractionDigits: schema.multipleOf != null ? undefined : 2,
    multipleOf: schema.multipleOf,
  })
}
