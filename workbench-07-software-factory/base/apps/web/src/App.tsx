import { useState, type ReactNode } from 'react';
import { MattersPage } from './features/matters/MattersPage';
import { PartiesPage } from './features/parties/PartiesPage';

const FEATURES: { id: string; label: string; page: ReactNode }[] = [
  { id: 'matters', label: 'Matters', page: <MattersPage /> },
  { id: 'parties', label: 'Parties', page: <PartiesPage /> },
];

export function App() {
  const [active, setActive] = useState(FEATURES[0]!.id);
  const feature = FEATURES.find((f) => f.id === active) ?? FEATURES[0]!;
  return (
    <>
      <nav aria-label="Features">
        {FEATURES.map((f) => (
          <button key={f.id} aria-current={f.id === active} onClick={() => setActive(f.id)}>
            {f.label}
          </button>
        ))}
      </nav>
      <main>{feature.page}</main>
    </>
  );
}
