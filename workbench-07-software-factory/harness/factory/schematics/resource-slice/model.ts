export type FieldType = 'string' | 'text' | 'integer' | 'date' | 'boolean' | 'uuid'

export type Field = {
  name: string
  column: string
  label: string
  type: FieldType
  optional: boolean
}

export type Model = {
  name: string
  plural: string
  pascal: string
  pascalPlural: string
  kebabPlural: string
  table: string
  label: string
  labelPlural: string
  fields: Field[]
  parent: string | undefined
  display: Field
}

const TYPES: readonly FieldType[] = ['string', 'text', 'integer', 'date', 'boolean', 'uuid']
const RESERVED = ['id', 'tenantId', 'createdAt', 'updatedAt', 'deletedAt']
const IDENTIFIER = /^[a-z][a-zA-Z0-9]*$/

const words = (camel: string) => camel.replace(/([A-Z])/g, ' $1').toLowerCase().trim()
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
const snake = (camel: string) => words(camel).replaceAll(' ', '_')
const kebab = (camel: string) => words(camel).replaceAll(' ', '-')

function identifier(value: string, what: string) {
  if (!IDENTIFIER.test(value)) throw new Error(`${what} must be camelCase letters and digits, got "${value}"`)
  return value
}

function parseField(spec: string): Field {
  const match = /^([^:]+):([a-z]+)(\?)?$/.exec(spec.trim())
  if (!match) throw new Error(`field "${spec}" must look like name:type or name:type?`)
  const name = identifier(match[1]!, 'field name')
  const type = match[2] as FieldType
  if (!TYPES.includes(type)) throw new Error(`field "${name}" has unknown type "${type}" (use ${TYPES.join(', ')})`)
  if (RESERVED.includes(name)) throw new Error(`field name "${name}" is reserved`)
  return { name, column: snake(name), label: capitalize(words(name)), type, optional: match[3] === '?' }
}

export function buildModel(input: { name: string; plural: string; fields: string; parent?: string }): Model {
  const name = identifier(input.name, 'name')
  const plural = identifier(input.plural, 'plural')
  const parent = input.parent ? identifier(input.parent, 'parent') : undefined
  const fields = input.fields.split(',').filter((spec) => spec.trim() !== '').map(parseField)
  if (parent) fields.unshift(parseField(`${parent}Id:uuid`))
  const names = new Set<string>()
  for (const field of fields) {
    if (names.has(field.name)) throw new Error(`field "${field.name}" is declared twice`)
    names.add(field.name)
  }
  const display = fields.find((field) => !field.optional && (field.type === 'string' || field.type === 'text'))
  if (!display) throw new Error('fields need at least one required string or text field to show in the list')
  return {
    name,
    plural,
    pascal: capitalize(name),
    pascalPlural: capitalize(plural),
    kebabPlural: kebab(plural),
    table: snake(plural),
    label: capitalize(words(name)),
    labelPlural: capitalize(words(plural)),
    fields,
    parent,
    display,
  }
}

export const sampleValue = (field: Field, tag = 'Sample') => {
  switch (field.type) {
    case 'string':
    case 'text':
      return `'${tag}'`
    case 'integer':
      return '1'
    case 'date':
      return `'2026-01-15'`
    case 'boolean':
      return 'true'
    case 'uuid':
      return `'00000000-0000-4000-8000-000000000001'`
  }
}

export const required = (model: Model) => model.fields.filter((field) => !field.optional)

export const sampleInput = (model: Model, tag = 'Sample', overrides: Record<string, string> = {}) =>
  `{ ${required(model)
    .map((field) => `${field.name}: ${overrides[field.name] ?? sampleValue(field, field === model.display ? tag : 'Sample')}`)
    .join(', ')} }`
