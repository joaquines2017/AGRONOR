export interface Pais {
  id: number;
  nombre: string;
}

export interface Provincia {
  id: number;
  id_pais: number;
  nombre: string;
  pais?: Pais;
}

export interface Localidad {
  id: number;
  id_provincia: number;
  nombre: string;
  provincia?: Provincia;
  codigo_postal?: string;
  activo?: boolean;
}

export interface Barrio {
  id: number;
  id_localidad: number;
  nombre: string;
  localidad?: Localidad;
  observaciones?: string;
  activo?: boolean;
}

export interface TipoDocumento {
  id: number;
  nombre: string;
  abreviatura?: string;
}

export interface Cliente {
  id: number;
  razon_social?: string;
  id_tipo_documento: number;
  tipo_documento?: TipoDocumento;
  numero_documento: string;
  nombres?: string;
  apellidos?: string;
  correo?: string;
  telefono?: string;
  cuit_cuil?: string;
  tipo_domicilio?: 'personal' | 'comercial';
  id_pais: number;
  pais?: Pais;
  id_provincia: number;
  provincia?: Provincia;
  id_localidad: number;
  localidad?: Localidad;
  id_barrio?: number | null;
  barrio?: Barrio | null;
  barrio_texto?: string | null;
  direccion: string;
  calle?: string;
  numero?: string;
  piso?: string;
  depto?: string;
  entre_calles?: string;
  referencia?: string;
  codigo_postal?: string;
  latitud?: number | null;
  longitud?: number | null;
  limite_credito: number;
  activo: boolean;
  fecha_creacion?: string;
  fecha_actualizacion?: string;
}

export type CreateClienteDto = Omit<Cliente, 'id' | 'activo' | 'fecha_creacion' | 'fecha_actualizacion' | 'pais' | 'provincia' | 'localidad' | 'barrio' | 'tipo_documento'> & { activo?: boolean };
export type UpdateClienteDto = Partial<CreateClienteDto>;
