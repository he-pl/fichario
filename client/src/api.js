// ACESSO À API

import { useState, useEffect, useCallback } from 'react';

// Função base: faz o fetch, trata falha de rede, converte o JSON e lança Error com mensagem legível
const call = async (url, method = 'GET', body) => {
  let r;
  try {
    r = await fetch('/api' + url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  } catch { throw new Error('Sem conexão com o servidor'); }
  if (r.status === 204) return null;
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || (r.status >= 500 ? 'Servidor indisponível. A API está rodando?' : 'Erro inesperado'));
  return d;
};
// Um método por endpoint; todos delegam para call().
export const api = {
  books: () => call('/books'),
  book: (id) => call('/books/' + id),
  addBook: (b) => call('/books', 'POST', b),
  updateBook: (id, b) => call('/books/' + id, 'PUT', b),
  deleteBook: (id) => call('/books/' + id, 'DELETE'),
  quotes: (bookId) => call('/quotes' + (bookId ? '?bookId=' + bookId : '')),
  addQuote: (q) => call('/quotes', 'POST', q),
  updateQuote: (id, q) => call('/quotes/' + id, 'PUT', q),
  deleteQuote: (id) => call('/quotes/' + id, 'DELETE'),
};
// Hook de carregamento: executa uma função assíncrona e devolve { data, loading, error, reload }.
// Usado pelas páginas para exibir spinner, erro ou conteúdo. Roda de novo quando deps mudam (ex.: id da rota).
export function useLoad(fn, deps) {
  const [s, set] = useState({ loading: true });
  const run = useCallback(() => {
    set((p) => ({ ...p, loading: true, error: undefined }));
    fn().then((data) => set({ data }), (e) => set({ error: e.message }));
  }, deps);
  useEffect(run, [run]);
  return { ...s, reload: run };
}
