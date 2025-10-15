import api from '../../../services/api';

export interface Marca { id: number; nombre: string }
export interface Categoria { id: number; nombre: string }
export interface UnidadMedida { id: number; nombre: string; abreviatura: string; permite_decimales?: boolean }

export const catalogoProductoService = {
  async marcas(q?: string): Promise<Marca[]> {
    const { data } = await api.get('/catalogo/marcas', { params: q ? { q } : undefined });
    return data;
  },
  async crearMarca(payload: { nombre: string; descripcion?: string }): Promise<Marca> {
    const { data } = await api.post('/catalogo/marcas', payload);
    return data;
  },
  async actualizarMarca(id: number, payload: { nombre?: string; descripcion?: string }): Promise<Marca> {
    const { data } = await api.put(`/catalogo/marcas/${id}`, payload);
    return data;
  },
  async eliminarMarca(id: number): Promise<void> {
    await api.delete(`/catalogo/marcas/${id}`);
  },
  async categorias(q?: string): Promise<Categoria[]> {
    const { data } = await api.get('/catalogo/categorias', { params: q ? { q } : undefined });
    return data;
  },
  async crearCategoria(payload: { nombre: string; descripcion?: string }): Promise<Categoria> {
    const { data } = await api.post('/catalogo/categorias', payload);
    return data;
  },
  async actualizarCategoria(id: number, payload: { nombre?: string; descripcion?: string }): Promise<Categoria> {
    const { data } = await api.put(`/catalogo/categorias/${id}`, payload);
    return data;
  },
  async eliminarCategoria(id: number): Promise<void> {
    await api.delete(`/catalogo/categorias/${id}`);
  },
  async unidadesMedida(q?: string): Promise<UnidadMedida[]> {
    const { data } = await api.get('/catalogo/unidades-medida', { params: q ? { q } : undefined });
    return data;
  },
  async crearUnidad(payload: { nombre: string; abreviatura: string; permite_decimales?: boolean; descripcion?: string }): Promise<UnidadMedida> {
    const { data } = await api.post('/catalogo/unidades-medida', payload);
    return data;
  },
  async actualizarUnidad(id: number, payload: { nombre?: string; abreviatura?: string; permite_decimales?: boolean; descripcion?: string }): Promise<UnidadMedida> {
    const { data } = await api.put(`/catalogo/unidades-medida/${id}`, payload);
    return data;
  },
  async eliminarUnidad(id: number): Promise<void> {
    await api.delete(`/catalogo/unidades-medida/${id}`);
  },
};
