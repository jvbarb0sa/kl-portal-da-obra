import { describe, it, expect, beforeEach } from 'vitest';
import {
  hydrateClients, getStoreClients, getClient,
  addClient, updateClient, deleteClient,
} from '@/stores/clientStore';
import type { Client } from '@/types';

const mockClient: Client = {
  id: 'c1', name: 'João Silva', company: 'Construtora ABC',
  email: 'joao@abc.com', phone: '11999999999',
};

describe('clientStore', () => {
  beforeEach(() => {
    hydrateClients([]);
  });

  it('hydrates clients', () => {
    hydrateClients([mockClient]);
    expect(getStoreClients()).toHaveLength(1);
    expect(getClient('c1')?.name).toBe('João Silva');
  });

  it('adds a client', () => {
    const result = addClient({ name: 'Maria', company: 'XYZ', email: 'maria@xyz.com' });
    expect(result.id).toBeDefined();
    expect(getStoreClients()).toHaveLength(1);
  });

  it('updates a client', () => {
    hydrateClients([mockClient]);
    updateClient('c1', { company: 'Nova Empresa' });
    expect(getClient('c1')?.company).toBe('Nova Empresa');
  });

  it('deletes a client', () => {
    hydrateClients([mockClient]);
    deleteClient('c1');
    expect(getStoreClients()).toHaveLength(0);
  });

  it('getClient returns undefined for unknown id', () => {
    expect(getClient('unknown')).toBeUndefined();
  });

  it('handles 500 clients', () => {
    const clients = Array.from({ length: 500 }, (_, i) => ({
      ...mockClient, id: `c${i}`, name: `Client ${i}`,
    }));
    hydrateClients(clients);
    expect(getStoreClients()).toHaveLength(500);
    expect(getClient('c250')?.name).toBe('Client 250');
  });
});
