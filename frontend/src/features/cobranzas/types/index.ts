export interface PagoCobranza {
  id: number;
  id_cobranza: number;
  monto: number;
  fecha_pago: string;
  metodo_pago: string;
  referencia?: string;
  notas?: string;
  fecha_registro: string;
}

export interface Cobranza {
  id: number;
  id_pedido: number;
  pedido?: {
    id: number;
    numero: string;
    fecha: string;
    cliente?: {
      id: number;
      razon_social?: string;
      nombres?: string;
      apellidos?: string;
    };
  };
  monto_total: number;
  monto_pagado: number;
  monto_pendiente: number;
  estado: 'pendiente' | 'parcial' | 'completado';
  fecha_creacion: string;
  fecha_cobro?: string; // Fecha estimada o planificada de cobro
  recargo_porcentaje: number;
  recargo_monto: number;
  recargo_aplicado: boolean;
  pagos?: PagoCobranza[];
}

export interface CreatePagoDto {
  monto: number;
  metodo_pago: string;
  referencia?: string;
  notas?: string;
}
