// PÁGINA INDIVIDUAL DO LIVRO (/livros/:id)
// "Editar" transforma a ficha no formulário de edição. Ao salvar, a ficha volta
// useParams lê o id da URL. Ao carregar, registra o livro como aba aberta. Contém ficha expansível,
// formulário recolhível de nova citação, busca/ordenação e a lista de citações

import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Card, Button, Spinner, Message, BookSummary, Tag } from '../components/ui.jsx';
import BookForm from '../components/BookForm.jsx';
import QuoteForm from '../components/QuoteForm.jsx';
import QuoteCard from '../components/QuoteCard.jsx';
import { useLoad, api } from '../api.js';
import { useTabs } from '../context.jsx';
import { authorsToText } from '../utils.js';

// página lê o id da URL e entrega a BookPage com key={id}: ao trocar de livro (por exemplo, ao clicar em outra aba),
// a página é recriada do zero e não herda a busca, os formulários abertos nem as citações do livro anterior
export default function Book() {
  const { id } = useParams();
  return <BookPage key={id} id={id} />;
}

function BookPage({ id }) {
  const { open, close } = useTabs();
  const { data: book, loading, error, reload: reloadBook } = useLoad(() => api.book(id), [id]);
  const { data: quotes, error: quotesError, reload } = useLoad(() => api.quotes(id), [id]);
  const [q, setQ] = useState('');
  const [order, setOrder] = useState('page');
  const [full, setFull] = useState(false);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(false);
  
  // abrir pela URL também cria a aba. Se o livro não existir, a aba é removida
  useEffect(() => { if (book) open(book); }, [book, open]);
  useEffect(() => { if (error) close(id); }, [error, id, close]);

  if (loading && book?.id !== id) return <Spinner text="Carregando livro…" />;
  if (error) return <Message type="error" action={<Link to="/livros">Ver livros</Link>}>{error}. Ele pode ter sido excluído.</Message>;
  
  // Filtra pelo texto/comentário e ordena por página ou por mais recentes
  const list = (quotes || [])
    .filter((x) => (x.text + ' ' + x.comment).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (order === 'page'
      ? (a.pageStart != null && b.pageStart != null ? a.pageStart - b.pageStart : a.createdAt.localeCompare(b.createdAt))
      : b.createdAt.localeCompare(a.createdAt)));

  return (
    <>
      {editing ? <BookForm editing={book} onCancel={() => setEditing(false)} onSaved={() => { setEditing(false); reloadBook(); }} /> : <Card className="compact">
        <div className="row between">
          <div>
            <h2>{book.title}{book.ebook && <Tag />}</h2>
            <p className="sub">{authorsToText(book.authors)} · {book.publisher}, {book.year}</p>
          </div>
          <div className="row">
            <Button variant="ghost sm" tip="Mostrar ou ocultar todos os dados da ficha" onClick={() => setFull((v) => !v)}>{full ? 'Ocultar ficha' : 'Ver ficha completa'}</Button>
            <Button variant="ghost sm" tip="Editar dados do livro" onClick={() => setEditing(true)}>Editar</Button>
          </div>
        </div>
        {full && <BookSummary book={book} />}
      </Card>}
      <div className="row bar">
        <Button tip="Abrir ou fechar o formulário de nova citação" onClick={() => setAdding((v) => !v)}>{adding ? 'Fechar formulário' : '+ Nova citação'}</Button>
        <input className="grow" aria-label="Buscar citações" placeholder="Buscar no texto e nos comentários" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Ordenar citações" value={order} onChange={(e) => setOrder(e.target.value)}><option value="page">Por página</option><option value="recent">Mais recentes</option></select>
      </div>
      {adding && <Card title="Nova citação"><QuoteForm bookId={id} ebook={book.ebook} onSaved={reload} /></Card>}
      {quotesError && <Message type="error" action={<Button onClick={reload}>Tentar de novo</Button>}>{quotesError}</Message>}
      {!quotes && !quotesError && <Spinner text="Carregando citações…" />}
      {quotes && !quotes.length && <Message>Nenhuma citação ainda. Use "Nova citação" para adicionar a primeira.</Message>}
      {quotes?.length > 0 && !list.length && <Message>Nenhuma citação encontrada para "{q}".</Message>}
      {list.map((x) => <QuoteCard key={x.id} quote={x} ebook={book.ebook} onChange={reload} />)}
    </>
  );
}
