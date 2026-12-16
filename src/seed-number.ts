import type { JSONSchema7 } from 'json-schema'
import { faker } from '@faker-js/faker'
import { getExplicitValue } from './utils/get-explicit-value.js'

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
      ? schema.exclusiveMinimum + 1
      : (schema.minimum ?? 0)
  const maximum =
    schema.exclusiveMaximum != null
      ? schema.exclusiveMaximum - 1
      : (schema.maximum ?? minimum + 100)

  return faker.number.float({
    min: minimum,
    max: maximum,
    fractionDigits: schema.multipleOf != null ? undefined : 2,
    multipleOf: schema.multipleOf,
  })
}
