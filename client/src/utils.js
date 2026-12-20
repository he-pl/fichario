// FUNÇÕES AUXILIARES (puras, sem React)
// Concentram o formato dos dados e dos textos; serão a base da futura geração de referência ABNT.

// Lista de autores -> texto "Sobrenome, Nome; Sobrenome, Nome" (formato do campo do formulário).
export const authorsToText = (a) => (a || []).map((x) => x.lastName + (x.firstName ? ', ' + x.firstName : '')).join('; ');
// Caminho inverso: texto do formulário -> lista [{ lastName, firstName }].
export const parseAuthors = (t) => t.split(';').map((s) => s.trim()).filter(Boolean).map((s) => {
  const [l, ...f] = s.split(',');
  return { lastName: l.trim(), firstName: f.join(',').trim() };
});
// Primeiro autor + "et al." quando há vários (usado na tabela).
export const authorShort = (a) => (!a?.length ? '—' : a[0].lastName + (a.length > 1 ? ' et al.' : ''));
// Páginas no padrão ABNT: "p. 23" ou "p. 23-25".
export const pagesLabel = (q) => (q.pageEnd && q.pageEnd !== q.pageStart ? `p. ${q.pageStart}-${q.pageEnd}` : `p. ${q.pageStart}`);
// Valida ISBN de 10 ou 13 dígitos (já sem hífens).
export const isIsbn = (s) => /^(\d{9}[\dXx]|\d{13})$/.test(s);
// Rótulo do card de citação: páginas; ou localização (e-book); ou "E-book" / "sem página" quando vazio.
export const quoteLabel = (q, ebook) => (q.pageStart != null ? pagesLabel(q) : q.locator || (ebook ? 'E-book' : 'sem página'));
// Data amigável para a coluna "Última edição": "hoje, 14:49", "ontem, 09:10" ou "18 de dez. de 2026".
export const friendlyDate = (iso) => {
  const d = new Date(iso), day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate());
  const diff = Math.round((day(new Date()) - day(d)) / 864e5);
  const hm = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  if (diff === 0) return 'hoje, ' + hm;
  if (diff === 1) return 'ontem, ' + hm;
  return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' });
};
