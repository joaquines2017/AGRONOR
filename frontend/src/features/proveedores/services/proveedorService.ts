import api from '../../../services/api';

export interface ProveedorDTO {
  id: number;
  razon_social: string;
  cuit?: string | null;
  contacto?: string | null;
  correo?: string | null;
  telefono?: string | null;
  direccion?: string | null;
  activo: boolean;
}

export const proveedorService = {
  async list(estado: 'activos'|'inactivos'|'all' = 'activos'): Promise<ProveedorDTO[]> { const { data } = await api.get('/proveedores', { params: { estado } }); return data; },
  async create(payload: Partial<ProveedorDTO>): Promise<ProveedorDTO> { const { data } = await api.post('/proveedores', payload); return data; },
  async update(id: number, payload: Partial<ProveedorDTO>): Promise<ProveedorDTO> { const { data } = await api.put(`/proveedores/${id}`, payload); return data; },
  async remove(id: number): Promise<void> { await api.delete(`/proveedores/${id}`); },
  async search(q: string): Promise<ProveedorDTO[]> { const { data } = await api.get('/proveedores/buscar', { params: { q } }); return data; },
};
