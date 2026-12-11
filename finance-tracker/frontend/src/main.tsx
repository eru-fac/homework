import React, {useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';
type Form = {title:string;kind:string;category:string;amount:string};
type Transaction = Form & {id:number};
const empty:Form={title:'',kind:'expense',category:'Інше',amount:''};
function App(){
 const [items,setItems]=useState<Transaction[]>([]),[form,setForm]=useState<Form>(empty),[edit,setEdit]=useState<number|null>(null),[filter,setFilter]=useState('all'),[error,setError]=useState('');
 async function request(path='',options?:RequestInit){const r=await fetch('/api/transactions'+path,options);if(!r.ok)throw Error('Не вдалося виконати запит');return r;}
 async function load(){try{setItems(await (await request()).json());setError('')}catch{setError('Не вдалося завантажити дані. Спробуйте оновити сторінку.')}}
 useEffect(()=>{void load()},[]);
 async function save(e:React.FormEvent){e.preventDefault();try{await request(edit===null?'':'/'+edit,{method:edit===null?'POST':'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)});setForm(empty);setEdit(null);await load()}catch{setError('Не вдалося зберегти операцію')}}
 async function remove(id:number){try{await request('/'+id,{method:'DELETE'});if(edit===id){setEdit(null);setForm(empty)}await load()}catch{setError('Не вдалося видалити операцію')}}
 const income=items.filter(x=>x.kind==='income').reduce((s,x)=>s+Number(x.amount),0),expense=items.filter(x=>x.kind==='expense').reduce((s,x)=>s+Number(x.amount),0);
 const money=(n:number)=>n.toFixed(2)+' грн';
 return <main><h1>Finance Tracker</h1><p>Облік особистих доходів та витрат</p><section className="summary"><div>Доходи <strong>{money(income)}</strong></div><div>Витрати <strong>{money(expense)}</strong></div><div>Баланс <strong>{money(income-expense)}</strong></div></section>{error&&<p role="alert">{error}</p>}<form onSubmit={save}><h2>{edit===null?'Нова операція':'Редагування'}</h2><label>Назва<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label><label>Тип<select value={form.kind} onChange={e=>setForm({...form,kind:e.target.value})}><option value="expense">Витрата</option><option value="income">Дохід</option></select></label><label>Категорія<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{['Інше','Їжа','Транспорт','Зарплата','Розваги'].map(c=><option key={c}>{c}</option>)}</select></label><label>Сума<input type="number" min="0.01" max="999999999" step="0.01" required value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/></label><button>{edit===null?'Додати':'Зберегти'}</button>{edit!==null&&<button type="button" onClick={()=>{setEdit(null);setForm(empty)}}>Скасувати</button>}</form><h2>Операції</h2><label>Фільтр <select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Усі</option><option value="income">Доходи</option><option value="expense">Витрати</option></select></label>{items.filter(x=>filter==='all'||x.kind===filter).map(x=><article key={x.id}><div><b>{x.title}</b><p>{x.category} · {x.kind==='income'?'+':'−'}{money(Number(x.amount))}</p></div><div><button onClick={()=>{setEdit(x.id);setForm({title:x.title,kind:x.kind,category:x.category,amount:x.amount})}}>Редагувати</button> <button onClick={()=>void remove(x.id)}>Видалити</button></div></article>)}{!items.length&&<p>Операцій поки немає.</p>}</main>
}
createRoot(document.getElementById('root')!).render(<App/>);
