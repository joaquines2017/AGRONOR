import api from '../../../services/api';
import { Barrio } from '../types';

export const barrioService = {
  async list(): Promise<Barrio[]> {
    const { data } = await api.get('/barrios');
    return data;
  },
  async search(q: string, id_localidad?: number): Promise<Barrio[]> {
    const { data } = await api.get('/barrios/buscar', { params: { q, idLocalidad: id_localidad } });
    return data;
  },
  async create(payload: Partial<Barrio>) {
    const { data } = await api.post('/barrios', payload);
    return data;
  },
  async update(id: number, payload: Partial<Barrio>) {
    const { data } = await api.put(`/barrios/${id}`, payload);
    return data;
  },
  async remove(id: number) {
    await api.delete(`/barrios/${id}`);
  }
};
