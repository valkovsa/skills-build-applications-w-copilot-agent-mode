import { useEffect, useState, type ReactNode } from 'react';
import { getJson } from '../api/client.js';

type Props = {
  title: string;
  description: string;
  path: string;
  itemsKey: string;
  emptyText: string;
  renderItem: (item: Record<string, unknown>, index: number) => ReactNode;
};

export function CapabilityCard({ title, description, path, itemsKey, emptyText, renderItem }: Props) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [items, setItems] = useState<Record<string, unknown>[] | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getJson<Record<string, Record<string, unknown>[]>>(path)
      .then((data) => {
        if (active) setItems(data[itemsKey] ?? []);
      })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : 'Request failed');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [itemsKey, path]);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {loading && <p role="status">Loading {title.toLowerCase()}...</p>}
        {!loading && error && <p role="alert">Unable to load {title.toLowerCase()}: {error}</p>}
        {!loading && !error && items?.length === 0 && <p>{emptyText}</p>}
        {!loading && !error && items && items.length > 0 && (
          <ul>{items.map((item, index) => <li key={index}>{renderItem(item, index)}</li>)}</ul>
        )}
      </div>
    </section>
  );
}
