'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Edit, Trash2, ChevronDown, ChevronUp, Download } from 'lucide-react';
import { Order } from '@/lib/types';
import { generateInvoice } from '@/lib/pdf';

interface OrderRowProps {
  order: Order;
  index: number;
  onEdit: (order: Order) => void;
  onDelete: (id: string) => void;
}

export default function OrderRow({ order, index, onEdit, onDelete }: OrderRowProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const balance = order.amount - (order.paid || 0);

  const handleGenerateInvoice = async () => {
    try {
      const pdfBytes = await generateInvoice(order, order.clientName);
      const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${order.id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error generating invoice:', error);
      alert('Failed to generate invoice');
    }
  };

  return (
    <>
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.05 }}
        className="hover:bg-primary/5 transition-colors cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <td className="px-6 py-4">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            className="p-1 hover:bg-primary/10 rounded transition-colors"
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 text-primary" />
            ) : (
              <ChevronDown className="w-4 h-4 text-primary" />
            )}
          </button>
        </td>
        <td className="px-6 py-4 text-foreground font-medium">{order.clientName}</td>
        <td className="px-6 py-4 text-foreground/70 max-w-xs truncate">{order.description}</td>
        <td className="px-6 py-4 text-foreground font-semibold">
          ₦{order.amount.toLocaleString()}
        </td>
        <td className="px-6 py-4">
          <div className="flex flex-col">
            <span className="text-foreground font-medium">
              ₦{(order.paid || 0).toLocaleString()}
            </span>
            <span className="text-xs text-foreground/60">
              {order.paidPercentage || 0}%
            </span>
          </div>
        </td>
        <td className="px-6 py-4 text-foreground font-semibold">
          ₦{balance.toLocaleString()}
        </td>
        <td className="px-6 py-4">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary/10 text-primary">
            {order.stage}
          </span>
        </td>
        <td className="px-6 py-4 text-foreground/60 text-sm">
          {new Date(order.createdAt).toLocaleDateString()}
        </td>
        <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={handleGenerateInvoice}
              className="p-2 text-secondary hover:bg-secondary/10 rounded-lg transition-colors"
              title="Generate Invoice"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={() => onEdit(order)}
              className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(order.id)}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </td>
      </motion.tr>
      <AnimatePresence>
        {isExpanded && (
          <motion.tr
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-primary/5"
          >
            <td colSpan={9} className="px-6 py-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Client</h4>
                  <p className="text-sm text-foreground/70">{order.clientName}</p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Order ID</h4>
                  <p className="text-sm text-foreground/70">{order.id}</p>
                </div>
                <div className="md:col-span-2">
                  <h4 className="text-sm font-semibold text-foreground mb-2">Description</h4>
                  <p className="text-sm text-foreground/70 whitespace-pre-wrap">{order.description}</p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Amount</h4>
                  <p className="text-sm text-foreground/70">₦{order.amount.toLocaleString()}</p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Paid</h4>
                  <p className="text-sm text-foreground/70">
                    ₦{(order.paid || 0).toLocaleString()} ({order.paidPercentage || 0}%)
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Balance</h4>
                  <p className="text-sm text-foreground/70 font-semibold">₦{balance.toLocaleString()}</p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Stage</h4>
                  <p className="text-sm text-foreground/70">{order.stage}</p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Created</h4>
                  <p className="text-sm text-foreground/70">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Last Updated</h4>
                  <p className="text-sm text-foreground/70">
                    {new Date(order.updatedAt).toLocaleDateString()}
                  </p>
                </div>
                {order.imageUrl && (
                  <div className="md:col-span-2">
                    <h4 className="text-sm font-semibold text-foreground mb-2">Image</h4>
                    <div className="mt-2">
                      <img
                        src={order.imageUrl}
                        alt={order.description}
                        className="w-full max-w-md h-auto rounded-xl border border-primary/20 max-h-96 object-contain"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          const parent = target.parentElement;
                          if (parent) {
                            parent.innerHTML = '<p class="text-sm text-foreground/60">Image not available</p>';
                          }
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </td>
          </motion.tr>
        )}
      </AnimatePresence>
    </>
  );
}

