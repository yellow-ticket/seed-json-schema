import type { JSONSchema7 } from 'json-schema'
import { faker } from '@faker-js/faker'
import { getExplicitValue } from './utils/get-explicit-value.js'

export function seedBoolean(schema: JSONSchema7): boolean {
  const explicitValue = getExplicitValue(schema)

  if (typeof explicitValue !== 'undefined') {
    return explicitValue as boolean
  }

  return faker.datatype.boolean()
}
