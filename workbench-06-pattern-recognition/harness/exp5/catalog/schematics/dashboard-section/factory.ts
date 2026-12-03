import { find, replaceContent } from '@pbuilder/sdk/commons'
import type { Input } from './schema.generated.ts'

const PATH = 'src/routes/index.tsx'
const END = '      </section>\n    </div>\n  )\n}'

export default async ({ title, caption }: Input) => {
  const source = await find(PATH).read()
  if (source === undefined) throw new Error(`${PATH}: file not found`)
  const heading = `<h2 className="text-lg font-semibold tracking-tight">${title}</h2>`
  if (source.includes(heading)) return
  if (source.split(END).length !== 2) throw new Error(`${PATH}: expected exactly one ${JSON.stringify(END)}`)
  await replaceContent(
    PATH,
    source.replace(
      END,
      `      </section>

      <section aria-label="${title}" className="mt-8">
        ${heading}
        <p className="mt-1 text-sm text-muted-foreground">${caption}</p>
      </section>
    </div>
  )
}`,
    ),
  )
}
