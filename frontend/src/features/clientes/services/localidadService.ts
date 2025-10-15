import api from '../../../services/api';
import { Localidad } from '../types';

export const localidadService = {
  async list(): Promise<Localidad[]> {
    const { data } = await api.get('/localidades');
    return data;
  },
  async search(q: string, id_provincia?: number): Promise<Localidad[]> {
    const { data } = await api.get('/localidades/buscar', { params: { q, idProvincia: id_provincia } });
    return data;
  },
  async create(payload: Partial<Localidad>) {
    const { data } = await api.post('/localidades', payload);
    return data;
  },
  async update(id: number, payload: Partial<Localidad>) {
    const { data } = await api.put(`/localidades/${id}`, payload);
    return data;
  },
  async remove(id: number) {
    await api.delete(`/localidades/${id}`);
  }
};
