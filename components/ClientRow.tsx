'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Edit, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { Client } from '@/lib/types';

interface ClientRowProps {
  client: Client;
  index: number;
  onEdit: (client: Client) => void;
  onDelete: (id: string) => void;
}

export default function ClientRow({ client, index, onEdit, onDelete }: ClientRowProps) {
  const [isExpanded, setIsExpanded] = useState(false);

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
        <td className="px-6 py-4 text-foreground font-medium">{client.name}</td>
        <td className="px-6 py-4 text-foreground/70">{client.contact}</td>
        <td className="px-6 py-4 text-foreground/60 text-sm max-w-xs truncate">
          {client.measurements || '-'}
        </td>
        <td className="px-6 py-4 text-foreground/60 text-sm max-w-xs truncate">
          {client.notes || '-'}
        </td>
        <td className="px-6 py-4 text-foreground/70">{client.ordersCount || 0}</td>
        <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => onEdit(client)}
              className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(client.id)}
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
            <td colSpan={7} className="px-6 py-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Contact Information</h4>
                  <p className="text-sm text-foreground/70">{client.contact}</p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Measurements</h4>
                  <p className="text-sm text-foreground/70 whitespace-pre-wrap">
                    {client.measurements || 'No measurements recorded'}
                  </p>
                </div>
                <div className="md:col-span-2">
                  <h4 className="text-sm font-semibold text-foreground mb-2">Notes</h4>
                  <p className="text-sm text-foreground/70 whitespace-pre-wrap">
                    {client.notes || 'No notes'}
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Created</h4>
                  <p className="text-sm text-foreground/70">
                    {new Date(client.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Total Orders</h4>
                  <p className="text-sm text-foreground/70">{client.ordersCount || 0}</p>
                </div>
              </div>
            </td>
          </motion.tr>
        )}
      </AnimatePresence>
    </>
  );
}

