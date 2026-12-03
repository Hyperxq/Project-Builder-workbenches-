import { describe, expect, it } from 'bun:test'
import { runFactoryForTest } from '@pbuilder/sdk/testing'
import factory from './factory.ts'

const INPUT = { singular: 'book', plural: 'books', title: 'Books' }

describe('entity-feature', () => {
  it('creates the layers, then changes nothing on a second run', async () => {
    const first = await runFactoryForTest(factory, INPUT, { seed: {}, packageDir: import.meta.dir })
    expect(first.error).toBeUndefined()
    expect([...first.tree.keys()].sort()).toEqual([
      'src/features/books/application/use-books.ts',
      'src/features/books/domain/book.ts',
      'src/features/books/infrastructure/books.api.ts',
      'src/features/books/presentation/books-page.tsx',
    ])
    expect(first.tree.get('src/features/books/domain/book.ts')).toContain('bookId: z.number().int().positive()')
    expect(first.tree.get('src/features/books/application/use-books.ts')).toContain('export function useBooksList(params: ListParams)')
    expect(first.tree.get('src/features/books/presentation/books-page.tsx')).toContain('<h1 className="text-2xl font-semibold tracking-tight">Books</h1>')
    const again = await runFactoryForTest(factory, INPUT, { seed: Object.fromEntries(first.tree), packageDir: import.meta.dir })
    expect(again.error).toBeUndefined()
    expect([...again.tree.keys()]).toEqual([])
  })

  it('names multi-word entities in camel and Pascal case', async () => {
    const result = await runFactoryForTest(factory, { singular: 'book-club', plural: 'book-clubs', title: 'Book clubs' }, { seed: {}, packageDir: import.meta.dir })
    expect(result.error).toBeUndefined()
    expect(result.tree.get('src/features/book-clubs/application/use-book-clubs.ts')).toContain('export function useBookClubsList(')
    expect(result.tree.get('src/features/book-clubs/domain/book-club.ts')).toContain('bookClubId:')
  })
})
