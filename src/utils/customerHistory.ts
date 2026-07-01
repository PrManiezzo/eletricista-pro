import type { Customer, Order } from '../types';

export const getCustomerHistory = (customer: Customer, orders: Order[]) => {
  const normalizedPhone = customer.phone.replace(/\D/g, '');

  return orders
    .filter((order) => {
      const matchesCustomerId = order.customerId === customer.id;
      const matchesName = order.client.toLowerCase() === customer.name.toLowerCase();
      const matchesPhone = order.phone.replace(/\D/g, '') === normalizedPhone;
      return matchesCustomerId || (matchesName && matchesPhone);
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};
