'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Search, Download, Upload, Loader2, Filter, X } from 'lucide-react';
import { Order, Client } from '@/lib/types';
import ClientSearchDropdown from '@/components/ClientSearchDropdown';
import OrderRow from '@/components/OrderRow';

const stages = ['Consultation', 'Sewing', 'Done'];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    stage: '',
    clientId: '',
    dateFrom: '',
    dateTo: '',
  });
  const [showModal, setShowModal] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    stage: 'Consultation',
    paid: '',
    paidPercentage: '',
    imageUrl: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [ordersRes, clientsRes] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/clients'),
      ]);

      if (!ordersRes.ok || !clientsRes.ok) {
        throw new Error('Failed to load data');
      }

      const ordersData = await ordersRes.json();
      const clientsData = await clientsRes.json();

      setOrders(ordersData);
      setClients(clientsData);
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load data. Please check your Google Sheets connection.');
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders.filter((order) => {
    // Search filter
    const matchesSearch =
      order.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.description.toLowerCase().includes(searchTerm.toLowerCase());

    // Stage filter
    const matchesStage = !filters.stage || order.stage === filters.stage;

    // Client filter
    const matchesClient = !filters.clientId || order.clientId === filters.clientId;

    // Date filters
    let matchesDate = true;
    if (filters.dateFrom) {
      const orderDate = new Date(order.createdAt);
      const fromDate = new Date(filters.dateFrom);
      matchesDate = matchesDate && orderDate >= fromDate;
    }
    if (filters.dateTo) {
      const orderDate = new Date(order.createdAt);
      const toDate = new Date(filters.dateTo);
      toDate.setHours(23, 59, 59, 999); // End of day
      matchesDate = matchesDate && orderDate <= toDate;
    }

    return matchesSearch && matchesStage && matchesClient && matchesDate;
  });

  const hasActiveFilters = filters.stage || filters.clientId || filters.dateFrom || filters.dateTo;

  const clearFilters = () => {
    setFilters({
      stage: '',
      clientId: '',
      dateFrom: '',
      dateTo: '',
    });
  };

  const handleAdd = () => {
    setEditingOrder(null);
    setSelectedClient(null);
    setFormData({
      description: '',
      amount: '',
      stage: 'Consultation',
      paid: '',
      paidPercentage: '',
      imageUrl: '',
    });
    setShowModal(true);
  };

  const handleEdit = (order: Order) => {
    setEditingOrder(order);
    const client = clients.find(c => c.id === order.clientId);
    setSelectedClient(client || null);
    setFormData({
      description: order.description,
      amount: order.amount.toString(),
      stage: order.stage,
      paid: order.paid.toString(),
      paidPercentage: order.paidPercentage.toString(),
      imageUrl: order.imageUrl || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this order?')) {
      return;
    }

    try {
      const response = await fetch(`/api/orders?id=${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('Failed to delete order');
      }
      await loadData();
    } catch (err) {
      console.error('Error deleting order:', err);
      alert('Failed to delete order. Please try again.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedClient) {
      alert('Please select a client');
      return;
    }

    setSubmitting(true);

    try {
      const amount = parseFloat(formData.amount);
      const paid = parseFloat(formData.paid) || 0;
      const paidPercentage = parseFloat(formData.paidPercentage) || 0;

      if (editingOrder) {
        const response = await fetch('/api/orders', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingOrder.id,
            clientId: selectedClient.id,
            clientName: selectedClient.name,
            description: formData.description,
            amount,
            stage: formData.stage as 'Consultation' | 'Sewing' | 'Done',
            paid,
            paidPercentage,
            imageUrl: formData.imageUrl || '',
          }),
        });
        if (!response.ok) {
          throw new Error('Failed to update order');
        }
      } else {
        const response = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clientId: selectedClient.id,
            clientName: selectedClient.name,
            description: formData.description,
            amount,
            stage: formData.stage as 'Consultation' | 'Sewing' | 'Done',
            paid,
            paidPercentage,
            imageUrl: formData.imageUrl || '',
          }),
        });
        if (!response.ok) {
          throw new Error('Failed to add order');
        }
      }
      await loadData();
      setShowModal(false);
      setSelectedClient(null);
      setFormData({
        description: '',
        amount: '',
        stage: 'Consultation',
        paid: '',
        paidPercentage: '',
        imageUrl: '',
      });
    } catch (err) {
      console.error('Error saving order:', err);
      alert('Failed to save order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // For now, create a local preview URL
      // TODO: Upload to Google Drive and get the URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, imageUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAmountChange = (value: string) => {
    setFormData({ ...formData, amount: value });
    // Auto-calculate paid percentage if both amount and paid are set
    if (formData.paid && value) {
      const amount = parseFloat(value);
      const paid = parseFloat(formData.paid);
      if (amount > 0) {
        const percentage = Math.round((paid / amount) * 100);
        setFormData(prev => ({ ...prev, amount: value, paidPercentage: percentage.toString() }));
      }
    }
  };

  const handlePaidChange = (value: string) => {
    setFormData({ ...formData, paid: value });
    // Auto-calculate paid percentage
    if (formData.amount && value) {
      const amount = parseFloat(formData.amount);
      const paid = parseFloat(value);
      if (amount > 0) {
        const percentage = Math.round((paid / amount) * 100);
        setFormData(prev => ({ ...prev, paid: value, paidPercentage: percentage.toString() }));
      }
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl md:text-4xl font-serif text-primary mb-2">Orders</h1>
          <p className="text-sm md:text-base text-foreground/60">Manage orders and track progress</p>
        </div>
        <button
          onClick={handleAdd}
          className="flex items-center gap-2 bg-primary text-white px-4 md:px-6 py-2 md:py-3 rounded-xl hover:bg-primary/90 transition-all shadow-sm text-sm md:text-base"
        >
          <Plus className="w-4 h-4 md:w-5 md:h-5" />
          <span className="hidden sm:inline">Add Order</span>
          <span className="sm:hidden">Add</span>
        </button>
      </motion.div>

      {/* Search and Filters */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-foreground/40 w-5 h-5" />
          <input
            type="text"
            placeholder="Search orders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white/80 backdrop-blur-sm rounded-xl border border-primary/20 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
          />
        </div>

        {/* Filter Toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all ${
              showFilters || hasActiveFilters
                ? 'bg-primary/10 border-primary text-primary'
                : 'bg-white/80 border-primary/20 text-foreground/70 hover:bg-primary/5'
            }`}
          >
            <Filter className="w-4 h-4" />
            <span className="text-sm font-medium">Filters</span>
            {hasActiveFilters && (
              <span className="bg-primary text-white text-xs px-2 py-0.5 rounded-full">
                Active
              </span>
            )}
          </button>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-primary/20 bg-white/80 text-foreground/70 hover:bg-primary/5 transition-all text-sm"
            >
              <X className="w-4 h-4" />
              Clear
            </button>
          )}
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white/80 backdrop-blur-sm rounded-xl border border-primary/20 p-4 space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-2">
                  Stage
                </label>
                <select
                  value={filters.stage}
                  onChange={(e) => setFilters({ ...filters, stage: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-primary/20 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm"
                >
                  <option value="">All Stages</option>
                  {stages.map((stage) => (
                    <option key={stage} value={stage}>
                      {stage}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-2">
                  Client
                </label>
                <select
                  value={filters.clientId}
                  onChange={(e) => setFilters({ ...filters, clientId: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-primary/20 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm"
                >
                  <option value="">All Clients</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-2">
                  From Date
                </label>
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-primary/20 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-2">
                  To Date
                </label>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-primary/20 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm"
                />
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <span className="ml-3 text-foreground/60">Loading orders...</span>
        </div>
      ) : (
        <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm border border-primary/10 overflow-hidden">
          <div className="overflow-x-auto -mx-4 md:mx-0">
            <div className="inline-block min-w-full align-middle">
              <table className="w-full min-w-[800px]">
              <thead className="bg-primary/5">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground w-12"></th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Client</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Description</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Amount</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Paid</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Balance</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Stage</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Date</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary/10">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-6 py-12 text-center text-foreground/60">
                      No orders found. Add your first order to get started.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order, index) => (
                    <OrderRow
                      key={order.id}
                      order={order}
                      index={index}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                    />
                  ))
                )}
              </tbody>
            </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-2xl font-serif text-primary mb-6">
              {editingOrder ? 'Edit Order' : 'Add New Order'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-2">
                  Client *
                </label>
                <ClientSearchDropdown
                  clients={clients}
                  selectedClientId={selectedClient?.id || null}
                  onSelect={setSelectedClient}
                  placeholder="Select a client..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-primary/20 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  rows={3}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground/80 mb-2">
                    Amount (₦)
                  </label>
                  <input
                    type="number"
                    value={formData.amount}
                    onChange={(e) => handleAmountChange(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-primary/20 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground/80 mb-2">
                    Stage
                  </label>
                  <select
                    value={formData.stage}
                    onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-primary/20 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  >
                    {stages.map((stage) => (
                      <option key={stage} value={stage}>
                        {stage}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground/80 mb-2">
                    Paid Amount (₦)
                  </label>
                  <input
                    type="number"
                    value={formData.paid}
                    onChange={(e) => handlePaidChange(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-primary/20 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground/80 mb-2">
                    Paid Percentage (%)
                  </label>
                  <input
                    type="number"
                    value={formData.paidPercentage}
                    onChange={(e) => setFormData({ ...formData, paidPercentage: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-primary/20 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    placeholder="0"
                    min="0"
                    max="100"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-2">
                  Image
                </label>
                <div className="space-y-3">
                  <label className="flex items-center gap-2 px-4 py-3 rounded-xl border border-primary/20 cursor-pointer hover:bg-primary/5 transition-colors w-fit">
                    <Upload className="w-5 h-5 text-primary" />
                    <span className="text-sm text-foreground/70">Upload Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                  {formData.imageUrl && (
                    <div className="mt-2">
                      <img
                        src={formData.imageUrl}
                        alt="Preview"
                        className="max-w-xs h-auto rounded-xl border border-primary/20 max-h-48 object-contain"
                        onError={(e) => {
                          console.error('Image load error');
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-3 rounded-xl border border-primary/20 text-foreground hover:bg-primary/5 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !selectedClient}
                  className="flex-1 px-4 py-3 rounded-xl bg-primary text-white hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {editingOrder ? 'Updating...' : 'Adding...'}
                    </>
                  ) : (
                    editingOrder ? 'Update' : 'Add'
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
