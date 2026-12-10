import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
type Room = { id: number; name: string; price: number; booked: boolean };
function App() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [stats, setStats] = useState({ total: 0, booked: 0, free: 0 });
  const [error, setError] = useState('');
  async function load() {
    try {
      const r = await fetch('/api/rooms');
      const s = await fetch('/api/stats');
      if (!r.ok || !s.ok) throw new Error();
      setRooms(await r.json()); setStats(await s.json()); setError('');
    } catch { setError('Сервіс недоступний'); }
  }
  useEffect(() => { void load(); }, []);
  async function book(id: number) {
    try {
      const r = await fetch(`/api/rooms/${id}`, { method: 'POST' });
      if (!r.ok) throw new Error();
      await load();
    } catch { setError('Не вдалося змінити бронювання'); }
  }
  return <main><h1>Smart Hotel</h1><p>Бронювання номерів</p><button onClick={load}>Оновити</button>{error && <p>{error}</p>}{rooms.map(room => <article key={room.id}><h3>{room.name}</h3><p>{room.price} грн / доба · {room.booked ? 'Заброньовано' : 'Вільний'}</p><button onClick={() => book(room.id)}>{room.booked ? 'Скасувати' : 'Забронювати'}</button></article>)}<h2>Статистика</h2><p>Усього: {stats.total} | Зайнято: {stats.booked} | Вільно: {stats.free}</p></main>;
}
createRoot(document.getElementById('root')!).render(<App />);
