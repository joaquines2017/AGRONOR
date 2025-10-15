import { Request, Response } from 'express';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { CreateClienteDto, UpdateClienteDto } from '../dtos/cliente.dto';
import { ClienteService } from '../services/cliente.service';

export class ClienteController {
    private clienteService: ClienteService;

    constructor() {
        this.clienteService = new ClienteService();
    }

    async crear(req: Request, res: Response): Promise<void> {
        try {
            const createClienteDto = plainToClass(CreateClienteDto, req.body);
            const errores = await validate(createClienteDto);

            if (errores.length > 0) {
                res.status(400).json({ errores: errores.map(error => error.constraints) });
                return;
            }

            const cliente = await this.clienteService.crear(createClienteDto);
            res.status(201).json(cliente);
        } catch (error) {
            if (error.message.includes('Ya existe')) {
                res.status(409).json({ message: error.message });
                return;
            }
            res.status(500).json({ message: 'Error al crear el cliente' });
        }
    }

    async obtenerTodos(_req: Request, res: Response): Promise<void> {
        try {
            const clientes = await this.clienteService.encontrarTodos();
            res.json(clientes);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener los clientes' });
        }
    }

    async obtenerPorId(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);
            const cliente = await this.clienteService.encontrarPorId(id);
            res.json(cliente);
        } catch (error) {
            if (error.message === 'Cliente no encontrado') {
                res.status(404).json({ message: error.message });
                return;
            }
            res.status(500).json({ message: 'Error al obtener el cliente' });
        }
    }

    async actualizar(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);
            const updateClienteDto = plainToClass(UpdateClienteDto, req.body);
            const errores = await validate(updateClienteDto);

            if (errores.length > 0) {
                res.status(400).json({ errores: errores.map(error => error.constraints) });
                return;
            }

            const cliente = await this.clienteService.actualizar(id, updateClienteDto);
            res.json(cliente);
        } catch (error) {
            if (error.message === 'Cliente no encontrado') {
                res.status(404).json({ message: error.message });
                return;
            }
            if (error.message.includes('Ya existe')) {
                res.status(409).json({ message: error.message });
                return;
            }
            res.status(500).json({ message: 'Error al actualizar el cliente' });
        }
    }

    async eliminar(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);
            await this.clienteService.eliminar(id);
            res.status(204).send();
        } catch (error) {
            if (error.message === 'Cliente no encontrado') {
                res.status(404).json({ message: error.message });
                return;
            }
            res.status(500).json({ message: 'Error al eliminar el cliente' });
        }
    }

    async actualizarLimiteCredito(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);
            const { limite } = req.body;

            if (typeof limite !== 'number' || limite < 0) {
                res.status(400).json({ message: 'El límite de crédito debe ser un número positivo' });
                return;
            }

            const cliente = await this.clienteService.actualizarLimiteCredito(id, limite);
            res.json(cliente);
        } catch (error) {
            if (error.message === 'Cliente no encontrado') {
                res.status(404).json({ message: error.message });
                return;
            }
            res.status(500).json({ message: 'Error al actualizar el límite de crédito' });
        }
    }

    async buscar(req: Request, res: Response): Promise<void> {
        try {
            const { termino } = req.query;

            if (typeof termino !== 'string') {
                res.status(400).json({ message: 'El término de búsqueda es requerido' });
                return;
            }

            const clientes = await this.clienteService.buscarClientes(termino);
            res.json(clientes);
        } catch (error) {
            res.status(500).json({ message: 'Error al buscar clientes' });
        }
    }

    async obtenerPorLocalidad(req: Request, res: Response): Promise<void> {
        try {
            const idLocalidad = parseInt(req.params.idLocalidad);
            const clientes = await this.clienteService.encontrarPorLocalidad(idLocalidad);
            res.json(clientes);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener clientes por localidad' });
        }
    }

    async obtenerPorProvincia(req: Request, res: Response): Promise<void> {
        try {
            const idProvincia = parseInt(req.params.idProvincia);
            const clientes = await this.clienteService.encontrarPorProvincia(idProvincia);
            res.json(clientes);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener clientes por provincia' });
        }
    }
}