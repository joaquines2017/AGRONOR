import api from '../../../services/api';
import { Role } from '../types';

export const roleService = {
    getAll: async (): Promise<Role[]> => {
        const response = await api.get('/roles');
        return response.data;
    },

    getById: async (id: number): Promise<Role> => {
        const response = await api.get(`/roles/${id}`);
        return response.data;
    },

    create: async (role: Partial<Role>): Promise<Role> => {
        const response = await api.post('/roles', role);
        return response.data;
    },

    update: async (id: number, role: Partial<Role>): Promise<Role> => {
        const response = await api.put(`/roles/${id}`, role);
        return response.data;
    },

    delete: async (id: number): Promise<void> => {
        await api.delete(`/roles/${id}`);
    }
};