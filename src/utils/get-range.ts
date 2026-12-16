import type { JSONSchema7 } from 'json-schema'

interface Range {
  min: number
  max: number
}

/**
 * Returns the range of the given numeric schema.
 * Missing bounds are inferred so the range always fits "multipleOf".
 */
export function getRange(schema: JSONSchema7): Range {
  const size = Math.max(100, schema.multipleOf ?? 0)
  const maximum = schema.exclusiveMaximum ?? schema.maximum
  const defaultMinimum = maximum != null && maximum <= 0 ? maximum - size : 0
  const min = schema.exclusiveMinimum ?? schema.minimum ?? defaultMinimum

  return {
    min,
    max: maximum ?? min + size,
  }
}
