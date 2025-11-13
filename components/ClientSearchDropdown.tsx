'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, Check } from 'lucide-react';
import { Client } from '@/lib/types';

interface ClientSearchDropdownProps {
  clients: Client[];
  selectedClientId: string | null;
  onSelect: (client: Client) => void;
  placeholder?: string;
}

export default function ClientSearchDropdown({
  clients,
  selectedClientId,
  onSelect,
  placeholder = 'Search clients...',
}: ClientSearchDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedClient = clients.find(c => c.id === selectedClientId);

  const filteredClients = clients.filter(
    (client) =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.contact.includes(searchTerm)
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (client: Client) => {
    onSelect(client);
    setIsOpen(false);
    setSearchTerm('');
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 rounded-xl border border-primary/20 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all text-left flex items-center justify-between"
      >
        <span className={selectedClient ? 'text-foreground' : 'text-foreground/50'}>
          {selectedClient ? selectedClient.name : placeholder}
        </span>
        <Search className="w-5 h-5 text-foreground/40" />
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white rounded-xl shadow-lg border border-primary/20 max-h-60 overflow-hidden">
          <div className="p-2 border-b border-primary/10">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-foreground/40 w-4 h-4" />
              <input
                type="text"
                placeholder="Search clients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-primary/20 focus:outline-none focus:ring-2 focus:ring-primary/30"
                autoFocus
              />
            </div>
          </div>
          <div className="overflow-y-auto max-h-48">
            {filteredClients.length === 0 ? (
              <div className="px-4 py-8 text-center text-foreground/60 text-sm">
                No clients found
              </div>
            ) : (
              filteredClients.map((client) => (
                <button
                  key={client.id}
                  type="button"
                  onClick={() => handleSelect(client)}
                  className="w-full px-4 py-3 text-left hover:bg-primary/5 transition-colors flex items-center justify-between"
                >
                  <div>
                    <div className="font-medium text-foreground">{client.name}</div>
                    <div className="text-sm text-foreground/60">{client.contact}</div>
                  </div>
                  {selectedClientId === client.id && (
                    <Check className="w-5 h-5 text-primary" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

