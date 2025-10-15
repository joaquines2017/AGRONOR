import api from './api';

interface LoginCredentials {
  nombre_usuario: string;
  clave: string;
}

// Backend returns { token, usuario: { ... } }
interface BackendLoginResponse {
  token: string;
  usuario: {
    id: number;
    nombre_usuario: string;
    nombres: string;
    apellidos: string;
    correo: string;
    id_rol: number;
  };
}

// Frontend expects { token, user }
interface FrontendLoginResponse {
  token: string;
  user: BackendLoginResponse['usuario'];
}

export const authService = {
  login: async (credentials: LoginCredentials): Promise<FrontendLoginResponse> => {
    try {
      const response = await api.post<BackendLoginResponse>('/auth/login', credentials);
      const { token, usuario } = response.data;
      return { token, user: usuario };
    } catch (error) {
      // Optional: console error only in dev
      throw error;
    }
  },

  verificarToken: async () => {
    const response = await api.get('/api/auth/verificar');
    return response.data;
  }
};