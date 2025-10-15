import api from '../../../services/api';
import { User, CreateUserDto, UpdateUserDto, Role } from '../types';

export const userService = {
    getAll: async (): Promise<User[]> => {
        const response = await api.get('/usuarios');
        return response.data;
    },

    getById: async (id: number): Promise<User> => {
        const response = await api.get(`/usuarios/${id}`);
        return response.data;
    },

    create: async (user: CreateUserDto): Promise<User> => {
        const response = await api.post('/usuarios', user);
        return response.data;
    },

    update: async (id: number, user: UpdateUserDto): Promise<User> => {
        const response = await api.put(`/usuarios/${id}`, user);
        return response.data;
    },

    delete: async (id: number): Promise<void> => {
        await api.delete(`/usuarios/${id}`);
    },

    getRoles: async (): Promise<Role[]> => {
        const response = await api.get('/roles');
        return response.data;
    }
};