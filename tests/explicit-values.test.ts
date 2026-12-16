import type { JSONSchema7, JSONSchema7Type } from 'json-schema'
import { seedArray } from '../src/seed-array.js'
import { seedBoolean } from '../src/seed-boolean.js'
import { seedInteger } from '../src/seed-integer.js'
import { seedNumber } from '../src/seed-number.js'
import { seedObject } from '../src/seed-object.js'
import { seedSchema } from '../src/seed-schema.js'
import { seedString } from '../src/seed-string.js'

interface ExplicitValues {
  const: JSONSchema7Type
  example: JSONSchema7Type
  examples: JSONSchema7Type
  default: JSONSchema7Type
  enum: JSONSchema7Type
}

const stringValues: ExplicitValues = {
  const: 'const',
  example: 'example',
  examples: 'examples',
  default: 'default',
  enum: 'enum',
}

// Includes a falsy value to ensure it is not ignored.
const numberValues: ExplicitValues = {
  const: 0,
  example: 1,
  examples: 2,
  default: 3,
  enum: 4,
}

// Neighboring values differ to assert their order.
const booleanValues: ExplicitValues = {
  const: false,
  example: true,
  examples: false,
  default: true,
  enum: false,
}

const arrayValues: ExplicitValues = {
  const: ['const'],
  example: ['example'],
  examples: ['examples'],
  default: ['default'],
  enum: ['enum'],
}

const objectValues: ExplicitValues = {
  const: { from: 'const' },
  example: { from: 'example' },
  examples: { from: 'examples' },
  default: { from: 'default' },
  enum: { from: 'enum' },
}

describe.each<
  [string, (schema: JSONSchema7) => unknown, JSONSchema7, ExplicitValues]
>([
  ['seedString', seedString, { type: 'string' }, stringValues],
  ['seedNumber', seedNumber, { type: 'number' }, numberValues],
  ['seedInteger', seedInteger, { type: 'integer' }, numberValues],
  ['seedBoolean', seedBoolean, { type: 'boolean' }, booleanValues],
  ['seedArray', seedArray, { type: 'array' }, arrayValues],
  ['seedObject', seedObject, { type: 'object' }, objectValues],
  ['seedSchema (string)', seedSchema, { type: 'string' }, stringValues],
  ['seedSchema (number)', seedSchema, { type: 'number' }, numberValues],
  ['seedSchema (integer)', seedSchema, { type: 'integer' }, numberValues],
  ['seedSchema (boolean)', seedSchema, { type: 'boolean' }, booleanValues],
  ['seedSchema (array)', seedSchema, { type: 'array' }, arrayValues],
  ['seedSchema (object)', seedSchema, { type: 'object' }, objectValues],
  ['seedSchema (no type)', seedSchema, {}, stringValues],
  [
    'seedSchema (composition)',
    seedSchema,
    { allOf: [{ type: 'string', example: 'child' }] },
    stringValues,
  ],
])('%s', (_, seed, schema, values) => {
  const enumSchema: JSONSchema7 = {
    ...schema,
    // Objects in "enum" are treated as schemas.
    enum: [schema.type === 'object' ? { const: values.enum } : values.enum],
  }
  const defaultSchema: JSONSchema7 = {
    ...enumSchema,
    default: values.default,
  }
  const examplesSchema: JSONSchema7 = {
    ...defaultSchema,
    examples: [values.examples],
  }
  const exampleSchema: JSONSchema7 = {
    ...examplesSchema,
    example: values.example,
  }
  const constSchema: JSONSchema7 = { ...exampleSchema, const: values.const }

  it('prefers "const" over "example"', () => {
    expect(seed(constSchema)).toEqual(values.const)
  })

  it('prefers "example" over "examples"', () => {
    expect(seed(exampleSchema)).toEqual(values.example)
  })

  it('prefers "examples" over "default"', () => {
    expect(seed(examplesSchema)).toEqual(values.examples)
  })

  it('prefers "default" over "enum"', () => {
    expect(seed(defaultSchema)).toEqual(values.default)
  })

  it('prefers "enum" over a random value', () => {
    expect(seed(enumSchema)).toEqual(values.enum)
  })

  it('ignores a null "default"', () => {
    expect(seed({ ...enumSchema, default: null })).toEqual(values.enum)
  })

  it('ignores empty "examples"', () => {
    expect(seed({ ...enumSchema, examples: [] })).toEqual(values.enum)
  })
})

it.each<[string, JSONSchema7, JSONSchema7Type]>([
  ['an empty string', { type: 'string', const: '' }, ''],
  ['zero', { type: 'integer', const: 0 }, 0],
  ['false', { type: 'boolean', const: false }, false],
  ['null', { type: 'string', const: null }, null],
])('respects %s in "const"', (_, input, output) => {
  expect(seedSchema(input)).toBe(output)
})

it('respects "const" of a composed schema over the inherited "example"', () => {
  expect(
    seedSchema({
      type: 'object',
      properties: { kind: { type: 'string', example: 'dog' } },
      oneOf: [{ properties: { kind: { const: 'cat' } } }],
    }),
  ).toEqual({ kind: 'cat' })
})
