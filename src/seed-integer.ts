import type { JSONSchema7 } from 'json-schema'
import { faker } from '@faker-js/faker'
import { getExplicitValue } from './utils/get-explicit-value.js'

/**
 * @see https://json-schema.org/understanding-json-schema/reference/numeric#integer
 */
export function seedInteger(schema: JSONSchema7): number {
  const explicitValue = getExplicitValue(schema)

  if (typeof explicitValue !== 'undefined') {
    return explicitValue as number
  }

  const minimum =
    schema.exclusiveMinimum != null
      ? schema.exclusiveMinimum + 1
      : (schema.minimum ?? 0)
  const maximum =
    schema.exclusiveMaximum != null
      ? schema.exclusiveMaximum - 1
      : (schema.maximum ?? minimum + Math.max(100, schema.multipleOf ?? 0))

  return faker.number.int({
    min: minimum,
    max: maximum,
    // Faker throws on fractional "multipleOf" for integers.
    multipleOf: Number.isInteger(schema.multipleOf)
      ? schema.multipleOf
      : undefined,
  })
}
