import type { MaterialItem } from '../types';

type Props = {
  materials: MaterialItem[];
  materialForm: { name: string; stock: number; cost: number; source: 'estoque' | 'cliente' | 'externo'; origin: string };
  editingMaterialId: string | null;
  onFieldChange: (field: 'name' | 'stock' | 'cost' | 'source' | 'origin', value: string | number) => void;
  onSubmit: (event: React.FormEvent) => void;
  onReset: () => void;
  onEdit: (item: MaterialItem) => void;
  onDelete: (id: string) => void;
};

function InventoryPage({ materials, materialForm, editingMaterialId, onFieldChange, onSubmit, onReset, onEdit, onDelete }: Props) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>{editingMaterialId ? 'Editar material' : 'Novo material'}</h2>
          <p>Organize seu depósito com preço, estoque e controle rápido.</p>
        </div>
        {editingMaterialId ? <button className="secondary-btn" type="button" onClick={onReset}>Cancelar</button> : null}
      </div>
      <form className="inventory-form" onSubmit={onSubmit}>
        <label>
          Nome
          <input value={materialForm.name} onChange={(event) => onFieldChange('name', event.target.value)} />
        </label>
        <label>
          Estoque
          <input type="number" min="0" value={materialForm.stock} onChange={(event) => onFieldChange('stock', Number(event.target.value))} />
        </label>
        <label>
          Custo unitário
          <input type="number" min="0" step="0.01" value={materialForm.cost} onChange={(event) => onFieldChange('cost', Number(event.target.value))} />
        </label>
        <label>
          Origem
          <select value={materialForm.source} onChange={(event) => onFieldChange('source', event.target.value)}>
            <option value="estoque">Do estoque</option>
            <option value="cliente">Cliente compra separado</option>
            <option value="externo">Externo / depósito</option>
          </select>
        </label>
        <label>
          Local / fornecedor
          <input value={materialForm.origin} onChange={(event) => onFieldChange('origin', event.target.value)} placeholder="Ex.: depósito, fornecedor, loja" />
        </label>
        <button className="primary-btn" type="submit">{editingMaterialId ? 'Atualizar material' : 'Salvar material'}</button>
      </form>

      <div className="inventory-list">
        {materials.map((item) => (
          <article key={item.id} className="inventory-item">
            <div className="item-title-row">
              <h4>{item.name}</h4>
              <span className={`badge ${item.stock <= 5 ? 'badge-cancelado' : 'badge-agendado'}`}>{item.stock <= 5 ? 'Baixo' : 'OK'}</span>
            </div>
            <p>Estoque: {item.stock}</p>
            <p>Custo: {item.cost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
            <p>Origem: {item.source === 'cliente' ? 'Cliente compra separado' : item.source === 'externo' ? 'Externo' : 'Estoque'}{item.origin ? ` • ${item.origin}` : ''}</p>
            <div className="order-actions">
              <button className="secondary-btn" type="button" onClick={() => onEdit(item)}>Editar</button>
              <button className="remove-btn" type="button" onClick={() => onDelete(item.id)}>Excluir</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default InventoryPage;
