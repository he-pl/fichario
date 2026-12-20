// Context API

import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const T = createContext(), B = createContext();
export const useToast = () => useContext(T);
export const useTabs = () => useContext(B);

// Aviso some após 3 s
export function ToastProvider({ children }) {
  const [list, set] = useState([]);
  const push = useCallback((text, type = 'ok') => {
    const id = Math.random();
    set((l) => [...l, { id, text, type }]);
    setTimeout(() => set((l) => l.filter((x) => x.id !== id)), 3200);
  }, []);
  return (
    <T.Provider value={push}>
      {children}
      <div className="toasts" role="status">{list.map((t) => <div key={t.id} className={'toast ' + t.type}>{t.text}</div>)}</div>
    </T.Provider>
  );
}

// Abas salvas no localStorage 
export function TabsProvider({ children }) {
  const [tabs, set] = useState(() => { try { return JSON.parse(localStorage.getItem('tabs')) || []; } catch { return []; } });
  useEffect(() => { try { localStorage.setItem('tabs', JSON.stringify(tabs)); } catch {} }, [tabs]);
  
  // adiciona e remove a aba.
  const open = useCallback((b) => set((t) => t.some((x) => x.id === b.id)
    ? t.map((x) => (x.id === b.id ? { id: b.id, title: b.title } : x)) : [...t, { id: b.id, title: b.title }]), []);
  const close = useCallback((id) => set((t) => t.filter((x) => x.id !== id)), []);
  
  // closeAll: fecha todas as abas 
  const closeAll = useCallback(() => set([]), []);
  return <B.Provider value={{ tabs, open, close, closeAll }}>{children}</B.Provider>;
}
