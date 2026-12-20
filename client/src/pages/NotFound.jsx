// PÁGINA 404 — exibida para qualquer URL sem rota (useLocation mostra o endereço digitado).

import { Link, useLocation } from 'react-router-dom';
import { Message } from '../components/ui.jsx';
export default function NotFound() {
  const { pathname } = useLocation();
  return <Message type="error" action={<Link to="/">Voltar ao início</Link>}>404: a página <code>{pathname}</code> não existe.</Message>;
}
