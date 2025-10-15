import api from '../../../services/api';
import { Cliente, CreateClienteDto, UpdateClienteDto } from '../types';

export const clienteService = {
  getAll: async (): Promise<Cliente[]> => {
    const { data } = await api.get('/clientes');
    return data;
  },

  getById: async (id: number): Promise<Cliente> => {
    const { data } = await api.get(`/clientes/${id}`);
    return data;
  },

  create: async (payload: CreateClienteDto): Promise<Cliente> => {
    const { data } = await api.post('/clientes', payload);
    return data;
  },

  update: async (id: number, payload: UpdateClienteDto): Promise<Cliente> => {
    const { data } = await api.put(`/clientes/${id}`, payload);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/clientes/${id}`);
  },

  buscar: async (termino: string): Promise<Cliente[]> => {
    const { data } = await api.get(`/clientes/buscar`, { params: { termino } });
    return data;
  },
};
