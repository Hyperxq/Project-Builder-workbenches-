import { create, find, replaceContent } from '@pbuilder/sdk/commons'
import type { Input } from './schema.generated.ts'

const ENV = '.env.development'
const TYPES = 'src/vite-env.d.ts'
const ANCHOR = '  readonly VITE_API_BASE: string\n'

export default async ({ name, value }: Input) => {
  const variable = `VITE_${name}`
  const env = await find(ENV).read()
  const types = await find(TYPES).read()
  if (env === undefined) throw new Error(`${ENV}: file not found`)
  if (types === undefined) throw new Error(`${TYPES}: file not found`)
  if (types.split(ANCHOR).length !== 2) throw new Error(`${TYPES}: expected exactly one ${JSON.stringify(ANCHOR)}`)
  if (!env.includes(`${variable}=`)) await replaceContent(ENV, `${env.replace(/\n*$/, '\n')}${variable}=${value}\n`)
  if (!types.includes(`readonly ${variable}:`)) await replaceContent(TYPES, types.replace(ANCHOR, `${ANCHOR}  readonly ${variable}: string\n`))
  const reader = `src/shared/config/${name.toLowerCase().replaceAll('_', '-')}.ts`
  if ((await find(reader).read()) === undefined) {
    const camel = name.toLowerCase().replace(/_(.)/g, (_, c: string) => c.toUpperCase())
    create(reader, { template: `export const ${camel}: string = import.meta.env.${variable}\n`, options: {} })
  }
}
