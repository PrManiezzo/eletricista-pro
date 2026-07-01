import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, onSnapshot, updateDoc, getDocs, setDoc, query, where } from 'firebase/firestore';
import { getDownloadURL, getStorage, ref, uploadString } from 'firebase/storage';
import { db } from './firebase';
import type { CompanyUser, Customer, MaterialItem, Order, OrderMaterial, OrderStatus, Transaction } from './types';
import Layout from './pages/Layout';
import DashboardPage from './pages/DashboardPage';
import OrdersPage from './pages/OrdersPage';
import InventoryPage from './pages/InventoryPage';
import FinancePage from './pages/FinancePage';
import StaffPage from './pages/StaffPage';
import CustomersPage from './pages/CustomersPage';
import { getCustomerHistory } from './utils/customerHistory';

type View = 'dashboard' | 'orders' | 'inventory' | 'finance' | 'staff' | 'customers';
type AuthMode = 'login' | 'register';

type MessageState = {
  type: 'success' | 'error';
  text: string;
} | null;

type SelectedMaterial = {
  materialId?: string;
  name: string;
  qty: number;
  unitCost: number;
  source: 'estoque' | 'cliente' | 'externo';
  origin?: string;
  showOnQuote?: boolean;
  photoUrl?: string;
};

type MaterialFormState = {
  name: string;
  stock: number;
  cost: number;
  source: 'estoque' | 'cliente' | 'externo';
  origin: string;
};

const emptyMaterialForm: MaterialFormState = {
  name: '',
  stock: 0,
  cost: 0,
  source: 'estoque',
  origin: ''
};

const emptyOrderForm = {
  client: '',
  phone: '',
  address: '',
  serviceType: 'Instalação',
  date: '',
  priority: 'Média',
  laborCost: 0,
  discount: 0,
  notes: ''
};

const STORAGE_KEY = 'eletricista-pro-session';
const USERS_STORAGE_KEY = 'eletricista-pro-users';

const hashPassword = async (password: string) => {
  if (window.crypto && window.crypto.subtle) {
    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(`eletricista:${password}`);
      const buffer = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(buffer)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
    } catch (e) {
      console.warn("Crypto API failed, using fallback hash", e);
    }
  }
  return btoa(`eletricista:${password}`);
};

const readStoredSession = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CompanyUser) : null;
  } catch {
    return null;
  }
};

const persistSession = (user: CompanyUser | null) => {
  if (!user) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
};

