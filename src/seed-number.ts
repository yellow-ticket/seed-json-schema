import type { JSONSchema7 } from 'json-schema'
import { faker } from '@faker-js/faker'
import { getExplicitValue } from './utils/get-explicit-value.js'
import { getRange } from './utils/get-range.js'

/**
 * @see https://json-schema.org/understanding-json-schema/reference/numeric#number
 */
export function seedNumber(schema: JSONSchema7): number {
  const explicitValue = getExplicitValue(schema)

  if (typeof explicitValue !== 'undefined') {
    return explicitValue as number
  }

  const { min, max } = getRange(schema)

  if (min === max) {
    return min
  }

  // Use more fraction digits for narrow ranges so they always fit a value.
  const fractionDigits = Math.max(2, Math.ceil(-Math.log10(max - min)) + 1)
  // Half a step excludes the bound itself but keeps the closest number to it.
  const exclusiveOffset = 10 ** -fractionDigits / 2

  return faker.number.float({
    min: schema.exclusiveMinimum != null ? min + exclusiveOffset : min,
    max: schema.exclusiveMaximum != null ? max - exclusiveOffset : max,
    fractionDigits: schema.multipleOf != null ? undefined : fractionDigits,
    multipleOf: schema.multipleOf,
  })
}
