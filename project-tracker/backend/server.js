const express = require('express');
const { Pool } = require('pg');
const app = express();
const db = new Pool({ connectionString: process.env.DATABASE_URL });
app.use(express.json());
const wrap = fn => (req,res,next) => Promise.resolve(fn(req,res)).catch(next);
app.get('/api/tasks', wrap(async (req,res) => res.json((await db.query('SELECT * FROM tasks ORDER BY id')).rows)));
app.post('/api/tasks', wrap(async (req,res) => {
 const {title, project, person, status} = req.body;
 if (![title,project,person].every(v => typeof v === 'string' && v.trim()) || !['Нова','В роботі','Готово'].includes(status)) return res.sendStatus(400);
 res.status(201).json((await db.query('INSERT INTO tasks(title,project,person,status) VALUES($1,$2,$3,$4) RETURNING *',[title,project,person,status])).rows[0]);
}));
app.put('/api/tasks/:id', wrap(async (req,res) => {
 const {title,project,person,status}=req.body;
 if (![title,project,person].every(v => typeof v === 'string' && v.trim()) || !['Нова','В роботі','Готово'].includes(status)) return res.sendStatus(400);
 const result=await db.query('UPDATE tasks SET title=$1,project=$2,person=$3,status=$4 WHERE id=$5 RETURNING *',[title,project,person,status,req.params.id]);
 if (!result.rowCount) return res.sendStatus(404);
 res.json(result.rows[0]);
}));
app.delete('/api/tasks/:id', wrap(async (req,res) => { await db.query('DELETE FROM tasks WHERE id=$1',[req.params.id]); res.sendStatus(204); }));
app.use((err,req,res,next)=>{console.error(err);res.status(500).json({error:'Database error'});});
async function start(){await db.query('CREATE TABLE IF NOT EXISTS tasks(id SERIAL PRIMARY KEY,title TEXT NOT NULL,project TEXT NOT NULL,person TEXT NOT NULL,status TEXT NOT NULL)');app.listen(3000,'0.0.0.0',()=>console.log('API ready on 3000'));}
start().catch(err=>{console.error(err);process.exit(1);});
