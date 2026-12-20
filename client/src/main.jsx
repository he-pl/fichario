// PONTO DE ENTRADA do React.

import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastProvider, TabsProvider } from './context.jsx';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import Books from './pages/Books.jsx';
import Book from './pages/Book.jsx';
import NotFound from './pages/NotFound.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <ToastProvider>
      <TabsProvider>
        <Navbar />
        <main className="page">
          <Routes>

            {/* Início: última citação, últimos livros e últimos autores */}
            <Route path="/" element={<Home />} />
            
            {/* Livros: formulário de cadastro/edição e tabela de livros */}
            <Route path="/livros" element={<Books />} />
            
            {/* Livro individual: ficha, citações e nova citação (:id vem da URL) */}
            <Route path="/livros/:id" element={<Book />} />
            
            {/* Página 404: qualquer URL que não corresponda às rotas acima */}
            <Route path="*" element={<NotFound />} />
          
          </Routes>
        </main>
      </TabsProvider>
    </ToastProvider>
  </BrowserRouter>
);
