// SERVIDOR (API simulada)

import express from 'express';
import cors from 'cors';
import fs from 'fs';
const F = new URL('./db.json', import.meta.url);

// Leitura e gravação do arquivo JSON.
const rd = () => JSON.parse(fs.readFileSync(F, 'utf8'));
const wr = (d) => fs.writeFileSync(F, JSON.stringify(d, null, 2));

// Gera ids únicos como b_xxx (livro) e q_xxx (citação).
const uid = (p) => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const now = () => new Date().toISOString();
const app = express();
app.use(cors(), express.json());

// latência simulada para dar tempo de exibir spinners, etc 
app.use((q, s, n) => setTimeout(n, 400));

// LIVROS: listar, buscar, criar (recusa ISBN duplicado), editar e excluir.
app.get('/api/books', (q, s) => s.json(rd().books));
app.get('/api/books/:id', (q, s) => {
  const b = rd().books.find((x) => x.id === q.params.id);
  b ? s.json(b) : s.status(404).json({ error: 'Livro não encontrado' });
});
app.post('/api/books', (q, s) => {
  const d = rd();
  if (!String(q.body.title || '').trim()) return s.status(400).json({ error: 'Informe o título' });
  if (q.body.isbn && d.books.some((b) => b.isbn === q.body.isbn))
    return s.status(409).json({ error: 'Já existe um livro com este ISBN' });
  const b = { ...q.body, id: uid('b'), createdAt: now(), updatedAt: now() };
  d.books.push(b); wr(d); s.status(201).json(b);
});
app.put('/api/books/:id', (q, s) => {
  const d = rd(); const i = d.books.findIndex((b) => b.id === q.params.id);
  if (i < 0) return s.status(404).json({ error: 'Livro não encontrado' });
  if (q.body.isbn && d.books.some((b) => b.isbn === q.body.isbn && b.id !== q.params.id))
    return s.status(409).json({ error: 'Já existe um livro com este ISBN' });
  d.books[i] = { ...d.books[i], ...q.body, id: q.params.id, updatedAt: now() };
  wr(d); s.json(d.books[i]);
});
app.delete('/api/books/:id', (q, s) => {
  const d = rd();
  d.books = d.books.filter((b) => b.id !== q.params.id);
  d.quotes = d.quotes.filter((x) => x.bookId !== q.params.id); // cascata
  wr(d); s.status(204).end();
});

// CITAÇÕES
app.get('/api/quotes', (q, s) => {
  const { quotes } = rd();
  s.json(q.query.bookId ? quotes.filter((x) => x.bookId === q.query.bookId) : quotes);
});
//ao criar, atualiza o updatedAt do livro
app.post('/api/quotes', (q, s) => {
  const d = rd();
  if (!String(q.body.text || '').trim()) return s.status(400).json({ error: 'Informe o texto da citação' });
  const b = d.books.find((b) => b.id === q.body.bookId);
  if (!b) return s.status(404).json({ error: 'Livro não encontrado' });
  const x = { ...q.body, id: uid('q'), createdAt: now(), updatedAt: now() };
  d.quotes.push(x);
  b.updatedAt = now();
  wr(d); s.status(201).json(x);
});
app.put('/api/quotes/:id', (q, s) => {
  const d = rd(); const i = d.quotes.findIndex((x) => x.id === q.params.id);
  if (i < 0) return s.status(404).json({ error: 'Citação não encontrada' });
  d.quotes[i] = { ...d.quotes[i], ...q.body, id: q.params.id, updatedAt: now() };
  wr(d); s.json(d.quotes[i]);
});
app.delete('/api/quotes/:id', (q, s) => {
  const d = rd(); d.quotes = d.quotes.filter((x) => x.id !== q.params.id);
  wr(d); s.status(204).end();
});

//erros inesperados
app.use((err, q, s, n) => {
  if (err.type === 'entity.parse.failed') {
    return s.status(400).json({ error: 'JSON inválido' });
  }
  s.status(500).json({ error: 'Erro no servidor' });
});

app.listen(3001, () => console.log('API em http://localhost:3001'));
