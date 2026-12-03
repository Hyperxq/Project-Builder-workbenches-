import { useEffect, useState, type FormEvent } from 'react';
import { authHeaders } from '../../lib/session';

type Party = { id: string; matterId: string; name: string; role: string; email: string; phone: string | null };
type MatterOption = { id: string; title: string };

export function PartiesPage() {
  const [matters, setMatters] = useState<MatterOption[]>([]);
  const [matterId, setMatterId] = useState('');
  const [parties, setParties] = useState<Party[]>([]);
  const [error, setError] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('client');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    fetch('/api/matters?pageSize=100', { headers: authHeaders() })
      .then((res) => res.json())
      .then((page) => {
        setMatters(page.items);
        if (page.items.length > 0) setMatterId(page.items[0].id);
      })
      .catch(() => setError(true));
  }, []);

  const load = (id: string) =>
    fetch(`/api/parties?matterId=${id}`, { headers: authHeaders() })
      .then((res) => res.json())
      .then(setParties)
      .catch(() => setError(true));

  useEffect(() => {
    if (matterId) void load(matterId);
  }, [matterId]);

  const add = async (event: FormEvent) => {
    event.preventDefault();
    const res = await fetch('/api/parties', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({ matterId, name, role, email, phone: phone || undefined }),
    });
    if (!res.ok) return setError(true);
    setName('');
    setEmail('');
    setPhone('');
    await load(matterId);
  };

  const remove = async (id: string) => {
    await fetch(`/api/parties/${id}`, { method: 'DELETE', headers: authHeaders() });
    await load(matterId);
  };

  return (
    <section>
      <h1>Parties</h1>
      {error && <p role="alert">Something went wrong.</p>}
      <label>
        Matter
        <select value={matterId} onChange={(e) => setMatterId(e.target.value)}>
          {matters.map((m) => (
            <option key={m.id} value={m.id}>
              {m.title}
            </option>
          ))}
        </select>
      </label>
      <form onSubmit={add}>
        <label>
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label>
          Role
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="client">Client</option>
            <option value="opposing">Opposing party</option>
            <option value="witness">Witness</option>
            <option value="counsel">Counsel</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Phone
          <input value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <button type="submit">Add party</button>
      </form>
      <ul>
        {parties.map((p) => (
          <li key={p.id}>
            {p.name} ({p.role}) - {p.email}
            <button onClick={() => remove(p.id)}>Remove</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
