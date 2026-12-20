// FORMULÁRIO DE CITAÇÃO (nova e edição)
// Livro impresso: pg inicial (INT) obrigatória; pg final opcional
// Se e-book: campo de paginação único, sem validação de tipo, opcional.

import { useState } from 'react';
import { Button, Field } from './ui.jsx';
import { api } from '../api.js';
import { useToast } from '../context.jsx';

const blank = { text: '', pageStart: '', pageEnd: '', locator: '', comment: '' };

export default function QuoteForm({ bookId, ebook, initial, onSaved, onCancel }) {
  const toast = useToast();
  const [f, setF] = useState(initial ? { text: initial.text, pageStart: initial.pageStart ?? '', pageEnd: initial.pageEnd ?? '', locator: initial.locator || '', comment: initial.comment || '' } : blank);
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  // Validação: página final não pode ser menor que a inicial; final igual à inicial é salva como página única.
  const submit = async (e) => {
    e.preventDefault();
    const x = {}, ps = Number(f.pageStart), pe = f.pageEnd === '' ? null : Number(f.pageEnd);
    if (!f.text.trim()) x.text = 'Digite a citação';
    if (!ebook) {
      if (!Number.isInteger(ps) || ps < 1) x.pageStart = 'Informe um número inteiro';
      if (pe !== null && (!Number.isInteger(pe) || pe < ps)) x.pageEnd = 'Deve ser maior ou igual à inicial';
    }
    setErr(x);
    if (Object.keys(x).length) return;
    setBusy(true);
    try {
      const pages = ebook ? { pageStart: null, pageEnd: null, locator: f.locator.trim() } : { pageStart: ps, pageEnd: pe === ps ? null : pe, locator: '' };
      const body = { bookId, text: f.text.trim(), comment: f.comment.trim(), ...pages };
      const q = initial ? await api.updateQuote(initial.id, body) : await api.addQuote(body);
      toast(initial ? 'Citação atualizada' : 'Citação salva');
      if (!initial) setF(blank);
      onSaved(q);
    } catch (er) { toast(er.message, 'error'); } finally { setBusy(false); }
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      <Field as="textarea" rows={4} className="wide" label="Citação *" value={f.text} onChange={set('text')} error={err.text} />
      {ebook ? (
        <Field className="wide" label="Localização (opcional)" placeholder="pos. 1234, cap. 3…" value={f.locator} onChange={set('locator')} />
      ) : (
        <>
          <Field type="number" min="1" label="Página inicial *" value={f.pageStart} onChange={set('pageStart')} error={err.pageStart} />
          <Field type="number" min="1" label="Página final (opcional)" value={f.pageEnd} onChange={set('pageEnd')} error={err.pageEnd} />
        </>
      )}
      <Field className="wide" label="Comentário" value={f.comment} onChange={set('comment')} />
      <div className="row wide">
        <Button loading={busy} tip="Salvar citação">{initial ? 'Salvar' : 'Adicionar citação'}</Button>
        {onCancel && <Button type="button" variant="ghost" tip="Cancelar edição" onClick={onCancel}>Cancelar</Button>}
      </div>
    </form>
  );
}
