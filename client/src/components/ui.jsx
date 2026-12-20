// INTERFACE
// Usados em Card, Spinner, Message, Button, Field, BookSummary e Tag

// Cartão com título e ações opcionais
export const Card = ({ title, actions, className = '', children }) => (
  <section className={'card ' + className}>
    {(title || actions) && <header><h2>{title}</h2>{actions}</header>}
    {children}
  </section>
);

// Indicador de carregamento
export const Spinner = ({ text = 'Carregando…' }) => <div className="spinner" role="status"><i />{text}</div>;

// Mensagem contextual (info ou error)
export const Message = ({ type = 'info', action, children }) => <div className={'msg ' + type}><span>{children}</span>{action}</div>;

// Botão com estado de carregamento e tooltip
export const Button = ({ loading, tip, variant = '', children, ...p }) => (
  <button className={'btn ' + variant} title={tip} aria-label={tip} {...p} disabled={loading || p.disabled}>{loading ? 'Aguarde…' : children}</button>
);

// Campo de formulário com rótulo e mensagem de erro
// as="textarea" troca o tipo
export const Field = ({ label, error, as: C = 'input', className = '', ...p }) => (
  <label className={'field ' + className}><span>{label}</span><C {...p} aria-invalid={!!error} />{error && <small>{error}</small>}</label>
);
// Dados do livro em lista
// ignora campos vazios e mostra "[S. l.]" quando não há local
export const BookSummary = ({ book: b }) => {
  const rows = [['Título', b.title + (b.subtitle ? ': ' + b.subtitle : '')], ['Autor(es)', b.authors.map((a) => a.lastName.toUpperCase() + (a.firstName ? ', ' + a.firstName : '')).join('; ')],
    ['Edição', b.edition], ['Local', b.place || '[S. l.]'], ['Editora', b.publisher], ['Ano', b.year], ['Volume', b.volume], ['Páginas', b.pages], ['ISBN', b.isbn]].filter((r) => r[1]);
  return <dl className="dl">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
};

// Etiqueta "E-book".
export const Tag = () => <span className="tag" title="Livro digital, sem paginação fixa">E-book</span>;
