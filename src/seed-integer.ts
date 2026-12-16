import type { JSONSchema7 } from 'json-schema'
import { faker } from '@faker-js/faker'
import { getExplicitValue } from './utils/get-explicit-value.js'
import { getRange } from './utils/get-range.js'

/**
 * @see https://json-schema.org/understanding-json-schema/reference/numeric#integer
 */
export function seedInteger(schema: JSONSchema7): number {
  const explicitValue = getExplicitValue(schema)

  if (typeof explicitValue !== 'undefined') {
    return explicitValue as number
  }

  const { min, max } = getRange(schema)

  return faker.number.int({
    min: schema.exclusiveMinimum != null ? min + 1 : min,
    max: schema.exclusiveMaximum != null ? max - 1 : max,
    // Faker throws on fractional "multipleOf" for integers.
    multipleOf: Number.isInteger(schema.multipleOf)
      ? schema.multipleOf
      : undefined,
  })
}
