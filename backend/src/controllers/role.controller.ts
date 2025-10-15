import { Request, Response } from 'express';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { RoleService } from '../services/role.service';
import { CreateRoleDto, UpdateRoleDto } from '../dtos/role.dto';

export class RoleController {
    private roleService: RoleService;

    constructor() {
        this.roleService = new RoleService();
    }

    async crear(req: Request, res: Response): Promise<void> {
        try {
            const createRoleDto = plainToClass(CreateRoleDto, req.body);
            const errores = await validate(createRoleDto);

            if (errores.length > 0) {
                res.status(400).json({ errores: errores.map(error => error.constraints) });
                return;
            }

            const role = await this.roleService.crear(createRoleDto);
            res.status(201).json(role);
        } catch (error) {
            if (error.message.includes('Ya existe')) {
                res.status(409).json({ message: error.message });
                return;
            }
            res.status(500).json({ message: 'Error al crear el rol' });
        }
    }

    async obtenerTodos(_req: Request, res: Response): Promise<void> {
        try {
            const roles = await this.roleService.encontrarTodos();
            // Los permisos ya vienen como objeto desde JSONB, no necesitan transformación
            res.json(roles);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener los roles' });
        }
    }

    async obtenerPorId(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);
            const role = await this.roleService.encontrarPorId(id);
            // Los permisos ya vienen como objeto desde JSONB, no necesitan transformación
            res.json(role);
        } catch (error) {
            if (error.message === 'Rol no encontrado') {
                res.status(404).json({ message: error.message });
                return;
            }
            res.status(500).json({ message: 'Error al obtener el rol' });
        }
    }

    async actualizar(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);
            const updateRoleDto = plainToClass(UpdateRoleDto, req.body);
            const errores = await validate(updateRoleDto);

            if (errores.length > 0) {
                res.status(400).json({ errores: errores.map(error => error.constraints) });
                return;
            }

            const role = await this.roleService.actualizar(id, updateRoleDto);
            res.json(role);
        } catch (error) {
            if (error.message === 'Rol no encontrado') {
                res.status(404).json({ message: error.message });
                return;
            }
            if (error.message.includes('Ya existe')) {
                res.status(409).json({ message: error.message });
                return;
            }
            res.status(500).json({ message: 'Error al actualizar el rol' });
        }
    }

    async eliminar(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);
            await this.roleService.eliminar(id);
            res.status(204).send();
        } catch (error) {
            if (error.message === 'Rol no encontrado') {
                res.status(404).json({ message: error.message });
                return;
            }
            res.status(500).json({ message: 'Error al eliminar el rol' });
        }
    }
}