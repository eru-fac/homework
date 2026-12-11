import { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
type Task = {id:number; title:string; project:string; person:string; status:string};
const empty = {title:'',project:'',person:'',status:'Нова'};
function App(){
 const [tasks,setTasks]=useState<Task[]>([]);
 const [form,setForm]=useState(empty);
 const [edit,setEdit]=useState<number|null>(null);
 const [search,setSearch]=useState('');
 const [error,setError]=useState('');
 async function load(){try{const r=await fetch('/api/tasks');if(!r.ok)throw Error();setTasks(await r.json());setError('');}catch{setError('Сервіс недоступний');}}
 useEffect(()=>{void load();},[]);
 async function save(e:React.FormEvent){e.preventDefault();try{const r=await fetch(edit===null?'/api/tasks':`/api/tasks/${edit}`,{method:edit===null?'POST':'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)});if(!r.ok)throw Error();setForm(empty);setEdit(null);await load();}catch{setError('Не вдалося зберегти');}}
 async function remove(id:number){try{const r=await fetch(`/api/tasks/${id}`,{method:'DELETE'});if(!r.ok)throw Error();if(edit===id){setEdit(null);setForm(empty);}await load();}catch{setError('Не вдалося видалити');}}
 return <main><h1>Project Tracker</h1><p>Управління проєктами та завданнями</p><form onSubmit={save}>{(['title','project','person'] as const).map((key,i)=><input key={key} required placeholder={['Назва завдання','Проєкт','Виконавець'][i]} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}/>)}<select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>{['Нова','В роботі','Готово'].map(s=><option key={s}>{s}</option>)}</select><button>{edit===null?'Додати':'Зберегти'}</button></form><input placeholder="Пошук завдань" value={search} onChange={e=>setSearch(e.target.value)}/><button onClick={load}>Оновити</button>{error&&<p className="error">{error}</p>}{tasks.filter(t=>`${t.title} ${t.project} ${t.person}`.toLowerCase().includes(search.toLowerCase())).map(t=><article key={t.id}><strong>{t.title}</strong><p>{t.project} · {t.person} · {t.status}</p><button onClick={()=>{setEdit(t.id);setForm(t);}}>Редагувати</button><button className="delete" onClick={()=>remove(t.id)}>Видалити</button></article>)}<p>Усього завдань: {tasks.length}</p></main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
