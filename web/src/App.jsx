import React, { useEffect, useState } from 'react';

export default function App() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');

  const load = () => fetch('/api/items').then((r) => r.json()).then(setItems);
  useEffect(() => { load(); }, []);

  const add = async () => {
    if (!name.trim()) return;
    await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    setName('');
    load();
  };

  return (
    <main style={{ fontFamily: 'sans-serif', maxWidth: 480, margin: '2rem auto' }}>
      <h1>Docker Multi-Service Demo</h1>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New item" />
      <button onClick={add}>Add</button>
      <ul>{items.map((i) => <li key={i._id}>{i.name}</li>)}</ul>
    </main>
  );
}
