// PÁGINA DE LIVROS (/livros)
// Formulário de cadastro/edição + tabela. A edição é controlada pela URL (?editar=ID) via useSearchParams.
// A tabela ordena (clicando no rótulo) e filtra por coluna; no celular vira lista de cards.

import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Card, Button, Spinner, Message, Tag } from '../components/ui.jsx';
import BookForm from '../components/BookForm.jsx';
import { useLoad, api } from '../api.js';
import { useToast, useTabs } from '../context.jsx';
import { authorsToText, authorShort, friendlyDate } from '../utils.js';

const cols = [['title', 'Título'], ['author', 'Autor'], ['publisher', 'Editora'], ['year', 'Ano'], ['updatedAt', 'Última edição']];
const val = (b, k) => String(k === 'author' ? authorsToText(b.authors) : b[k] ?? ''); // valor usado para ordenar

// texto exibido (e filtrado): a data aparece em formato amigável
const shown = (b, k) => (k === 'updatedAt' ? friendlyDate(b.updatedAt) : val(b, k));

export default function Books() {
  const { data: books, loading, error, reload } = useLoad(api.books, []);
  const [sp, setSp] = useSearchParams();
  const toast = useToast();
  const { close } = useTabs();
  const [sort, setSort] = useState({ k: 'title', d: 1 });
  const [flt, setFlt] = useState({});
  const [busyId, setBusyId] = useState(null); // livro que está sendo excluído (linha esmaecida e botões desabilitados)
  const editing = books?.find((b) => b.id === sp.get('editar'));

  // Abre o formulário em modo edição e rola até ele.
  const edit = (id) => { setSp({ editar: id }); document.getElementById('form')?.scrollIntoView({ behavior: 'smooth' }); };
 
  // Exclui o livro (o servidor apaga também as citações) e fecha a aba dele.
  const del = async (b) => {
    if (!confirm(`Excluir "${b.title}" e todas as suas citações?`)) return;
    setBusyId(b.id);
    try { await api.deleteBook(b.id); close(b.id); toast('Livro e citações excluídos'); reload(); } catch (e) { toast(e.message, 'error'); setBusyId(null); }
  };
  
  // Aplica os filtros por coluna e depois a ordenação (numérica e com acentos em português).
  const rows = (books || [])
    .filter((b) => cols.every(([k]) => shown(b, k).toLowerCase().includes((flt[k] || '').toLowerCase())))
    .sort((a, b) => val(a, sort.k).localeCompare(val(b, sort.k), 'pt', { numeric: true }) * sort.d);

  return (
    <>
      <div id="form"><BookForm editing={editing} onCancel={() => setSp({})} onSaved={() => { setSp({}); reload(); }} /></div>
      <Card title="Livros cadastrados">
        {loading && <Spinner />}
        {error && <Message type="error" action={<Button onClick={reload}>Tentar de novo</Button>}>{error}</Message>}
        {books && !books.length && <Message>Nenhum livro ainda. Use o formulário acima.</Message>}
        {books?.length > 0 && (
          <table>
            <thead>
              <tr>{cols.map(([k, l]) => (
                <th key={k} aria-sort={sort.k === k ? (sort.d > 0 ? 'ascending' : 'descending') : 'none'}><button className={'sortbtn' + (sort.k === k ? ' on' : '')} title={'Ordenar por ' + l} onClick={() => setSort((s) => ({ k, d: s.k === k ? -s.d : 1 }))}>{l}<span aria-hidden="true">{sort.k === k && sort.d < 0 ? '▼' : '▲'}</span></button></th>
              ))}<th>Ações</th></tr>
              <tr className="flt">{cols.map(([k, l]) => <th key={k}><input aria-label={'Filtrar ' + l} placeholder="Filtrar" value={flt[k] || ''} onChange={(e) => setFlt({ ...flt, [k]: e.target.value })} /></th>)}<th /></tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id} className={busyId === b.id ? 'busy' : ''}>
                  <td data-label="Título"><Link to={'/livros/' + b.id} title="Abrir ficha do livro">{b.title}</Link>{b.ebook && <Tag />}</td>
                  <td data-label="Autor">{authorShort(b.authors)}</td>
                  <td data-label="Editora">{b.publisher}</td>
                  <td data-label="Ano">{b.year}</td>
                  <td data-label="Última edição" title={new Date(b.updatedAt).toLocaleString('pt-BR')}>{friendlyDate(b.updatedAt)}</td>
                  <td className="row"><Button variant="ghost icon" tip="Editar livro" disabled={busyId === b.id} onClick={() => edit(b.id)}>✎</Button><Button variant="danger icon" tip="Excluir livro e suas citações" disabled={busyId === b.id} onClick={() => del(b)}>✕</Button></td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan="6">Nenhum livro corresponde ao filtro.</td></tr>}
            </tbody>
          </table>
        )}
      </Card>
    </>
  );
}
