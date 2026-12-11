const express = require('express');
const {Pool} = require('pg');
const app = express();
const db = new Pool({connectionString:process.env.DATABASE_URL});
app.use(express.json());
const route = fn => (req,res,next) => Promise.resolve(fn(req,res)).catch(next);
app.get('/api/transactions',route(async(req,res)=>res.json((await db.query('SELECT * FROM transactions ORDER BY id DESC')).rows)));
function valid(b){return typeof b.title==='string' && b.title.trim() && ['income','expense'].includes(b.kind) && typeof b.category==='string' && Number.isFinite(Number(b.amount)) && Number(b.amount)>0 && Number(b.amount)<=999999999;}
app.post('/api/transactions',route(async(req,res)=>{const b=req.body;if(!valid(b))return res.status(400).json({error:'Некоректні дані'});res.status(201).json((await db.query('INSERT INTO transactions(title,kind,category,amount) VALUES($1,$2,$3,$4) RETURNING *',[b.title,b.kind,b.category,b.amount])).rows[0]);}));
app.put('/api/transactions/:id',route(async(req,res)=>{const b=req.body;if(!valid(b))return res.status(400).json({error:'Некоректні дані'});const r=await db.query('UPDATE transactions SET title=$1,kind=$2,category=$3,amount=$4 WHERE id=$5 RETURNING *',[b.title,b.kind,b.category,b.amount,req.params.id]);res.status(r.rowCount?200:404).json(r.rows[0]||{error:'Не знайдено'});}));
app.delete('/api/transactions/:id',route(async(req,res)=>{await db.query('DELETE FROM transactions WHERE id=$1',[req.params.id]);res.sendStatus(204);}));
app.use((err,req,res,next)=>{console.error(err);res.status(500).json({error:'Помилка сервера'});});
(async()=>{await db.query("CREATE TABLE IF NOT EXISTS transactions(id SERIAL PRIMARY KEY,title TEXT NOT NULL,kind TEXT NOT NULL,category TEXT NOT NULL,amount NUMERIC(12,2) NOT NULL CHECK(amount>0))");app.listen(3000,'0.0.0.0');})().catch(e=>{console.error(e);process.exit(1)});