function App() {
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [staff, setStaff] = useState<CompanyUser[]>([]);
  const [view, setView] = useState<View>('dashboard');
  const [materialForm, setMaterialForm] = useState(emptyMaterialForm);
  const [editingMaterialId, setEditingMaterialId] = useState<string | null>(null);
  const [orderForm, setOrderForm] = useState(emptyOrderForm);
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [selectedMaterials, setSelectedMaterials] = useState<SelectedMaterial[]>([]);
  const [selectedMaterialId, setSelectedMaterialId] = useState('');
  const [selectedQty, setSelectedQty] = useState(1);
  const [selectedMaterialSource, setSelectedMaterialSource] = useState<'estoque' | 'cliente' | 'externo'>('estoque');
  const [selectedMaterialOrigin, setSelectedMaterialOrigin] = useState('');
  const [selectedMaterialPhoto, setSelectedMaterialPhoto] = useState<File | null>(null);
  const [isAddingMaterial, setIsAddingMaterial] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'Todos' | OrderStatus>('Todos');
  const [filterDate, setFilterDate] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<MessageState>(null);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [customerForm, setCustomerForm] = useState({ name: '', phone: '', address: '', purchasePreference: '', notes: '', privateNotes: '' });
  const [authForm, setAuthForm] = useState({ name: '', email: '', companyName: '', password: '', role: 'employee' as 'admin' | 'employee' });
  const [authUser, setAuthUser] = useState<CompanyUser | null>(() => readStoredSession());
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);
  const [quoteImageFile, setQuoteImageFile] = useState<File | null>(null);

  useEffect(() => {
    setAuthLoading(false);
  }, []);

  useEffect(() => {
    const materialsRef = collection(db, 'materials');
    const ordersRef = collection(db, 'orders');
    const customersRef = collection(db, 'customers');
    const transactionsRef = collection(db, 'transactions');

    const unsubMaterials = onSnapshot(materialsRef, (snapshot) => {
      const items = snapshot.docs.map((docSnapshot) => ({
        id: docSnapshot.id,
        ...(docSnapshot.data() as Omit<MaterialItem, 'id'>)
      }));
      setMaterials(items);
      if (!selectedMaterialId && items.length) {
        setSelectedMaterialId(items[0].id);
      }
    });

    const unsubOrders = onSnapshot(ordersRef, (snapshot) => {
      const items = snapshot.docs.map((docSnapshot) => ({
        id: docSnapshot.id,
        ...(docSnapshot.data() as Omit<Order, 'id'>)
      }));
      setOrders(items);
      setLoading(false);
    });

    const unsubCustomers = onSnapshot(customersRef, (snapshot) => {
      const items = snapshot.docs.map((docSnapshot) => ({
        id: docSnapshot.id,
        ...(docSnapshot.data() as Omit<Customer, 'id'>)
      }));
      setCustomers(items);
    });

    const unsubTransactions = onSnapshot(transactionsRef, (snapshot) => {
      const items = snapshot.docs.map((docSnapshot) => ({
        id: docSnapshot.id,
        ...(docSnapshot.data() as Omit<Transaction, 'id'>)
      }));
      setTransactions(items);
    });

    return () => {
      unsubMaterials();
      unsubOrders();
      unsubCustomers();
      unsubTransactions();
    };
  }, [selectedMaterialId]);

  useEffect(() => {
    if (!authUser) return;
    const qStaff = query(collection(db, 'users'), where('companyName', '==', authUser.companyName));
    const unsubStaff = onSnapshot(qStaff, (snapshot) => {
      setStaff(snapshot.docs.map((doc) => doc.data() as CompanyUser));
    });
    return () => unsubStaff();
  }, [authUser]);

  const summary = useMemo(() => {
    const pending = orders.filter((order) => ['Orçamento', 'Agendado'].includes(order.status)).length;
    const revenue = orders.filter((order) => order.status === 'Concluído').reduce((sum, order) => sum + order.total, 0);
    const stockValue = materials.reduce((sum, item) => sum + item.stock * item.cost, 0);

    return { totalOrders: orders.length, pending, revenue, stockValue };
  }, [orders, materials]);

  const filteredOrders = useMemo(() => {
    return orders
      .filter((order) => (filterStatus === 'Todos' ? true : order.status === filterStatus))
      .filter((order) => (filterDate ? order.date === filterDate : true))
      .filter((order) => {
        const query = search.trim().toLowerCase();
        if (!query) return true;
        return [order.client, order.address, order.serviceType, order.phone].some((value) => value.toLowerCase().includes(query));
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [orders, filterStatus, filterDate, search]);

  const upcomingOrders = useMemo(() => {
    const priorityWeight: Record<string, number> = { 'Alta': 1, 'Média': 2, 'Baixa': 3 };
    return [...orders]
      .filter((order) => order.status === 'Visita Técnica' || order.status === 'Ordem de Serviço')
      .sort((a, b) => {
        const pA = priorityWeight[a.priority] || 3;
        const pB = priorityWeight[b.priority] || 3;
        if (pA !== pB) return pA - pB;
        if (!a.date && !b.date) return 0;
        if (!a.date) return 1;
        if (!b.date) return -1;
        return a.date.localeCompare(b.date);
      })
      .slice(0, 4);
  }, [orders]);

  const lowStockMaterials = useMemo(() => materials.filter((item) => item.stock <= 5), [materials]);

  const resetMaterialForm = () => {
    setMaterialForm(emptyMaterialForm);
    setEditingMaterialId(null);
  };

  const resetOrderForm = () => {
    setOrderForm(emptyOrderForm);
    setSelectedCustomerId('');
    setSelectedMaterials([]);
    setSelectedQty(1);
    setSelectedMaterialSource('estoque');
    setSelectedMaterialOrigin('');
    setEditingOrderId(null);
  };

  const showMessage = (text: string, type: 'success' | 'error' = 'success') => {
    setMessage({ text, type });
    window.setTimeout(() => setMessage(null), 2500);
  };

  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 1200;
          const MAX_HEIGHT = 1200;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.6));
        };
        img.onerror = (error) => reject(error);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const uploadQuoteImage = async (file: File) => {
    const base64Image = await compressImage(file);
    const storage = getStorage();
    const fileRef = ref(storage, `quotations/${Date.now()}-compressed.jpg`);
    await uploadString(fileRef, base64Image, 'data_url');
    return getDownloadURL(fileRef);
  };

  const addMaterialToOrder = async () => {
    if (selectedMaterialSource === 'estoque') {
      if (!materials.length) {
        showMessage('Cadastre materiais antes de criar um orçamento.', 'error');
        return;
      }
      const material = materials.find((item) => item.id === selectedMaterialId);
      if (!material) {
        showMessage('Selecione um material válido.', 'error');
        return;
      }
      if (material.stock < selectedQty) {
        showMessage(`Estoque insuficiente para ${material.name}.`, 'error');
        return;
      }
      const existing = selectedMaterials.find((item) => item.materialId === material.id);
      if (existing) {
        existing.qty += selectedQty;
        setSelectedMaterials([...selectedMaterials]);
      } else {
        setSelectedMaterials([...selectedMaterials, {
          materialId: material.id,
          name: material.name,
          qty: selectedQty,
          unitCost: material.cost,
          source: selectedMaterialSource,
          origin: selectedMaterialOrigin.trim(),
          showOnQuote: false
        }]);
      }
    } else {
      if (!selectedMaterialId.trim()) {
        showMessage('Digite o nome ou descrição do material.', 'error');
        return;
      }
      
      setIsAddingMaterial(true);
      let photoUrl = '';
      if (selectedMaterialPhoto) {
        try {
          const base64Image = await compressImage(selectedMaterialPhoto);
          const storage = getStorage();
          const fileRef = ref(storage, `materials/${Date.now()}-compressed.jpg`);
          await uploadString(fileRef, base64Image, 'data_url');
          photoUrl = await getDownloadURL(fileRef);
        } catch (error) {
          console.error(error);
          showMessage('Erro ao enviar a foto do material.', 'error');
        }
      }
      
      setSelectedMaterials([...selectedMaterials, {
        materialId: `ext-${Date.now()}`,
        name: selectedMaterialId.trim(),
        qty: selectedQty,
        unitCost: 0,
        source: selectedMaterialSource,
        origin: selectedMaterialOrigin.trim(),
        showOnQuote: true,
        photoUrl
      }]);
      setIsAddingMaterial(false);
    }

    setSelectedQty(1);
    setSelectedMaterialOrigin('');
    setSelectedMaterialPhoto(null);
    if (selectedMaterialSource !== 'estoque') {
      setSelectedMaterialId('');
    }
  };

  const removeSelectedMaterial = (materialId?: string) => {
    setSelectedMaterials((current) => current.filter((item) => item.materialId !== materialId));
  };

  const toggleShowOnQuote = (materialId?: string) => {
    setSelectedMaterials((current) => current.map((item) => item.materialId === materialId ? { ...item, showOnQuote: !item.showOnQuote } : item));
  };

  const handleCustomerSelection = (customerId: string) => {
    setSelectedCustomerId(customerId);

    if (!customerId) {
      setOrderForm((current) => ({ ...current, client: '', phone: '', address: '' }));
      return;
    }

    const customer = customers.find((item) => item.id === customerId);
    if (customer) {
      setOrderForm((current) => ({ ...current, client: customer.name, phone: customer.phone, address: customer.address }));
    }
  };

  const handleMaterialSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!materialForm.name.trim()) return;

    try {
      if (editingMaterialId) {
        await updateDoc(doc(db, 'materials', editingMaterialId), {
          name: materialForm.name.trim(),
          stock: Number(materialForm.stock),
          cost: Number(materialForm.cost),
          source: materialForm.source,
          origin: materialForm.origin.trim()
        });
        showMessage('Material atualizado com sucesso.');
      } else {
        await addDoc(collection(db, 'materials'), {
          name: materialForm.name.trim(),
          stock: Number(materialForm.stock),
          cost: Number(materialForm.cost),
          source: materialForm.source,
          origin: materialForm.origin.trim()
        });
        showMessage('Material cadastrado com sucesso.');
      }

      resetMaterialForm();
    } catch (error) {
      console.error(error);
      showMessage('Não foi possível salvar o material.', 'error');
    }
  };

  const handleOrderSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedMaterials.length) {
      showMessage('Adicione pelo menos um material ao orçamento.', 'error');
      return;
    }

    try {
      const laborCost = Number(orderForm.laborCost) || 0;
      const discount = Number(orderForm.discount) || 0;
      const materialCost = selectedMaterials.reduce((sum, item) => sum + item.qty * item.unitCost, 0);
      const total = laborCost + materialCost - discount;
      const quoteImageUrl = quoteImageFile ? await uploadQuoteImage(quoteImageFile) : (editingOrderId ? orders.find((order) => order.id === editingOrderId)?.quoteImageUrl ?? '' : '');
      const payload = {
        customerId: selectedCustomerId || undefined,
        client: orderForm.client.trim(),
        phone: orderForm.phone.trim(),
        address: orderForm.address.trim(),
        serviceType: orderForm.serviceType,
        date: orderForm.date,
        priority: orderForm.priority,
        status: 'Orçamento' as OrderStatus,
        laborCost,
        materialCost,
        discount,
        total,
        notes: orderForm.notes.trim(),
        materials: selectedMaterials.map((item) => ({
          name: item.name,
          qty: item.qty,
          unitCost: item.unitCost,
          materialId: item.materialId,
          source: item.source,
          origin: item.origin,
          showOnQuote: item.showOnQuote
        })) as OrderMaterial[],
        createdAt: new Date().toISOString(),
        quotationLink: '',
        quoteImageUrl
      };

      if (editingOrderId) {
        await updateDoc(doc(db, 'orders', editingOrderId), payload);
        showMessage('Agendamento atualizado com sucesso.');
      } else {
        await addDoc(collection(db, 'orders'), payload);
        showMessage('Agendamento criado com sucesso.');
      }

      resetOrderForm();
      setQuoteImageFile(null);
      setView('orders');
    } catch (error) {
      console.error(error);
      showMessage('Não foi possível salvar o agendamento.', 'error');
    }
  };

  const startEditMaterial = (item: MaterialItem) => {
    setMaterialForm({ name: item.name, stock: item.stock, cost: item.cost, source: item.source === 'externo' ? 'externo' : 'estoque', origin: item.origin ?? '' });
    setEditingMaterialId(item.id);
    setView('inventory');
  };

  const deleteMaterial = async (materialId: string) => {
    try {
      await deleteDoc(doc(db, 'materials', materialId));
      showMessage('Material removido.');
    } catch (error) {
      console.error(error);
      showMessage('Não foi possível remover o material.', 'error');
    }
  };

  const startEditOrder = (order: Order) => {
    setOrderForm({
      client: order.client,
      phone: order.phone,
      address: order.address,
      serviceType: order.serviceType,
      date: order.date,
      priority: order.priority,
      laborCost: order.laborCost,
      discount: order.discount,
      notes: order.notes
    });
    setSelectedMaterials(order.materials.map((item) => ({
      materialId: item.materialId,
      name: item.name,
      qty: item.qty,
      unitCost: item.unitCost,
      source: item.source || 'estoque',
      origin: item.origin,
      showOnQuote: item.showOnQuote ?? (item.source !== 'estoque'),
      photoUrl: item.photoUrl
    })));
    setSelectedCustomerId(order.customerId ?? '');
    setEditingOrderId(order.id);
    setView('orders');
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status });
      showMessage('Status atualizado.');
    } catch (error) {
      console.error(error);
      showMessage('Não foi possível atualizar o status.', 'error');
    }
  };

  const deleteOrder = async (order: Order) => {
    try {
      await deleteDoc(doc(db, 'orders', order.id));
      setOrderForm({ client: '', phone: '', address: '', serviceType: 'Instalação', date: '', priority: 'Média', laborCost: 0, discount: 0, notes: '' });
      setSelectedCustomerId('');
      showMessage('Atendimento excluído com sucesso.');
    } catch (error) {
      console.error(error);
      showMessage('Não foi possível excluir o atendimento.', 'error');
    }
  };

  const addTransaction = async (transaction: Omit<Transaction, 'id' | 'createdAt'>) => {
    try {
      const collectionRef = collection(db, 'transactions');
      await addDoc(collectionRef, {
        ...transaction,
        createdAt: new Date().toISOString()
      });
      showMessage('Lançamento adicionado com sucesso.');
    } catch (error) {
      console.error(error);
      showMessage('Não foi possível salvar o lançamento.', 'error');
    }
  };

  const removeTransaction = async (id: string) => {
    try {
      const docRef = doc(db, 'transactions', id);
      await deleteDoc(docRef);
      showMessage('Lançamento excluído.');
    } catch (error) {
      console.error(error);
      showMessage('Não foi possível excluir o lançamento.', 'error');
    }
  };

  const handleCustomerSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!customerForm.name.trim() || !customerForm.phone.trim()) {
      showMessage('Nome e telefone são obrigatórios.', 'error');
      return;
    }

    try {
      await addDoc(collection(db, 'customers'), {
        name: customerForm.name.trim(),
        phone: customerForm.phone.trim(),
        address: customerForm.address.trim(),
        purchasePreference: customerForm.purchasePreference.trim(),
        notes: customerForm.notes.trim(),
        privateNotes: customerForm.privateNotes.trim(),
        createdAt: new Date().toISOString()
      });
      setCustomerForm({ name: '', phone: '', address: '', purchasePreference: '', notes: '', privateNotes: '' });
      showMessage('Cliente cadastrado com sucesso.');
    } catch (error) {
      console.error(error);
      showMessage('Não foi possível salvar o cliente.', 'error');
    }
  };

  const sendWhatsApp = (order: Order, mode: 'quote' | 'service' = 'quote') => {
    const phone = order.phone.replace(/\D/g, '');
    const imageLine = order.quoteImageUrl ? `\nImagem do orçamento: ${order.quoteImageUrl}` : '';
    const itemsToQuote = order.materials ? order.materials.filter(m => m.showOnQuote !== false) : [];
    const materialsList = itemsToQuote.length > 0
      ? `\n\nMateriais inclusos:\n${itemsToQuote.map(m => `- ${m.qty}x ${m.name}`).join('\n')}`
      : '';
    const message = mode === 'service'
      ? `Olá ${order.client}! O serviço de ${order.serviceType} foi finalizado. Valor final: ${order.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}. Data: ${order.date || 'a combinar'}. ${order.notes || 'Obrigado por escolher a nossa empresa.'}${imageLine}`
      : `Olá ${order.client}! Aqui está o orçamento para ${order.serviceType}: total de ${order.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}. Data prevista: ${order.date || 'a combinar'}.${materialsList}${imageLine}`;
    const url = `https://wa.me/55${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const sendCustomerWhatsApp = (customer: Customer) => {
    const phone = customer.phone.replace(/\D/g, '');
    const message = `Olá ${customer.name}! Estou entrando em contato para falar sobre o seu atendimento e próximos serviços.`;
    const url = `https://wa.me/55${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const exportOrderPdf = (order: Order) => {
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) {
      showMessage('Não foi possível abrir a janela de impressão.', 'error');
      return;
    }

    const itemsToQuote = order.materials ? order.materials.filter(m => m.showOnQuote !== false) : [];
    const materialsText = itemsToQuote.length
      ? itemsToQuote.map((item) => `- ${item.name} × ${item.qty} (${item.unitCost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })})`).join('<br/>')
      : 'Nenhum material adicionado.';

    printWindow.document.write(`
      <html>
        <head>
          <title>Orçamento - ${order.client}</title>
          <style>
            body { font-family: Arial, sans-serif; color: #111827; padding: 24px; }
            h1 { margin-bottom: 8px; }
            .box { border: 1px solid #d1d5db; border-radius: 12px; padding: 16px; margin-bottom: 12px; }
            .label { font-weight: bold; color: #374151; }
            .value { margin: 4px 0 0; }
          </style>
        </head>
        <body>
          <h1>Orçamento Eletricista Pro</h1>
          <div class="box">
            <p class="label">Cliente</p>
            <p class="value">${order.client}</p>
            <p class="label">Telefone</p>
            <p class="value">${order.phone}</p>
            <p class="label">Endereço</p>
            <p class="value">${order.address}</p>
          </div>
          <div class="box">
            <p class="label">Serviço</p>
            <p class="value">${order.serviceType}</p>
            <p class="label">Data prevista</p>
            <p class="value">${order.date || 'A combinar'}</p>
            <p class="label">Status</p>
            <p class="value">${order.status}</p>
          </div>
          <div class="box">
            <p class="label">Materiais</p>
            <p class="value">${materialsText}</p>
          </div>
          <div class="box">
            <p class="label">Observações</p>
            <p class="value">${order.notes || 'Sem observações'}</p>
          </div>
          <div class="box">
            <p class="label">Resumo financeiro</p>
            <p class="value">Mão de obra: ${order.laborCost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
            <p class="value">Materiais: ${order.materialCost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
            <p class="value">Desconto: ${order.discount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
            <p class="value"><strong>Total: ${order.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong></p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  const convertToServiceOrder = async (order: Order) => {
    try {
      if (order.status === 'Ordem de Serviço' || order.status === 'Finalizado' || order.status === 'Concluído') {
        await updateDoc(doc(db, 'orders', order.id), {
          status: 'Finalizado' as OrderStatus,
          completedAt: new Date().toISOString()
        });
        showMessage('Serviço finalizado e enviado ao cliente.');
        sendWhatsApp(order, 'service');
        return;
      }

      const serviceOrderPayload = {
        ...order,
        status: 'Ordem de Serviço' as OrderStatus,
        createdAt: new Date().toISOString(),
        serviceOrderId: order.id
      };
      await addDoc(collection(db, 'serviceOrders'), serviceOrderPayload);
      await updateDoc(doc(db, 'orders', order.id), {
        status: 'Ordem de Serviço',
        serviceOrderId: order.id,
        quotationLink: `https://wa.me/55${order.phone.replace(/\D/g, '')}`
      });
      showMessage('Agendamento avançado para ordem de serviço.');
    } catch (error) {
      console.error(error);
      showMessage('Não foi possível avançar o atendimento.', 'error');
    }
  };

  const handleAuthSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError('');
    setIsSubmittingAuth(true);

    try {
      const email = authForm.email.trim().toLowerCase();
      const passwordHash = await hashPassword(authForm.password);
      const usersRef = collection(db, 'users');

      if (authMode === 'register') {
        const q = query(usersRef, where("email", "==", email));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          setAuthError('Este e-mail já está cadastrado.');
          return;
        }

        const allUsersSnap = await getDocs(usersRef);
        const isFirstAccount = allUsersSnap.empty;

        const profile = {
          name: authForm.name.trim() || email,
          email,
          companyName: authForm.companyName.trim() || 'Empresa',
          role: isFirstAccount ? 'admin' : authForm.role
        };
        const docId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const userRecord = { id: docId, ...profile, passwordHash };
        
        await setDoc(doc(db, 'users', docId), userRecord);

        const sessionUser = { id: docId, ...profile };
        setAuthUser(sessionUser as CompanyUser);
        persistSession(sessionUser as CompanyUser);
        setAuthMode('login');
        showMessage(isFirstAccount ? 'Primeira conta criada como administradora.' : 'Conta criada com sucesso.');
      } else {
        const q = query(usersRef, where("email", "==", email));
        const querySnapshot = await getDocs(q);
        if (querySnapshot.empty) {
          setAuthError('E-mail ou senha inválidos.');
          return;
        }

        const existingUser = querySnapshot.docs[0].data();
        if (existingUser.passwordHash !== passwordHash) {
          setAuthError('E-mail ou senha inválidos.');
          return;
        }

        const sessionUser = { 
          id: existingUser.id, 
          name: existingUser.name, 
          email: existingUser.email, 
          companyName: existingUser.companyName, 
          role: existingUser.role 
        };
        setAuthUser(sessionUser as CompanyUser);
        persistSession(sessionUser as CompanyUser);
        showMessage('Login realizado.');
      }
    } catch (error) {
      console.error(error);
      setAuthError('Não foi possível concluir a operação. Verifique os dados informados.');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleLogout = async () => {
    persistSession(null);
    setAuthUser(null);
    setView('dashboard');
  };

  if (authLoading) {
    return (
      <div className="app-shell">
        <header className="topbar">
          <div>
            <p className="eyebrow">Sistema web completo</p>
            <h1>Eletricista Pro</h1>
          </div>
        </header>
        <main className="container">
          <section className="panel auth-card">
            <p>Carregando autenticação...</p>
          </section>
        </main>
      </div>
    );
  }

  if (!authUser) {
    return (
      <div className="app-shell">
        <header className="topbar">
          <div>
            <p className="eyebrow">Sistema web completo</p>
            <h1>Eletricista Pro</h1>
            <p>Gerencie orçamentos, estoque, equipe e ordens de serviço com organização.</p>
          </div>
        </header>

        <main className="container">
          <section className="panel auth-card">
            <h2>{authMode === 'login' ? 'Entrar no sistema' : 'Criar conta da empresa'}</h2>
            <p>{authMode === 'login' ? 'Acesse o painel com seu e-mail e senha.' : 'A primeira conta criada será automaticamente administradora da empresa.'}</p>

            <form className="grid-form" onSubmit={handleAuthSubmit}>
              {authMode === 'register' ? (
                <>
                  <label>
                    Seu nome
                    <input value={authForm.name} onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })} required />
                  </label>
                  <label>
                    Nome da empresa
                    <input value={authForm.companyName} onChange={(event) => setAuthForm({ ...authForm, companyName: event.target.value })} required />
                  </label>
                  <label>
                    Perfil
                    <select value={authForm.role} onChange={(event) => setAuthForm({ ...authForm, role: event.target.value as 'admin' | 'employee' })}>
                      <option value="employee">Funcionário</option>
                      <option value="admin">Administrador</option>
                    </select>
                  </label>
                </>
              ) : null}
              <label>
                E-mail
                <input type="email" value={authForm.email} onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })} required />
              </label>
              <label>
                Senha
                <input type="password" value={authForm.password} onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })} required />
              </label>
              <button className="primary-btn full-width" type="submit" disabled={isSubmittingAuth}>{authMode === 'login' ? 'Entrar' : 'Criar conta'}</button>
            </form>

            <button className="secondary-btn auth-switch" type="button" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError(''); }}>
              {authMode === 'login' ? 'Criar conta' : 'Já tenho conta'}
            </button>

            {authError ? <p className="message error">{authError}</p> : null}
          </section>
        </main>
      </div>
    );
  }

  return (
    <Layout currentView={view} onNavigate={setView} message={message} onLogout={handleLogout} userName={authUser.name}>
      {view === 'dashboard' ? (
        <DashboardPage
          summary={summary}
          upcomingOrders={upcomingOrders}
          lowStockMaterials={lowStockMaterials}
          onGoToOrders={() => setView('orders')}
          onGoToInventory={() => setView('inventory')}
          onEditOrder={startEditOrder}
        />
      ) : null}

      {view === 'orders' ? (
        <OrdersPage
          orders={filteredOrders}
          loading={loading}
          filterStatus={filterStatus}
          filterDate={filterDate}
          search={search}
          onSearchChange={setSearch}
          onFilterChange={setFilterStatus}
          onFilterDateChange={setFilterDate}
          onUpdateStatus={updateOrderStatus}
          onEditOrder={startEditOrder}
          onDeleteOrder={deleteOrder}
          onSubmit={handleOrderSubmit}
          orderForm={orderForm}
          onFieldChange={(field, value) => setOrderForm({ ...orderForm, [field]: value })}
          editingOrderId={editingOrderId}
          onCancelEdit={resetOrderForm}
          selectedMaterials={selectedMaterials}
          materials={materials}
          selectedMaterialId={selectedMaterialId}
          onSelectedMaterialChange={setSelectedMaterialId}
          selectedQty={selectedQty}
          onSelectedQtyChange={setSelectedQty}
          selectedMaterialSource={selectedMaterialSource}
          onSelectedMaterialSourceChange={setSelectedMaterialSource}
          selectedMaterialOrigin={selectedMaterialOrigin}
          onSelectedMaterialOriginChange={setSelectedMaterialOrigin}
          selectedMaterialPhoto={selectedMaterialPhoto}
          onSelectedMaterialPhotoChange={setSelectedMaterialPhoto}
          isAddingMaterial={isAddingMaterial}
          onAddMaterial={addMaterialToOrder}
          onRemoveMaterial={removeSelectedMaterial}
          onToggleShowOnQuote={toggleShowOnQuote}
          onSaveLabel={editingOrderId ? 'Atualizar agendamento' : 'Salvar orçamento'}
          onSendWhatsApp={sendWhatsApp}
          onConvertToServiceOrder={convertToServiceOrder}
          onExportPdf={exportOrderPdf}
          customers={customers}
          selectedCustomerId={selectedCustomerId}
          onCustomerSelectChange={handleCustomerSelection}
        />
      ) : null}

      {view === 'inventory' ? (
        <InventoryPage
          materials={materials}
          materialForm={materialForm}
          editingMaterialId={editingMaterialId}
          onFieldChange={(field, value) => setMaterialForm({ ...materialForm, [field]: value })}
          onSubmit={handleMaterialSubmit}
          onReset={resetMaterialForm}
          onEdit={startEditMaterial}
          onDelete={deleteMaterial}
        />
      ) : null}

      {view === 'finance' ? (
        <FinancePage
          transactions={transactions}
          onAddTransaction={addTransaction}
          onRemoveTransaction={removeTransaction}
        />
      ) : null}

      {view === 'customers' ? (
        <CustomersPage
          customers={customers}
          orders={orders}
          form={customerForm}
          onFieldChange={(field, value) => setCustomerForm({ ...customerForm, [field]: value })}
          onSubmit={handleCustomerSubmit}
          onOpenWhatsApp={sendCustomerWhatsApp}
          getCustomerHistory={getCustomerHistory}
        />
      ) : null}

      {view === 'staff' && authUser.role === 'admin' ? (
        <StaffPage
          staff={staff}
          form={{ name: authForm.name, email: authForm.email, role: authForm.role }}
          onFieldChange={(field, value) => setAuthForm({ ...authForm, [field]: value })}
          onSubmit={async (event) => {
            event.preventDefault();
            try {
              const email = authForm.email.trim().toLowerCase();
              const passwordHash = await hashPassword(authForm.password);
              const users = readStoredUsers();
              const existingUser = users.some((user) => user.email.toLowerCase() === email);
              if (existingUser) {
                showMessage('Este e-mail já está cadastrado.', 'error');
                return;
              }

              const profile = {
                name: authForm.name.trim() || email,
                email,
                companyName: authUser.companyName,
                role: authForm.role
              };
              const docId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
              const nextUsers = [...users, { id: docId, ...profile, passwordHash }];
              persistUsers(nextUsers);
              setStaff(nextUsers.filter((user) => user.companyName === authUser.companyName));
              setAuthForm({ ...authForm, name: '', email: '', companyName: authUser.companyName, password: '', role: 'employee' });
              showMessage('Conta secundária criada com sucesso.');
            } catch (error) {
              console.error(error);
              showMessage('Não foi possível adicionar o colaborador.', 'error');
            }
          }}
          password={authForm.password}
          companyName={authUser.companyName}
        />
      ) : null}
    </Layout>
  );
}

export default App;
