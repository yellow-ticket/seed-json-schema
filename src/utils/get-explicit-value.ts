import type { JSONSchema7, JSONSchema7Type } from 'json-schema'
import { seedSchema } from '../seed-schema.js'
import { isObject } from './is-object.js'

/**
 * Returns the value explicitly declared by the given schema, if any.
 * The order of priority is the same for all schema types:
 * 1. "const", the only valid value;
 * 2. "example" and "examples", the values meant for illustration;
 * 3. "default", the value assumed when none is provided;
 * 4. "enum", the first of the allowed values.
 */
export function getExplicitValue(
  schema: JSONSchema7,
): JSONSchema7Type | undefined {
  if (typeof schema.const !== 'undefined') {
    return schema.const
  }

  if (typeof schema.example !== 'undefined') {
    return schema.example
  }

  const firstExample = Array.isArray(schema.examples)
    ? schema.examples[0]
    : schema.examples

  if (typeof firstExample !== 'undefined') {
    return firstExample
  }

  // Ignore null defaults. Those often describe the absence of
  // the value in nullable schemas.
  if (schema.default != null) {
    return schema.default
  }

  const enumValue = schema.enum?.[0]

  // Support schemas as enum values.
  if (isObject(enumValue)) {
    return seedSchema({
      type: 'object',
      ...enumValue,
    }) as JSONSchema7Type
  }

  return enumValue
}
