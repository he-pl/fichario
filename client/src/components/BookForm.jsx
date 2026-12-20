// FORMULÁRIO DE LIVRO (cadastro e edição)
// Se receber "editing", preenche os campos com aquele livro. Os campos cobrem o necessário para referência ABNT
// (para permitir futura geração automática de lista de referências)
// Botão "Buscar" consulta a Open Library pelo ISBN e preenche os campos, que continuam editáveis.

import { useState, useEffect } from 'react';
import { Card, Button, Field } from './ui.jsx';
import { api } from '../api.js';
import { useToast } from '../context.jsx';
import { authorsToText, parseAuthors, isIsbn } from '../utils.js';

// Estado inicial do formulário. authors é texto ("Sobrenome, Nome; ..."), vira lista só ao salvar
const empty = { ebook: false, isbn: '', title: '', subtitle: '', authors: '', edition: '', place: '', publisher: '', year: '', volume: '', pages: '' };
const clean = (s) => s.replace(/[\s-]/g, '');

export default function BookForm({ editing, onSaved, onCancel }) {
  const toast = useToast();
  const [f, setF] = useState(empty);
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [looking, setLooking] = useState(false);
  useEffect(() => { setErr({}); setF(editing ? { ...empty, ...editing, authors: authorsToText(editing.authors) } : empty); }, [editing]);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  // Busca na Open Library. Trata ISBN inválido, livro não encontrado e falha de rede
  const lookup = async () => {
    const isbn = clean(f.isbn);
    if (!isIsbn(isbn)) return setErr({ isbn: 'O ISBN deve ter 10 ou 13 dígitos' });
    setErr({}); setLooking(true);
    try {
      const r = await fetch(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&jscmd=data&format=json`);
      const d = (await r.json())['ISBN:' + isbn];
      if (!d) return toast('ISBN não encontrado na Open Library. Preencha manualmente.', 'error');
      setF((s) => ({
        ...s, isbn, title: d.title || '', subtitle: d.subtitle || '',
        authors: (d.authors || []).map((a) => { const p = a.name.trim().split(' '); const l = p.pop(); return p.length ? `${l}, ${p.join(' ')}` : l; }).join('; '),
        publisher: d.publishers?.[0]?.name || '', place: d.publish_places?.[0]?.name || '',
        year: (d.publish_date || '').match(/\d{4}/)?.[0] || '', pages: d.number_of_pages || '',
      }));
      toast('Dados importados. Confira os campos.');
    } catch { toast('Falha de rede ao consultar a Open Library', 'error'); }
    finally { setLooking(false); }
  };

  // Valida os campos, pede confirmação ao desmarcar E-book e salva via POST (novo) ou PUT (edição).
  const submit = async (e) => {
    e.preventDefault();
    const x = {}, isbn = clean(f.isbn);
    if (isbn && !isIsbn(isbn)) x.isbn = 'ISBN inválido';
    if (!f.title.trim()) x.title = 'Informe o título';
    if (!parseAuthors(f.authors).length) x.authors = 'Informe ao menos um autor';
    if (!f.publisher.trim()) x.publisher = 'Informe a editora';
    if (!/^\d{4}$/.test(String(f.year))) x.year = 'Use 4 dígitos';
    setErr(x);
    if (Object.keys(x).length) return;
    if (editing?.ebook && !f.ebook && !confirm('As citações deste livro poderão ficar sem página e precisarão ser preenchidas. Continuar?')) return;
    setBusy(true);
    try {
      const body = { ...f, isbn, authors: parseAuthors(f.authors) };
      const b = editing ? await api.updateBook(editing.id, body) : await api.addBook(body);
      toast(editing ? 'Livro atualizado' : 'Livro cadastrado');
      setF(empty); onSaved(b);
    } catch (er) { toast(er.message, 'error'); } finally { setBusy(false); }
  };

  return (
    <Card title={editing ? 'Editar livro' : 'Novo livro'}>
      <form className="form" onSubmit={submit} noValidate>
        <div className="row wide">
          <Field className="grow" label="ISBN" value={f.isbn} onChange={set('isbn')} error={err.isbn} placeholder="978…" />
          <Button type="button" variant="ghost" loading={looking} tip="Buscar dados do livro na Open Library" onClick={lookup}>Buscar</Button>
        </div>
        <Field className="wide" label="Título *" value={f.title} onChange={set('title')} error={err.title} />
        <Field className="wide" label="Subtítulo" value={f.subtitle} onChange={set('subtitle')} />
        <Field className="wide" label="Autores * (Sobrenome, Nome; Sobrenome, Nome)" value={f.authors} onChange={set('authors')} error={err.authors} />
        <Field label="Editora *" value={f.publisher} onChange={set('publisher')} error={err.publisher} />
        <Field label="Local" value={f.place} onChange={set('place')} />
        <Field label="Ano *" inputMode="numeric" value={f.year} onChange={set('year')} error={err.year} />
        <Field label="Edição" value={f.edition} onChange={set('edition')} placeholder="2. ed." />
        <Field label="Volume" value={f.volume} onChange={set('volume')} />
        <Field label="Páginas" inputMode="numeric" value={f.pages} onChange={set('pages')} />
        <label className="wide check"><input type="checkbox" checked={!!f.ebook} onChange={(e) => setF((s) => ({ ...s, ebook: e.target.checked }))} /> E-book (sem paginação fixa)</label>
        <div className="row wide">
          <Button loading={busy} tip="Salvar livro">{editing ? 'Salvar alterações' : 'Cadastrar livro'}</Button>
          {editing && <Button type="button" variant="ghost" tip="Cancelar a edição" onClick={onCancel}>Cancelar</Button>}
        </div>
      </form>
    </Card>
  );
}
