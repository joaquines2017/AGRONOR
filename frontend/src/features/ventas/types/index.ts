export interface VentaItem {
  id_producto: number;
  nombre_producto?: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  iva_porcentaje?: number; // solo para presupuestos
}

export interface BaseDoc {
  id: number;
  numero: string;
  fecha: string; // YYYY-MM-DD
  id_cliente: number;
  cliente?: { id: number; razon_social?: string; nombres?: string; apellidos?: string };
  estado: string;
  subtotal: number;
  impuesto: number;
  total: number;
  notas?: string;
}

export interface Presupuesto extends BaseDoc {
  items?: VentaItem[];
}
export interface Pedido extends BaseDoc {
  items?: VentaItem[];
}

export interface CreatePresupuestoDto {
  fecha: string;
  id_cliente: number;
  validez_hasta?: string;
  notas?: string;
  descuento_tipo?: 'porcentaje' | 'monto';
  descuento_valor?: number;
  items: Array<{ id_producto: number; cantidad: number; precio_unitario: number; iva_porcentaje?: number }>;
}

export interface UpdatePresupuestoDto extends Partial<CreatePresupuestoDto> {
  estado?: 'borrador' | 'enviado' | 'aceptado' | 'rechazado' | 'vencido';
}

export interface CreatePedidoDto {
  fecha: string;
  id_cliente: number;
  notas?: string;
  items: Array<{ id_producto: number; cantidad: number; precio_unitario: number }>;
}

export interface UpdatePedidoDto extends Partial<CreatePedidoDto> {
  estado?: 'borrador' | 'confirmado' | 'preparacion' | 'entregado' | 'cerrado' | 'cancelado';
}
