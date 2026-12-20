// PÁGINA INICIAL (/)
// Mostra última citação, últimos livros e últimos autores, do mais recente para o mais antigo
// Sem dados, exibe um convite para cadastrar o primeiro livro.

import { Link } from 'react-router-dom';
import { Card, Button, Spinner, Message, Tag } from '../components/ui.jsx';
import { useLoad, api } from '../api.js';
import { authorsToText, quoteLabel } from '../utils.js';

const byDate = (a, b) => b.updatedAt.localeCompare(a.updatedAt);
const name = (a) => authorsToText(a.slice(0, 1)) + (a.length > 1 ? ' et al.' : '');

export default function Home() {
  const { data, loading, error, reload } = useLoad(() => Promise.all([api.books(), api.quotes()]), []);
  if (loading) return <Spinner text="Carregando sua biblioteca…" />;
  if (error) return <Message type="error" action={<Button onClick={reload}>Tentar de novo</Button>}>{error}</Message>;
  const [books, quotes] = data;
  if (!books.length) return <Message action={<Link to="/livros">Cadastrar o primeiro livro</Link>}>Seu fichário está vazio.</Message>;

  const sorted = [...books].sort(byDate);
  const lq = [...quotes].sort(byDate)[0];
  const lb = lq && books.find((b) => b.id === lq.bookId);
  const loc = lq && (lq.pageStart != null || lq.locator) ? quoteLabel(lq, lb?.ebook) : null;

  // Lista de autores por enquanto vem do BD de livros.
  // Ordenação pelo campo updatedAt: última atividade (editar o livro ou adicionar citação).
  const authors = new Map();
  sorted.forEach((b) => b.authors.forEach((a) => {
    const k = authorsToText([a]);
    const e = authors.get(k) || { name: k, books: 0, quotes: 0 };
    e.books++; e.quotes += quotes.filter((q) => q.bookId === b.id).length;
    authors.set(k, e);
  }));

  return (
    <>
      {lq && lb && (
        <Card className="hero">
          <blockquote>“{lq.text}”</blockquote>
          <p className="attr">— {name(lb.authors)}, <Link to={'/livros/' + lb.id}>{lb.title}</Link>{loc && ', ' + loc}</p>
        </Card>
      )}
      <div className="grid2">
        <Card title="Últimos livros">
          <ul className="recent">
            {sorted.slice(0, 5).map((b) => (
              <li key={b.id}><span><Link className="big" to={'/livros/' + b.id}>{b.title}</Link>{b.ebook && <Tag />}</span><small>{name(b.authors)}, {b.year}</small></li>
            ))}
          </ul>
        </Card>
        <Card title="Últimos autores">
          <ul className="recent">
            {[...authors.values()].slice(0, 5).map((a) => (
              <li key={a.name}><strong>{a.name}</strong><small>{a.books} livro(s), {a.quotes} citação(ões)</small></li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
