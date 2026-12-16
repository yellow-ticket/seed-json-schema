import type { JSONSchema7 } from 'json-schema'

interface Bound {
  value: number | undefined
  isExclusive: boolean
}

interface Range {
  min: number
  max: number
  isMinExclusive: boolean
  isMaxExclusive: boolean
}

/**
 * Exclusive bounds are numbers in JSON Schema but booleans
 * that modify the inclusive bounds in OpenAPI 3.0.
 * @see https://spec.openapis.org/oas/v3.0.3#schema-object
 */
function getBound(
  inclusive: number | undefined,
  exclusive: number | boolean | undefined,
): Bound {
  if (typeof exclusive === 'number') {
    return { value: exclusive, isExclusive: true }
  }

  return { value: inclusive, isExclusive: exclusive === true }
}

/**
 * Returns the range of the given numeric schema.
 * Missing bounds are inferred so the range always fits "multipleOf".
 */
export function getRange(schema: JSONSchema7): Range {
  const size = Math.max(100, schema.multipleOf ?? 0)
  const minimum = getBound(schema.minimum, schema.exclusiveMinimum)
  const maximum = getBound(schema.maximum, schema.exclusiveMaximum)

  const defaultMin =
    maximum.value != null && maximum.value <= 0 ? maximum.value - size : 0
  const min = minimum.value ?? defaultMin

  return {
    min,
    max: maximum.value ?? min + size,
    isMinExclusive: minimum.isExclusive,
    isMaxExclusive: maximum.isExclusive,
  }
}
