import api from '../../../services/api';

export type TipoMovimiento = 'ENTRADA' | 'SALIDA' | 'AJUSTE';

export interface MovimientoStockDTO {
  id: number;
  id_producto: number;
  producto?: { id: number; nombre: string; codigo: string };
  tipo: TipoMovimiento;
  cantidad: number;
  stock_anterior: number;
  stock_nuevo: number;
  motivo?: string;
  referencia?: string;
  creado_por?: string;
  fecha_creacion: string;
}

export const stockService = {
  async listar(params?: { q?: string; desde?: string; hasta?: string; page?: number; pageSize?: number; all?: boolean }): Promise<{ data: MovimientoStockDTO[]; total: number }> {
    const query: any = {};
    if (params?.q) query.q = params.q;
    if (params?.desde) query.desde = params.desde;
    if (params?.hasta) query.hasta = params.hasta;
    if (typeof params?.page === 'number') query.page = params.page;
    if (typeof params?.pageSize === 'number') query.pageSize = params.pageSize;
    if (typeof params?.all === 'boolean') query.all = params.all;
    const { data } = await api.get('/stock/movimientos', { params: Object.keys(query).length ? query : undefined });
    return data as { data: MovimientoStockDTO[]; total: number };
  },
  async crear(payload: { id_producto: number; tipo: TipoMovimiento; cantidad: number; motivo?: string; referencia?: string }): Promise<MovimientoStockDTO> {
    const { data } = await api.post('/stock/movimientos', payload);
    return data;
  }
};
