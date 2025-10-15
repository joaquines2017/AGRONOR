import api from '../../../services/api';

export interface DashboardStats {
  totales: {
    productos: number;
    clientes: number;
    pedidos: number;
    presupuestos: number;
    ventasMes: number;
    ventasAnio: number;
    pedidosMes: number;
    presupuestosPendientes: number;
    productosStockBajo: number;
  };
  pedidosPorEstado: {
    pendientes: number;
    enProceso: number;
    entregados: number;
    cancelados: number;
  };
  ventasUltimos30Dias: Array<{
    fecha: string;
    total: number;
  }>;
  ventasPorMes: Array<{
    mes: string;
    ventas: number;
    pedidos: number;
  }>;
  topProductos: Array<{
    id: number;
    codigo: string;
    nombre: string;
    cantidad: number;
    total: number;
  }>;
  topClientes: Array<{
    id: number;
    nombre: string;
    totalCompras: number;
    cantidadPedidos: number;
  }>;
}

export interface ActividadReciente {
  pedidos: Array<{
    id: number;
    numero: string;
    fecha: string;
    cliente: string;
    total: number;
    estado: string;
  }>;
  presupuestos: Array<{
    id: number;
    numero: string;
    fecha: string;
    cliente: string;
    total: number;
    estado: string;
  }>;
}

class DashboardService {
  async obtenerEstadisticas(): Promise<DashboardStats> {
    const response = await api.get('/dashboard/estadisticas');
    return response.data;
  }

  async obtenerActividadReciente(): Promise<ActividadReciente> {
    const response = await api.get('/dashboard/actividad');
    return response.data;
  }
}

export const dashboardService = new DashboardService();
