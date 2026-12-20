// CARD DE CITAÇÃO
// Exibe a citação e alterna para o modo de edição no próprio card (reaproveitando QuoteForm).

import { useState } from 'react';
import { Card, Button } from './ui.jsx';
import QuoteForm from './QuoteForm.jsx';
import { api } from '../api.js';
import { useToast } from '../context.jsx';
import { quoteLabel } from '../utils.js';

export default function QuoteCard({ quote, ebook, onChange }) {
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  // Pede confirmação antes de excluir.
  const del = async () => {
    if (!confirm('Excluir esta citação?')) return;
    setDeleting(true);
    try { await api.deleteQuote(quote.id); toast('Citação excluída'); onChange(); } catch (e) { toast(e.message, 'error'); setDeleting(false); }
  };
  // Modo edição: troca o conteúdo do card pelo formulário.
  if (editing) return <Card title="Editar citação"><QuoteForm bookId={quote.bookId} ebook={ebook} initial={quote} onCancel={() => setEditing(false)} onSaved={() => { setEditing(false); onChange(); }} /></Card>;
  return (
    <Card className="quote" actions={<span className="page-tag">{quoteLabel(quote, ebook)}</span>}>
      <blockquote>{quote.text}</blockquote>
      {quote.comment && <p className="note">{quote.comment}</p>}
      <div className="row">
        <Button variant="ghost sm" tip="Editar citação" disabled={deleting} onClick={() => setEditing(true)}>Editar</Button>
        <Button variant="danger sm" tip="Excluir citação" loading={deleting} onClick={del}>Excluir</Button>
      </div>
    </Card>
  );
}
