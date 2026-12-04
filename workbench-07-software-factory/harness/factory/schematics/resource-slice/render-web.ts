import { required, type Field, type Model } from './model.ts'

const sampleTyped = (field: Field, model: Model, n: string) => {
  switch (field.type) {
    case 'string':
    case 'text':
      return field === model.display ? `\`${model.label} \${${n}}\`` : `'Sample'`
    case 'integer':
      return '1'
    case 'date':
      return `'2026-01-15'`
    case 'boolean':
      return 'false'
    case 'uuid':
      return `'00000000-0000-4000-8000-000000000001'`
  }
}

export function api(m: Model) {
  const url = `/api/${m.kebabPlural}`
  return `import {
  ${m.pascal}PageSchema,
  ${m.pascal}Schema,
  type Create${m.pascal}Input,
  type ${m.pascal}ListQuery,
} from '@base/contracts';
import { authHeaders } from '../../lib/session';

async function request(path: string, init?: RequestInit) {
  const res = await fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
  });
  if (!res.ok) throw new Error(\`Request failed with status \${res.status}\`);
  return res.json();
}

export async function fetch${m.pascalPlural}(query: Pick<${m.pascal}ListQuery, 'page' | 'pageSize'>) {
  const params = new URLSearchParams({ page: String(query.page), pageSize: String(query.pageSize) });
  return ${m.pascal}PageSchema.parse(await request(\`${url}?\${params}\`));
}

export async function fetch${m.pascal}(id: string) {
  return ${m.pascal}Schema.parse(await request(\`${url}/\${id}\`));
}

export async function post${m.pascal}(input: Create${m.pascal}Input) {
  return ${m.pascal}Schema.parse(
    await request('${url}', { method: 'POST', body: JSON.stringify(input) }),
  );
}
`
}

export function queries(m: Model) {
  return `import type { Create${m.pascal}Input } from '@base/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetch${m.pascal}, fetch${m.pascalPlural}, post${m.pascal} } from './api';

export const ${m.name}Keys = {
  all: ['${m.plural}'] as const,
  list: (page: number, pageSize: number) => [...${m.name}Keys.all, 'list', page, pageSize] as const,
  detail: (id: string) => [...${m.name}Keys.all, 'detail', id] as const,
};

export const use${m.pascalPlural} = (page: number, pageSize = 10) =>
  useQuery({
    queryKey: ${m.name}Keys.list(page, pageSize),
    queryFn: () => fetch${m.pascalPlural}({ page, pageSize }),
  });

export const use${m.pascal} = (id: string) =>
  useQuery({ queryKey: ${m.name}Keys.detail(id), queryFn: () => fetch${m.pascal}(id) });

export function useCreate${m.pascal}() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Create${m.pascal}Input) => post${m.pascal}(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ${m.name}Keys.all }),
  });
}
`
}

const formInitial = (field: Field) => (field.type === 'boolean' ? 'false' : `''`)

const formInput = (field: Field) => {
  const set = (value: string) => `setForm({ ...form, ${field.name}: ${value} })`
  const req = field.optional ? '' : ' required'
  let control: string
  if (field.type === 'boolean') {
    control = `<input type="checkbox" checked={form.${field.name}} onChange={(e) => ${set('e.target.checked')}} />`
  } else if (field.type === 'text') {
    control = `<textarea value={form.${field.name}} onChange={(e) => ${set('e.target.value')}}${req} />`
  } else {
    const type = field.type === 'integer' ? ' type="number"' : ''
    const placeholder = field.type === 'date' ? ' placeholder="YYYY-MM-DD"' : ''
    control = `<input${type} value={form.${field.name}} onChange={(e) => ${set('e.target.value')}}${placeholder}${req} />`
  }
  return `        <label>
          ${field.label}
          ${control}
        </label>`
}

const submitValue = (field: Field) => {
  const value = field.type === 'integer' ? `Number(form.${field.name})` : `form.${field.name}`
  if (field.optional && field.type !== 'boolean') return `...(form.${field.name} !== '' && { ${field.name}: ${value} })`
  return `${field.name}: ${value}`
}

