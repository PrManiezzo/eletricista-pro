import type { ReactNode } from 'react';
import { LayoutDashboard, ClipboardList, Package, Users, Contact, Wallet } from 'lucide-react';

type Props = {
  currentView: 'dashboard' | 'orders' | 'inventory' | 'finance' | 'staff' | 'customers';
  onNavigate: (view: 'dashboard' | 'orders' | 'inventory' | 'finance' | 'staff' | 'customers') => void;
  children: ReactNode;
  message: { type: 'success' | 'error'; text: string } | null;
  onLogout?: () => void;
  userName?: string;
};

function Layout({ currentView, onNavigate, children, message, onLogout, userName }: Props) {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-brand">
          <div className="brand-mark">⚡</div>
          <div className="topbar-text-group">
            <h1>Eletricista Pro</h1>
            {userName ? <p className="user-greeting">Olá, {userName}</p> : null}
          </div>
        </div>
        <div className="topbar-actions">
          {onLogout ? <button className="logout-btn" type="button" onClick={onLogout}>Sair</button> : null}
        </div>
      </header>

      <main className="container main-content">
        {message ? <div className={`message ${message.type}`}>{message.text}</div> : null}
        {children}
      </main>

      <nav className="bottom-nav">
        <button className={currentView === 'dashboard' ? 'nav-item active' : 'nav-item'} type="button" onClick={() => onNavigate('dashboard')}>
          <LayoutDashboard size={24} />
          <span>Início</span>
        </button>
        <button className={currentView === 'orders' ? 'nav-item active' : 'nav-item'} type="button" onClick={() => onNavigate('orders')}>
          <ClipboardList size={24} />
          <span>Atend.</span>
        </button>
        <button className={currentView === 'inventory' ? 'nav-item active' : 'nav-item'} type="button" onClick={() => onNavigate('inventory')}>
          <Package size={24} />
          <span>Estoque</span>
        </button>
        <button className={currentView === 'finance' ? 'nav-item active' : 'nav-item'} type="button" onClick={() => onNavigate('finance')}>
          <Wallet size={24} />
          <span>Caixa</span>
        </button>
        <button className={currentView === 'customers' ? 'nav-item active' : 'nav-item'} type="button" onClick={() => onNavigate('customers')}>
          <Contact size={24} />
          <span>Clientes</span>
        </button>
        <button className={currentView === 'staff' ? 'nav-item active' : 'nav-item'} type="button" onClick={() => onNavigate('staff')}>
          <Users size={24} />
          <span>Equipe</span>
        </button>
      </nav>
    </div>
  );
}

export default Layout;
