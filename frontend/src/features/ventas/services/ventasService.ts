import api from '../../../services/api';
import { Presupuesto, Pedido, CreatePresupuestoDto, UpdatePresupuestoDto, CreatePedidoDto, UpdatePedidoDto } from '../types';

export const ventasService = {
  // Presupuestos
  listarPresupuestos: async (): Promise<Presupuesto[]> => {
    const { data } = await api.get('/presupuestos');
    return data;
  },
  crearPresupuesto: async (dto: CreatePresupuestoDto): Promise<Presupuesto> => {
    const { data } = await api.post('/presupuestos', dto);
    return data;
  },
  actualizarPresupuesto: async (id: number, dto: UpdatePresupuestoDto): Promise<Presupuesto> => {
    const { data } = await api.put(`/presupuestos/${id}`, dto);
    return data;
  },
  eliminarPresupuesto: async (id: number): Promise<void> => {
    await api.delete(`/presupuestos/${id}`);
  },
  obtenerPresupuesto: async (id: number): Promise<Presupuesto> => {
    const { data } = await api.get(`/presupuestos/${id}`);
    return data;
  },
  convertirPresupuesto: async (id: number): Promise<{ pedidoId: number } | any> => {
    const { data } = await api.post(`/presupuestos/${id}/convertir`);
    return data;
  },

  // Pedidos
  listarPedidos: async (): Promise<Pedido[]> => {
    const { data } = await api.get('/pedidos');
    return data;
  },
  crearPedido: async (dto: CreatePedidoDto): Promise<Pedido> => {
    const { data } = await api.post('/pedidos', dto);
    return data;
  },
  actualizarPedido: async (id: number, dto: UpdatePedidoDto): Promise<Pedido> => {
    const { data } = await api.put(`/pedidos/${id}`, dto);
    return data;
  },
  eliminarPedido: async (id: number): Promise<void> => {
    await api.delete(`/pedidos/${id}`);
  },
  obtenerPedido: async (id: number): Promise<Pedido> => {
    const { data } = await api.get(`/pedidos/${id}`);
    return data;
  },
};
