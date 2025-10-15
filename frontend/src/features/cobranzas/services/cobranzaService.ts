import api from '../../../services/api';
import { Cobranza, CreatePagoDto, PagoCobranza } from '../types';

export const cobranzaService = {
  list: async (): Promise<Cobranza[]> => {
    const { data } = await api.get<Cobranza[]>('/cobranzas');
    return data;
  },

  getById: async (id: number): Promise<Cobranza> => {
    const { data } = await api.get<Cobranza>(`/cobranzas/${id}`);
    return data;
  },

  registrarPago: async (id_cobranza: number, pago: CreatePagoDto): Promise<PagoCobranza> => {
    const { data } = await api.post<PagoCobranza>(`/cobranzas/${id_cobranza}/pagos`, pago);
    return data;
  },

  obtenerPagos: async (id_cobranza: number): Promise<PagoCobranza[]> => {
    const { data } = await api.get<PagoCobranza[]>(`/cobranzas/${id_cobranza}/pagos`);
    return data;
  },

  actualizarFechaCobro: async (id: number, fecha_cobro: string): Promise<Cobranza> => {
    const { data } = await api.patch<Cobranza>(`/cobranzas/${id}`, { fecha_cobro });
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/cobranzas/${id}`);
  },

  verificarVencimiento: async (id: number): Promise<{ vencida: boolean; diasVencidos: number }> => {
    const { data } = await api.get<{ vencida: boolean; diasVencidos: number }>(`/cobranzas/${id}/vencimiento`);
    return data;
  },

  aplicarRecargo: async (id: number, porcentaje: number): Promise<Cobranza> => {
    const { data } = await api.post<Cobranza>(`/cobranzas/${id}/recargo`, { porcentaje });
    return data;
  },

  obtenerVencidas: async (): Promise<Cobranza[]> => {
    const { data } = await api.get<Cobranza[]>('/cobranzas/vencidas/lista');
    return data;
  },
};

