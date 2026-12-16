import { JSONSchema7Definition } from 'json-schema'
import { invariant } from 'outvariant'
import { faker } from '@faker-js/faker'
import { seedSchema } from './seed-schema.js'
import { getExplicitValue } from './utils/get-explicit-value.js'

export function seedArray(schema: JSONSchema7Definition): Array<unknown> {
  if (typeof schema === 'boolean') {
    return []
  }

  const explicitValue = getExplicitValue(schema)

  if (typeof explicitValue !== 'undefined') {
    return explicitValue as Array<unknown>
  }

  const { items: arraySchema } = schema

  if (arraySchema == null) {
    return []
  }

  if (Array.isArray(arraySchema)) {
    return arraySchema.map(seedArray)
  }

  if (typeof arraySchema === 'boolean') {
    return []
  }

  invariant(
    !('$ref' in arraySchema),
    'Failed to generate mock from schema array (%j): found unresolved reference.',
    arraySchema
  )

  const minItems = schema.minItems ?? 2
  const arrayLength = faker.number.int({
    min: minItems,
    max: schema.maxItems ?? minItems + 4,
  })

  const value: Array<unknown> = new Array(arrayLength)
    .fill(null)
    .reduce<Array<unknown>>((array) => {
      const value = seedSchema(arraySchema)

      if (typeof value !== 'undefined') {
        // Push instead of concating to support
        // nested arrays.
        array.push(value)
      }

      return array
    }, [])

  return value
}
