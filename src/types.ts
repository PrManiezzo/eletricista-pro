export type OrderStatus = 'Visita Técnica' | 'Orçamento' | 'Ordem de Serviço' | 'Finalizado' | 'Concluído' | 'Cancelado';

export interface MaterialItem {
  id: string;
  name: string;
  stock: number;
  cost: number;
  source?: 'estoque' | 'cliente' | 'externo';
  origin?: string;
}

export interface OrderMaterial {
  materialId?: string;
  name: string;
  qty: number;
  unitCost: number;
  source?: 'estoque' | 'cliente' | 'externo';
  origin?: string;
  showOnQuote?: boolean;
  photoUrl?: string;
}

export interface CompanyUser {
  id: string;
  name: string;
  email: string;
  companyName: string;
  role: 'admin' | 'employee';
  passwordHash?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  purchasePreference: string;
  notes: string;
  privateNotes?: string;
  createdAt: string;
}

export interface Order {
  id: string;
  customerId?: string;
  client: string;
  phone: string;
  address: string;
  serviceType: string;
  date: string;
  priority: string;
  status: OrderStatus;
  laborCost: number;
  materialCost: number;
  discount: number;
  total: number;
  notes: string;
  materials: OrderMaterial[];
  createdAt: string;
  quotationLink?: string;
  quoteImageUrl?: string;
  serviceOrderId?: string;
}

export interface Transaction {
  id: string;
  type: 'receita' | 'despesa';
  amount: number;
  date: string;
  description: string;
  category: string;
  createdAt: string;
}
