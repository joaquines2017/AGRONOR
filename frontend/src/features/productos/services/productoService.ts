import api from '../../../services/api';

export interface ProductoDTO {
  id: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
  id_marca: number;
  marca?: { id: number; nombre: string };
  modelo?: string;
  id_categoria: number;
  categoria?: { id: number; nombre: string };
  id_unidad_medida: number;
  unidad_medida?: { id: number; nombre: string; abreviatura: string; permite_decimales?: boolean };
  precio_costo: number;
  precio_venta: number;
  stock: number;
  stock_minimo: number;
  especificaciones?: Record<string, any>;
  url_imagen?: string | null;
  imagenes?: { id: number; url: string; orden: number }[];
  activo: boolean;
}

export const productoService = {
  async list(): Promise<ProductoDTO[]> {
    const { data } = await api.get('/productos');
    return data;
  },
  async create(payload: Partial<ProductoDTO>): Promise<ProductoDTO> {
    // Sanitizar: eliminar strings vacíos para evitar validaciones innecesarias (p. ej., url_imagen "")
    const clean: Record<string, any> = {};
    Object.entries(payload || {}).forEach(([k, v]) => {
      if (v === '') return; // omitir strings vacíos
      clean[k] = v;
    });
    const { data } = await api.post('/productos', clean);
    return data;
  },
  async update(id: number, payload: Partial<ProductoDTO>): Promise<ProductoDTO> {
    const clean: Record<string, any> = {};
    Object.entries(payload || {}).forEach(([k, v]) => {
      if (v === '') return;
      clean[k] = v;
    });
    const { data } = await api.put(`/productos/${id}`, clean);
    return data;
  },
  async remove(id: number): Promise<void> {
    await api.delete(`/productos/${id}`);
  },
  async uploadImage(id: number, file: File): Promise<{ url: string }> {
    const form = new FormData();
    form.append('imagen', file);
    const { data } = await api.post(`/productos/${id}/upload-image`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async uploadImages(id: number, files: File[]): Promise<{ imagenes: { id: number; url: string }[] }> {
    const form = new FormData();
    files.forEach((f) => form.append('imagenes', f));
    const { data } = await api.post(`/productos/${id}/upload-images`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async listImages(id: number): Promise<{ id: number; url: string; orden: number }[]> {
    const { data } = await api.get(`/productos/${id}/imagenes`);
    return data;
  },
  async deleteImage(id: number, idImagen: number): Promise<void> {
    await api.delete(`/productos/${id}/imagenes/${idImagen}`);
  },
  async reorderImages(id: number, ordenes: { id: number; orden: number }[]): Promise<void> {
    await api.patch(`/productos/${id}/imagenes/reordenar`, ordenes);
  },
  async setMainImage(id: number, idImagen: number): Promise<void> {
    await api.patch(`/productos/${id}/imagenes/${idImagen}/principal`);
  },
  async nextCode(): Promise<string> {
    const { data } = await api.get('/productos/siguiente-codigo');
    return data.codigo as string;
  }
};
