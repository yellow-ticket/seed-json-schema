import { faker } from '@faker-js/faker'
import type { JSONSchema7 } from 'json-schema'
import { seedSchema } from '../src/seed-schema.js'

/**
 * Seeds the given schema multiple times so the constraints
 * are not satisfied by chance.
 */
function seedMany(schema: JSONSchema7): Array<unknown> {
  return Array.from({ length: 200 }, (_, seed) => {
    faker.seed(seed)
    return seedSchema(schema)
  })
}

it.each<[string, JSONSchema7, (value: unknown) => void]>([
  [
    'preserves falsy boolean items',
    { type: 'array', items: { type: 'boolean' }, minItems: 4, maxItems: 4 },
    (value) => {
      expect(value).toHaveLength(4)
    },
  ],
  [
    'preserves null items',
    { type: 'array', items: { type: 'null' }, minItems: 2, maxItems: 2 },
    (value) => {
      expect(value).toEqual([null, null])
    },
  ],
  [
    'respects "maxLength" without "minLength"',
    { type: 'string', maxLength: 3 },
    (value) => {
      expect(value).toMatch(/^.{0,3}$/)
    },
  ],
  [
    'respects zero "maxLength"',
    { type: 'string', maxLength: 0 },
    (value) => {
      expect(value).toBe('')
    },
  ],
  [
    'respects "multipleOf" for integers',
    { type: 'integer', multipleOf: 10, minimum: 1, maximum: 100 },
    (value) => {
      expect(value).toBeGreaterThanOrEqual(1)
      expect(value).toBeLessThanOrEqual(100)
      expect(Number(value) % 10).toBe(0)
    },
  ],
  [
    'respects "multipleOf" larger than the default range for integers',
    { type: 'integer', multipleOf: 500, minimum: 1 },
    (value) => {
      expect(value).toBe(500)
    },
  ],
  [
    'ignores fractional "multipleOf" for integers',
    { type: 'integer', multipleOf: 0.5 },
    (value) => {
      expect(value).toSatisfy(Number.isInteger)
    },
  ],
  [
    'respects "multipleOf" larger than the default range for numbers',
    { type: 'number', multipleOf: 500, minimum: 1 },
    (value) => {
      expect(value).toBe(500)
    },
  ],
  [
    'respects narrow exclusive bounds for numbers',
    { type: 'number', exclusiveMinimum: 0, exclusiveMaximum: 1 },
    (value) => {
      expect(value).toBeGreaterThan(0)
      expect(value).toBeLessThan(1)
    },
  ],
  [
    'respects mixed bounds for numbers',
    { type: 'number', exclusiveMinimum: 0, maximum: 0.5 },
    (value) => {
      expect(value).toBeGreaterThan(0)
      expect(value).toBeLessThanOrEqual(0.5)
    },
  ],
  [
    'respects exclusive bounds with "multipleOf" for numbers',
    {
      type: 'number',
      exclusiveMinimum: 0,
      exclusiveMaximum: 1,
      multipleOf: 0.25,
    },
    (value) => {
      expect([0.25, 0.5, 0.75]).toContain(value)
    },
  ],
  [
    'respects negative "maximum" without "minimum" for integers',
    { type: 'integer', maximum: -5 },
    (value) => {
      expect(value).toSatisfy(Number.isInteger)
      expect(value).toBeLessThanOrEqual(-5)
    },
  ],
  [
    'respects negative "maximum" without "minimum" for numbers',
    { type: 'number', maximum: -5 },
    (value) => {
      expect(value).toBeLessThanOrEqual(-5)
    },
  ],
  [
    'respects zero "exclusiveMaximum" without "minimum" for integers',
    { type: 'integer', exclusiveMaximum: 0 },
    (value) => {
      expect(value).toBeLessThan(0)
    },
  ],
  [
    'respects zero "exclusiveMaximum" without "minimum" for numbers',
    { type: 'number', exclusiveMaximum: 0 },
    (value) => {
      expect(value).toBeLessThan(0)
    },
  ],
  [
    'respects negative "maximum" with a large "multipleOf"',
    { type: 'integer', maximum: -1, multipleOf: 500 },
    (value) => {
      expect(value).toBe(-500)
    },
  ],
  [
    'respects inclusive bounds narrower than 0.01',
    { type: 'number', minimum: 0.001, maximum: 0.002 },
    (value) => {
      expect(value).toBeGreaterThanOrEqual(0.001)
      expect(value).toBeLessThanOrEqual(0.002)
    },
  ],
  [
    'respects exclusive bounds narrower than 0.01',
    { type: 'number', exclusiveMinimum: 0, exclusiveMaximum: 0.001 },
    (value) => {
      expect(value).toBeGreaterThan(0)
      expect(value).toBeLessThan(0.001)
    },
  ],
  [
    'respects equal bounds',
    { type: 'number', minimum: 0.005, maximum: 0.005 },
    (value) => {
      expect(value).toBe(0.005)
    },
  ],
])('%s', (_, schema, assertValue) => {
  for (const value of seedMany(schema)) {
    assertValue(value)
  }
})

// OpenAPI 3.0 describes exclusive bounds as booleans that modify
// "minimum" and "maximum", which "JSONSchema7" does not allow.
describe('boolean exclusive bounds', () => {
  it.each<[string, object, Array<number>]>([
    [
      'respects true "exclusiveMinimum" for integers',
      { type: 'integer', minimum: 10, exclusiveMinimum: true, maximum: 12 },
      [11, 12],
    ],
    [
      'respects false "exclusiveMinimum" for integers',
      { type: 'integer', minimum: 10, exclusiveMinimum: false, maximum: 12 },
      [10, 11, 12],
    ],
    [
      'respects true "exclusiveMaximum" for integers',
      { type: 'integer', minimum: 10, maximum: 12, exclusiveMaximum: true },
      [10, 11],
    ],
    [
      'respects false "exclusiveMaximum" for integers',
      { type: 'integer', minimum: 10, maximum: 12, exclusiveMaximum: false },
      [10, 11, 12],
    ],
    [
      'respects true exclusive bounds for numbers',
      {
        type: 'number',
        minimum: 10,
        exclusiveMinimum: true,
        maximum: 11,
        exclusiveMaximum: true,
        multipleOf: 0.25,
      },
      [10.25, 10.5, 10.75],
    ],
    [
      'respects false exclusive bounds for numbers',
      {
        type: 'number',
        minimum: 10,
        exclusiveMinimum: false,
        maximum: 11,
        exclusiveMaximum: false,
        multipleOf: 0.5,
      },
      [10, 10.5, 11],
    ],
  ])('%s', (_, schema, output) => {
    const values = new Set(seedMany(schema as JSONSchema7))
    expect(values).toEqual(new Set(output))
  })
})
