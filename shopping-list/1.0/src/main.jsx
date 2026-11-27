import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

function App() {
  const [items, setItems] = useState([
    { id: 1, name: 'Хліб' }, { id: 2, name: 'Молоко' }
  ]);
  const [name, setName] = useState('');
  const [editId, setEditId] = useState(null);

  function save(e) {
    e.preventDefault();
    if (!name.trim()) return;
    if (editId === null) {
      setItems([...items, { id: Date.now(), name: name.trim() }]);
    } else {
      setItems(items.map(item => item.id === editId ? { ...item, name: name.trim() } : item));
    }
    setName('');
    setEditId(null);
  }

  function remove(id) {
    setItems(items.filter(item => item.id !== id));
    if (editId === id) {
      setEditId(null);
      setName('');
    }
  }

  return (
    <main>
      <h1>Список покупок</h1>
      <form onSubmit={save}>
        <input aria-label="Назва товару" placeholder="Назва товару" value={name} onChange={e => setName(e.target.value)} />
        <button>{editId === null ? 'Додати' : 'Зберегти'}</button>
      </form>
      {items.map(item => (
        <div className="item" key={item.id}>
          <span>{item.name}</span>
          <button onClick={() => { setEditId(item.id); setName(item.name); }}>Редагувати</button>
          <button onClick={() => remove(item.id)}>Видалити</button>
        </div>
      ))}
      <p>Усього товарів: {items.length}</p>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
