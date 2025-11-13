'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ShoppingBag, 
  DollarSign, 
  TrendingUp, 
  Clock,
  ArrowUpRight,
  Loader2,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Order } from '@/lib/types';

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.4 },
  }),
};

export default function DashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [summary, setSummary] = useState({
    totalOrders: 0,
    totalIncome: 0,
    totalExpenses: 0,
    netProfit: 0,
    pendingBalances: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [ordersRes, financesRes] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/finances'),
      ]);

      if (!ordersRes.ok || !financesRes.ok) {
        throw new Error('Failed to load data');
      }

      const ordersData = await ordersRes.json();
      const financesData = await financesRes.json();

      setOrders(ordersData);
      setSummary({
        totalOrders: ordersData.length,
        totalIncome: financesData.totalIncome,
        totalExpenses: financesData.totalExpenses,
        netProfit: financesData.netProfit,
        pendingBalances: financesData.pendingBalances,
      });
    } catch (err) {
      console.error('Error loading dashboard data:', err);
      setError('Failed to load dashboard data. Please check your Google Sheets connection.');
    } finally {
      setLoading(false);
    }
  };

  // Calculate order stages distribution
  const stageOptions = ['Consultation', 'Sewing', 'Done'];
  const orderStages = stageOptions.map(stage => ({
    stage,
    count: orders.filter(o => o.stage === stage).length,
  })).filter(s => s.count > 0);

  // Calculate monthly data (last 6 months)
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - i));
    const monthName = date.toLocaleDateString('en-US', { month: 'short' });
    
    const monthOrders = orders.filter(o => {
      const orderDate = new Date(o.createdAt);
      return orderDate.getMonth() === date.getMonth() && 
             orderDate.getFullYear() === date.getFullYear();
    });
    
    // Income is only paid amounts, not total order amounts
    const income = monthOrders.reduce((sum, o) => sum + (o.paid || 0), 0);
    
    return { month: monthName, income, expenses: 0 }; // Expenses would need separate calculation
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-foreground/60">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-3xl md:text-4xl font-serif text-primary mb-2">Dashboard</h1>
        <p className="text-sm md:text-base text-foreground/60">Overview of your business</p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {[
          {
            title: 'Total Orders',
            value: summary.totalOrders,
            icon: ShoppingBag,
            color: 'text-primary',
            bgColor: 'bg-primary/10',
          },
          {
            title: 'Total Income',
            value: `₦${(summary.totalIncome / 1000).toFixed(0)}k`,
            icon: DollarSign,
            color: 'text-green-600',
            bgColor: 'bg-green-50',
            subtitle: 'Paid amounts only',
          },
          {
            title: 'Net Profit',
            value: `₦${(summary.netProfit / 1000).toFixed(0)}k`,
            icon: TrendingUp,
            color: 'text-secondary',
            bgColor: 'bg-secondary/10',
          },
          {
            title: 'Pending Balances',
            value: `₦${(summary.pendingBalances / 1000).toFixed(0)}k`,
            icon: Clock,
            color: 'text-orange-600',
            bgColor: 'bg-orange-50',
          },
        ].map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              custom={index}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-sm border border-primary/10 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${card.bgColor}`}>
                  <Icon className={`w-6 h-6 ${card.color}`} />
                </div>
              </div>
              <h3 className="text-2xl font-semibold text-foreground mb-1">
                {card.value}
              </h3>
              <p className="text-sm text-foreground/60">{card.title}</p>
              {card.subtitle && (
                <p className="text-xs text-foreground/40 mt-1">{card.subtitle}</p>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {monthlyData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-sm border border-primary/10"
          >
            <h2 className="text-xl font-serif text-foreground mb-6">Income vs Expenses</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#C8B39B" opacity={0.2} />
                <XAxis dataKey="month" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #C8B39B',
                    borderRadius: '8px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="income"
                  stroke="#7EBADA"
                  strokeWidth={2}
                  name="Income"
                />
                <Line
                  type="monotone"
                  dataKey="expenses"
                  stroke="#C8B39B"
                  strokeWidth={2}
                  name="Expenses"
                />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {orderStages.length > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-sm border border-primary/10"
          >
            <h2 className="text-xl font-serif text-foreground mb-6">Orders by Stage</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={orderStages}>
                <CartesianGrid strokeDasharray="3 3" stroke="#C8B39B" opacity={0.2} />
                <XAxis dataKey="stage" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #C8B39B',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="count" fill="#C8B39B" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}
      </div>

      {orders.length === 0 && (
        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-8 text-center border border-primary/10">
          <p className="text-foreground/60">No data available. Start by adding clients and orders.</p>
        </div>
      )}
    </div>
  );
}
