import { describe, expect, it } from 'vitest';
import { getCustomerHistory } from './customerHistory';
import type { Customer, Order } from '../types';

describe('getCustomerHistory', () => {
  it('returns all matching orders for a customer sorted by recency', () => {
    const customer: Customer = {
      id: 'c1',
      name: 'Maria',
      phone: '(11) 99999-0000',
      address: 'Rua A',
      purchasePreference: '',
      notes: '',
      privateNotes: '',
      createdAt: '2024-01-01'
    };

    const orders: Order[] = [
      {
        id: 'o1',
        customerId: 'c1',
        client: 'Maria',
        phone: '(11) 99999-0000',
        address: 'Rua A',
        serviceType: 'Reparo',
        date: '2024-02-01',
        priority: 'Média',
        status: 'Concluído',
        laborCost: 200,
        materialCost: 80,
        discount: 0,
        total: 280,
        notes: '',
        materials: [],
        createdAt: '2024-02-01T00:00:00.000Z'
      },
      {
        id: 'o2',
        client: 'Maria',
        phone: '(11) 99999-0000',
        address: 'Rua A',
        serviceType: 'Instalação',
        date: '2024-03-01',
        priority: 'Alta',
        status: 'Visita Técnica',
        laborCost: 100,
        materialCost: 150,
        discount: 10,
        total: 240,
        notes: '',
        materials: [],
        createdAt: '2024-03-01T00:00:00.000Z'
      },
      {
        id: 'o3',
        client: 'João',
        phone: '(11) 22222-2222',
        address: 'Rua B',
        serviceType: 'Manutenção',
        date: '2024-01-15',
        priority: 'Baixa',
        status: 'Orçamento',
        laborCost: 50,
        materialCost: 20,
        discount: 0,
        total: 70,
        notes: '',
        materials: [],
        createdAt: '2024-01-15T00:00:00.000Z'
      }
    ];

    const history = getCustomerHistory(customer, orders);

    expect(history).toHaveLength(2);
    expect(history[0].id).toBe('o2');
    expect(history[1].id).toBe('o1');
  });
});
