// ABAS DOS LIVROS ABERTOS (navegação)
// Lista de abas vem de TabsProvider (useTabs). Hooks de navegação: useNavigate (ir para outra aba ao fechar)
// e useLocation (qual aba ativa)
// Quando abas ocupam mais de uma linha, classe "multi" leva a aba ativa
// para linha de baixo (para que tenha continuidade com  a pagina do livro)

import { useRef, useState, useLayoutEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useTabs } from '../context.jsx';

export default function BookTabs() {
  const { tabs, close, closeAll } = useTabs();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const ref = useRef(null);
  const [multi, setMulti] = useState(false);

  // Detecta se há mais de uma linha: compara a posição vertical de cada aba.
  // Roda de novo quando as abas mudam e quando a largura da barra muda.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setMulti(new Set([...el.children].map((c) => c.offsetTop)).size > 1);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [tabs]);

  // Fecha a aba. Se era a ativa, vai para a vizinha ou, não havendo outra, para /livros.
  const shut = (id) => {
    const i = tabs.findIndex((t) => t.id === id);
    close(id);
    if (pathname === '/livros/' + id) { const n = tabs[i + 1] || tabs[i - 1]; navigate(n ? '/livros/' + n.id : '/livros'); }
  };

  // Fecha todas as abas. Se estiver em um livro, volta para /livros; nas demais páginas, permanece onde está.
  const shutAll = () => {
    closeAll();
    if (pathname.startsWith('/livros/')) navigate('/livros');
  };

  if (!tabs.length) return null;
  return (
    <div className="tabbar">
      <div ref={ref} className={'tabs' + (multi ? ' multi' : '')}>
        {tabs.map((t) => (
          // O link e o botão × ficam lado a lado dentro da aba (botão dentro de <a> não é HTML válido)
          <div key={t.id} className={'tab' + (pathname === '/livros/' + t.id ? ' active' : '')}>
            <NavLink to={'/livros/' + t.id} className="tab-link" title={t.title}>{t.title}</NavLink>
            <button title="Fechar aba" aria-label={'Fechar ' + t.title} onClick={() => shut(t.id)}>×</button>
          </div>
        ))}
      </div>
      {tabs.length > 1 && <button className="closeall" title="Fechar todas as abas de livros" onClick={shutAll}>Fechar todas</button>}
    </div>
  );
}
