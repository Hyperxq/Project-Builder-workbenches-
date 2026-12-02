import { useState, type FormEvent } from 'react';
import { useCreateMatter, useMatters } from './queries';

export function MattersPage() {
  const [page, setPage] = useState(1);
  const [title, setTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const matters = useMatters(page);
  const createMatter = useCreateMatter();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    createMatter.mutate(
      { title, clientName },
      {
        onSuccess: () => {
          setTitle('');
          setClientName('');
        },
      },
    );
  };

  const totalPages = matters.data ? Math.max(1, Math.ceil(matters.data.total / matters.data.pageSize)) : 1;

  return (
    <section>
      <h1>Matters</h1>
      <form onSubmit={submit}>
        <label>
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <label>
          Client
          <input value={clientName} onChange={(e) => setClientName(e.target.value)} required />
        </label>
        <button type="submit" disabled={createMatter.isPending}>
          Create matter
        </button>
      </form>
      {matters.isPending && <p>Loading matters...</p>}
      {matters.isError && <p role="alert">Could not load matters.</p>}
      {matters.data && (
        <>
          <ul>
            {matters.data.items.map((matter) => (
              <li key={matter.id}>
                {matter.title} ({matter.clientName}) - {matter.status}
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
