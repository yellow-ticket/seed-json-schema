import type { JSONSchema7 } from "json-schema";
import { seedSchema } from "../src/seed-schema.js";

describe("allOf", () => {
  it.each<[string, JSONSchema7, unknown]>([
    [
      "merges properties from multiple schemas",
      {
        allOf: [
          { type: "object", properties: { name: { type: "string" } } },
          { type: "object", properties: { age: { type: "integer" } } },
        ],
      },
      { name: "fully", age: 100 },
    ],
    [
      "respects allOf in properties",
      {
        type: "object",
        properties: {
          user: {
            allOf: [
              { type: "object", properties: { name: { type: "string" } } },
              { type: "object", properties: { age: { type: "integer" } } },
            ],
          },
        },
      },
      { user: { name: "fully", age: 100 } },
    ],
    [
      "respects nested allOf schemas",
      {
        allOf: [
          { type: "object", properties: { name: { type: "string" } } },
          {
            allOf: [
              { type: "object", properties: { age: { type: "integer" } } },
              { type: "object", properties: { active: { type: "boolean" } } },
            ],
          },
        ],
      },
      { name: "fully", age: 100, active: true },
    ],
    [
      "merges sibling keywords alongside allOf",
      {
        type: "object",
        properties: { name: { type: "string" } },
        allOf: [
          { type: "object", properties: { age: { type: "integer" } } },
        ],
      },
      { name: "fully", age: 100 },
    ],
  ])("%s", (_, input, output) => {
    expect(seedSchema(input)).toEqual(output);
  });
});

describe("oneOf", () => {
  it.each<[string, JSONSchema7, unknown]>([
    [
      "picks the first schema",
      {
        oneOf: [
          { type: "object", properties: { name: { type: "string" } } },
          { type: "object", properties: { age: { type: "integer" } } },
        ],
      },
      { name: "fully" },
    ],
    [
      "respects oneOf in properties",
      {
        type: "object",
        properties: {
          user: {
            oneOf: [
              { type: "object", properties: { name: { type: "string" } } },
              { type: "object", properties: { age: { type: "integer" } } },
            ],
          },
        },
      },
      { user: { name: "fully" } },
    ],
    [
      "respects nested oneOf schemas",
      {
        oneOf: [
          {
            oneOf: [
              { type: "object", properties: { name: { type: "string" } } },
              { type: "object", properties: { age: { type: "integer" } } },
            ],
          },
          {
            type: "object",
            properties: { active: { type: "boolean" } },
          },
        ],
      },
      { name: "fully" },
    ],
    [
      "merges sibling keywords alongside oneOf",
      {
        type: "object",
        properties: { name: { type: "string" } },
        oneOf: [
          { type: "object", properties: { age: { type: "integer" } } },
          { type: "object", properties: { active: { type: "boolean" } } },
        ],
      },
      { name: "fully", age: 100 },
    ],
  ])("%s", (_, input, output) => {
    expect(seedSchema(input)).toEqual(output);
  });
});

describe("anyOf", () => {
  it.each<[string, JSONSchema7, unknown]>([
    [
      "picks the first schema",
      {
        anyOf: [
          { type: "object", properties: { name: { type: "string" } } },
          { type: "object", properties: { age: { type: "integer" } } },
        ],
      },
      { name: "fully" },
    ],
    [
      "respects anyOf in properties",
      {
        type: "object",
        properties: {
          user: {
            anyOf: [
              { type: "object", properties: { name: { type: "string" } } },
              { type: "object", properties: { age: { type: "integer" } } },
            ],
          },
        },
      },
      { user: { name: "fully" } },
    ],
    [
      "respects nested anyOf schemas",
      {
        anyOf: [
          {
            anyOf: [
              { type: "object", properties: { name: { type: "string" } } },
              { type: "object", properties: { age: { type: "integer" } } },
            ],
          },
          {
            type: "object",
            properties: { active: { type: "boolean" } },
          },
        ],
      },
      { name: "fully" },
    ],
    [
      "merges sibling keywords alongside anyOf",
      {
        type: "object",
        properties: { name: { type: "string" } },
        anyOf: [
          { type: "object", properties: { age: { type: "integer" } } },
          { type: "object", properties: { active: { type: "boolean" } } },
        ],
      },
      { name: "fully", age: 100 },
    ],
  ])("%s", (_, input, output) => {
    expect(seedSchema(input)).toEqual(output);
  });
});

describe("example", () => {
  it.each<[string, JSONSchema7, unknown]>([
    ["returns a string example", { type: "string", example: "abc" }, "abc"],
    ["returns an empty string example", { type: "string", example: "" }, ""],
    ["returns a number example", { type: "number", example: 12.5 }, 12.5],
    ["returns a zero example", { type: "integer", example: 0 }, 0],
    ["returns a false example", { type: "boolean", example: false }, false],
    ["returns a null example", { type: "string", example: null }, null],
    [
      "returns an object example",
      {
        type: "object",
        properties: { id: { type: "integer" } },
        example: { id: 1 },
      },
      { id: 1 },
    ],
    [
      "returns an array example",
      { type: "array", items: { type: "integer" }, example: [1, 2, 3] },
      [1, 2, 3],
    ],
    [
      "returns the example as-is if it does not match the schema type",
      { type: "integer", example: "123" },
      "123",
    ],
    ["returns an example of a schema without a type", { example: "abc" }, "abc"],
    [
      "respects examples in properties",
      {
        type: "object",
        properties: {
          id: { type: "integer", example: 0 },
          name: { type: "string", example: "John" },
        },
      },
      { id: 0, name: "John" },
    ],
    [
      "respects examples in array items",
      {
        type: "array",
        items: { type: "integer", example: 0 },
        minItems: 2,
        maxItems: 2,
      },
      [0, 0],
    ],
    [
      "prefers the example over enum",
      { type: "string", enum: ["a", "b"], example: "b" },
      "b",
    ],
    [
      "prefers the example over the default string",
      { type: "string", default: "a", example: "b" },
      "b",
    ],
    [
      "prefers the example over the default object",
      { type: "object", default: { id: 1 }, example: { id: 2 } },
      { id: 2 },
    ],
    [
      "prefers the example over the example of a composed schema",
      { oneOf: [{ type: "string", example: "child" }], example: "parent" },
      "parent",
    ],
    [
      "respects the example of a composed schema",
      { allOf: [{ type: "string", example: "child" }] },
      "child",
    ],
    [
      "supports a property named example",
      {
        type: "object",
        properties: { example: { type: "string", example: "abc" } },
      },
      { example: "abc" },
    ],
  ])("%s", (_, input, output) => {
    expect(seedSchema(input)).toEqual(output);
  });
});
