import type { CompanyUser } from '../types';

type Props = {
  staff: CompanyUser[];
  form: { name: string; email: string; role: 'admin' | 'employee' };
  onFieldChange: (field: 'name' | 'email' | 'role' | 'password', value: string) => void;
  onSubmit: (event: React.FormEvent) => void;
  password: string;
  companyName: string;
};

function StaffPage({ staff, form, onFieldChange, onSubmit, password, companyName }: Props) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Equipe e colaboradores</h2>
          <p>Cadastre funcionários para a empresa e defina quem administra o sistema.</p>
        </div>
      </div>

      <form className="grid-form" onSubmit={onSubmit}>
        <label>
          Nome do colaborador
          <input value={form.name} onChange={(event) => onFieldChange('name', event.target.value)} required />
        </label>
        <label>
          E-mail
          <input type="email" value={form.email} onChange={(event) => onFieldChange('email', event.target.value)} required />
        </label>
        <label>
          Empresa
          <input value={companyName} disabled />
        </label>
        <label>
          Perfil
          <select value={form.role} onChange={(event) => onFieldChange('role', event.target.value)}>
            <option value="employee">Funcionário</option>
            <option value="admin">Administrador</option>
          </select>
        </label>
        <label className="full-width">
          Senha inicial
          <input type="password" value={password} onChange={(event) => onFieldChange('password', event.target.value)} required />
        </label>
        <button className="primary-btn full-width" type="submit">Adicionar colaborador</button>
      </form>

      <div className="orders-list" style={{ marginTop: '16px' }}>
        {staff.length === 0 ? <p className="empty-state">Nenhum colaborador cadastrado ainda.</p> : staff.map((person) => (
          <article key={person.id} className="order-card compact">
            <div className="order-top">
              <div>
                <h3>{person.name}</h3>
                <p>{person.email}</p>
              </div>
              <span className={`badge ${person.role === 'admin' ? 'badge-orcamento' : 'badge-agendado'}`}>{person.role === 'admin' ? 'Admin' : 'Funcionário'}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default StaffPage;