export function page(m: Model) {
  const others = m.fields.filter((f) => f !== m.display)
  return `import { useState, type FormEvent } from 'react';
import { useCreate${m.pascal}, use${m.pascalPlural} } from './queries';

type FormState = {
${m.fields.map((f) => `  ${f.name}: ${f.type === 'boolean' ? 'boolean' : 'string'};`).join('\n')}
};

const EMPTY_FORM: FormState = { ${m.fields.map((f) => `${f.name}: ${formInitial(f)}`).join(', ')} };

export function ${m.pascalPlural}Page() {
  const [page, setPage] = useState(1);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const ${m.plural} = use${m.pascalPlural}(page);
  const create${m.pascal} = useCreate${m.pascal}();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    create${m.pascal}.mutate(
      {
${m.fields.map((f) => `        ${submitValue(f)},`).join('\n')}
      },
      { onSuccess: () => setForm(EMPTY_FORM) },
    );
  };

  const totalPages = ${m.plural}.data ? Math.max(1, Math.ceil(${m.plural}.data.total / ${m.plural}.data.pageSize)) : 1;

  return (
    <section>
      <h1>${m.labelPlural}</h1>
      <form onSubmit={submit}>
${m.fields.map(formInput).join('\n')}
        <button type="submit" disabled={create${m.pascal}.isPending}>
          Create ${m.label.toLowerCase()}
        </button>
      </form>
      {${m.plural}.isPending && <p>Loading ${m.labelPlural.toLowerCase()}...</p>}
      {${m.plural}.isError && <p role="alert">Could not load ${m.labelPlural.toLowerCase()}.</p>}
      {${m.plural}.data && (
        <>
          <ul>
            {${m.plural}.data.items.map((${m.name}) => (
              <li key={${m.name}.id}>
                <span>{${m.name}.${m.display.name}}</span>${
                  others.length > 0
                    ? `
                <small> {[${others.map((f) => `${m.name}.${f.name}`).join(', ')}].join(' · ')}</small>`
                    : ''
                }
              </li>
            ))}
          </ul>
          <button onClick={() => setPage(page - 1)} disabled={page <= 1}>
            Previous
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button onClick={() => setPage(page + 1)} disabled={page >= totalPages}>
            Next
          </button>
        </>
      )}
    </section>
  );
}
`
}

const typedValue = (field: Field, m: Model) => {
  if (field === m.display) return `'Brand new ${m.label.toLowerCase()}'`
  return { string: `'Sample'`, text: `'Sample'`, integer: `'5'`, date: `'2026-02-01'`, boolean: '', uuid: `'00000000-0000-4000-8000-000000000002'` }[field.type]
}

export function pageTest(m: Model) {
  const typed = required(m)
    .filter((f) => f.type !== 'boolean')
    .map((f) => `    await userEvent.type(screen.getByLabelText('${f.label}'), ${typedValue(f, m)});`)
    .join('\n')
  return `import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ${m.pascalPlural}Page } from './${m.pascalPlural}Page';

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <${m.pascalPlural}Page />
    </QueryClientProvider>,
  );
}

describe('${m.pascalPlural}Page', () => {
  it('lists ${m.labelPlural.toLowerCase()} and paginates', async () => {
    renderPage();
    expect(await screen.findByText('${m.label} 1')).toBeInTheDocument();
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByText('${m.label} 11')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });

  it('creates a ${m.label.toLowerCase()} and shows it in the list', async () => {
    renderPage();
    await screen.findByText('${m.label} 1');
${typed}
    await userEvent.click(screen.getByRole('button', { name: 'Create ${m.label.toLowerCase()}' }));
    expect(await screen.findByText('Brand new ${m.label.toLowerCase()}')).toBeInTheDocument();
  });
});
`
}

export function handlersBlock(m: Model) {
  const optionalNull = (f: Field) => (f.optional ? `input.${f.name} ?? null` : `input.${f.name}`)
  return `const ${m.plural}: ${m.pascal}[] = Array.from({ length: 12 }, (_, i) => ({
  id: \`00000000-0000-4000-8000-0000000000\${String(i + 10)}\`,
${m.fields.map((f) => `  ${f.name}: ${sampleTyped(f, m, 'i + 1')},`).join('\n')}
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}));

export const ${m.plural}Handlers = [
  http.get('/api/${m.kebabPlural}', ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? 1);
    const pageSize = Number(url.searchParams.get('pageSize') ?? 10);
    return HttpResponse.json({
      items: ${m.plural}.slice((page - 1) * pageSize, page * pageSize),
      page,
      pageSize,
      total: ${m.plural}.length,
    });
  }),
  http.post('/api/${m.kebabPlural}', async ({ request }) => {
    const input = (await request.json()) as Create${m.pascal}Input;
    const ${m.name}: ${m.pascal} = {
      id: crypto.randomUUID(),
${m.fields.map((f) => `      ${f.name}: ${optionalNull(f)},`).join('\n')}
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    ${m.plural}.unshift(${m.name});
    return HttpResponse.json(${m.name}, { status: 201 });
  }),
];

`
}
