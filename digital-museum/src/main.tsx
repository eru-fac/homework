import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import './style.css';

type Exhibit = { id: number; name: string; category: string; favorite: boolean };
const initial: Exhibit[] = [
  { id: 1, name: 'Зоряна ніч', category: 'Живопис', favorite: false },
  { id: 2, name: 'Антична ваза', category: 'Історія', favorite: false }
];
function App() {
  const [items, setItems] = useState<Exhibit[]>(() => {
    try { return JSON.parse(localStorage.getItem('exhibits') || 'null') || initial; }
    catch { return initial; }
  });
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [edit, setEdit] = useState<number | null>(null);
  useEffect(() => { localStorage.setItem('exhibits', JSON.stringify(items)); }, [items]);
  function save(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !category.trim()) return;
    if (edit === null) setItems([...items, { id: Date.now(), name: name.trim(), category: category.trim(), favorite: false }]);
    else setItems(items.map(i => i.id === edit ? { ...i, name: name.trim(), category: category.trim() } : i));
    setName(''); setCategory(''); setEdit(null);
  }
  function toggle(id: number) { setItems(items.map(i => i.id === id ? { ...i, favorite: !i.favorite } : i)); }
  function remove(id: number) { setItems(items.filter(i => i.id !== id)); if (edit === id) { setEdit(null); setName(''); setCategory(''); } }
  function cards(list: Exhibit[], editable: boolean) {
    return list.map(i => <article key={i.id}><h3>{i.name}</h3><p>{i.category}</p><button onClick={() => toggle(i.id)}>{i.favorite ? 'Прибрати з обраного' : 'В обране'}</button>{editable && <><button onClick={() => { setEdit(i.id); setName(i.name); setCategory(i.category); }}>Редагувати</button><button onClick={() => remove(i.id)}>Видалити</button></>}</article>);
  }
  return <><header><strong>Digital Museum</strong><nav><NavLink to="/">Головна</NavLink><NavLink to="/catalog">Каталог</NavLink><NavLink to="/favorites">Обране</NavLink></nav></header><main><Routes>
    <Route path="/" element={<><h1>Цифровий музей</h1><p>Переглядайте та додавайте музейні експонати.</p><p>Експонатів: {items.length}</p><NavLink to="/catalog">Перейти до каталогу</NavLink></>} />
    <Route path="/catalog" element={<><h1>Каталог</h1><form onSubmit={save}><input required placeholder="Назва" value={name} onChange={e => setName(e.target.value)} /><input required placeholder="Категорія" value={category} onChange={e => setCategory(e.target.value)} /><button>{edit === null ? 'Додати' : 'Зберегти'}</button></form><input placeholder="Пошук експонатів" value={search} onChange={e => setSearch(e.target.value)} />{cards(items.filter(i => i.name.toLowerCase().includes(search.toLowerCase())), true)}</>} />
    <Route path="/favorites" element={<><h1>Обране</h1>{items.some(i => i.favorite) ? cards(items.filter(i => i.favorite), false) : <p>Поки немає обраних експонатів.</p>}</>} />
  </Routes></main></>;
}
createRoot(document.getElementById('root')!).render(<BrowserRouter><App /></BrowserRouter>);
