import api from '../../../services/api';
import { Pais, Provincia, Localidad, Barrio, TipoDocumento } from '../types';

export const catalogoService = {
  getPaises: async (): Promise<Pais[]> => {
    const { data } = await api.get('/catalogo/paises');
    return data;
  },
  getProvincias: async (idPais?: number, q?: string): Promise<Provincia[]> => {
    const params: any = {};
    if (idPais) params.idPais = idPais;
    if (q) params.q = q;
    const { data } = await api.get('/catalogo/provincias', { params });
    return data;
  },
  getLocalidades: async (idProvincia?: number, q?: string): Promise<Localidad[]> => {
    const params: any = {};
    if (idProvincia) params.idProvincia = idProvincia;
    if (q) params.q = q;
    const { data } = await api.get('/catalogo/localidades', { params });
    return data;
  },
  getBarrios: async (idLocalidad?: number, q?: string): Promise<Barrio[]> => {
    const params: any = {};
    if (idLocalidad) params.idLocalidad = idLocalidad;
    if (q) params.q = q;
    const { data } = await api.get('/catalogo/barrios', { params });
    return data;
  },
  getTiposDocumento: async (): Promise<TipoDocumento[]> => {
    const { data } = await api.get('/catalogo/tipos-documento');
    return data;
  },
};
