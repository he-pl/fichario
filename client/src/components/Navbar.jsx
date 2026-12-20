// NAVEGAÇÃO
// Marca; links Início/Livros; as abas dos livros abertos (BookTabs).

import { NavLink } from 'react-router-dom';
import BookTabs from './BookTabs.jsx';

export default function Navbar() {
  return (
    <nav className="nav">
      <div className="links">
        <strong>Fichário</strong>
        <NavLink to="/" end>Início</NavLink>
        <NavLink to="/livros" end>Livros</NavLink>
      </div>
      <BookTabs />
    </nav>
  );
}
