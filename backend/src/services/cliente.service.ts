import { Repository, ILike, Not } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Cliente } from '../entities/cliente.entity';
import { CreateClienteDto, UpdateClienteDto } from '../dtos/cliente.dto';
import { IClienteService } from '../interfaces/cliente.service.interface';

export class ClienteService implements IClienteService {
    private clienteRepository: Repository<Cliente>;

    constructor() {
        this.clienteRepository = AppDataSource.getRepository(Cliente);
    }

    async crear(createClienteDto: CreateClienteDto): Promise<Cliente> {
        // Verificar si ya existe un cliente con el mismo documento
        const existeCliente = await this.clienteRepository.findOne({
            where: {
                id_tipo_documento: createClienteDto.id_tipo_documento,
                numero_documento: createClienteDto.numero_documento
            }
        });

        if (existeCliente) {
            throw new Error('Ya existe un cliente con ese número de documento');
        }

        // Verificar CUIT/CUIL único si se proporciona
        if (createClienteDto.cuit_cuil) {
            const existeCuit = await this.clienteRepository.findOne({
                where: { cuit_cuil: createClienteDto.cuit_cuil }
            });
            if (existeCuit) {
                throw new Error('Ya existe un cliente con ese CUIT/CUIL');
            }
        }

        // Construir dirección si no se envía
        if (!createClienteDto.direccion) {
            const linea = [createClienteDto.calle, createClienteDto.numero].filter(Boolean).join(' ').trim();
            const pisoDepto = [createClienteDto.piso ? `Piso ${createClienteDto.piso}` : '', createClienteDto.depto ? `Depto ${createClienteDto.depto}` : ''].filter(Boolean).join(' ');
            createClienteDto.direccion = [linea, pisoDepto].filter(Boolean).join(', ');
        }

        const cliente = this.clienteRepository.create(createClienteDto);
        return this.clienteRepository.save(cliente);
    }

    async encontrarTodos(): Promise<Cliente[]> {
        return this.clienteRepository.find({
            where: { activo: true },
            relations: ['tipo_documento', 'pais', 'provincia', 'localidad', 'barrio']
        });
    }

    async encontrarPorId(id: number): Promise<Cliente> {
        const cliente = await this.clienteRepository.findOne({
            where: { id },
            relations: ['tipo_documento', 'pais', 'provincia', 'localidad', 'barrio']
        });

        if (!cliente) {
            throw new Error('Cliente no encontrado');
        }

        return cliente;
    }

    async encontrarPorDocumento(tipoDocumento: number, numeroDocumento: string): Promise<Cliente | null> {
        return this.clienteRepository.findOne({
            where: {
                id_tipo_documento: tipoDocumento,
                numero_documento: numeroDocumento,
                activo: true
            },
            relations: ['tipo_documento', 'pais', 'provincia', 'localidad', 'barrio']
        });
    }

    async actualizar(id: number, updateClienteDto: UpdateClienteDto): Promise<Cliente> {
        const cliente = await this.encontrarPorId(id);

        // Si se está actualizando el documento, verificar que no exista
        if (updateClienteDto.id_tipo_documento && updateClienteDto.numero_documento) {
            const existeCliente = await this.clienteRepository.findOne({
                where: {
                    id_tipo_documento: updateClienteDto.id_tipo_documento,
                    numero_documento: updateClienteDto.numero_documento,
                    id: Not(id)
                }
            });

            if (existeCliente) {
                throw new Error('Ya existe un cliente con ese número de documento');
            }
        }

        // Validar CUIT/CUIL único en actualización si se envía
        if (updateClienteDto.cuit_cuil) {
            const existeCuit = await this.clienteRepository.findOne({
                where: { cuit_cuil: updateClienteDto.cuit_cuil, id: Not(id) }
            });
            if (existeCuit) {
                throw new Error('Ya existe un cliente con ese CUIT/CUIL');
            }
        }

        // Si en actualización no viene dirección, recalcular desde campos
        if (!updateClienteDto.direccion && (updateClienteDto.calle || updateClienteDto.numero || updateClienteDto.piso || updateClienteDto.depto)) {
            const linea = [updateClienteDto.calle ?? cliente.calle, updateClienteDto.numero ?? cliente.numero].filter(Boolean).join(' ').trim();
            const pisoDepto = [updateClienteDto.piso ?? cliente.piso ? `Piso ${updateClienteDto.piso ?? cliente.piso}` : '', updateClienteDto.depto ?? cliente.depto ? `Depto ${updateClienteDto.depto ?? cliente.depto}` : ''].filter(Boolean).join(' ');
            updateClienteDto.direccion = [linea, pisoDepto].filter(Boolean).join(', ');
        }

        Object.assign(cliente, updateClienteDto);
        return this.clienteRepository.save(cliente);
    }

    async eliminar(id: number): Promise<void> {
        const cliente = await this.encontrarPorId(id);
        cliente.activo = false;
        await this.clienteRepository.save(cliente);
    }

    async buscarClientes(termino: string): Promise<Cliente[]> {
        return this.clienteRepository.find({
            where: [
                { nombres: ILike(`%${termino}%`), activo: true },
                { apellidos: ILike(`%${termino}%`), activo: true },
                { razon_social: ILike(`%${termino}%`), activo: true },
                { numero_documento: ILike(`%${termino}%`), activo: true },
                { cuit_cuil: ILike(`%${termino}%`), activo: true },
                { direccion: ILike(`%${termino}%`), activo: true },
                { calle: ILike(`%${termino}%`), activo: true },
                { codigo_postal: ILike(`%${termino}%`), activo: true },
            ],
            relations: ['tipo_documento', 'pais', 'provincia', 'localidad', 'barrio']
        });
    }

    async actualizarLimiteCredito(id: number, nuevoLimite: number): Promise<Cliente> {
        const cliente = await this.encontrarPorId(id);
        cliente.limite_credito = nuevoLimite;
        return this.clienteRepository.save(cliente);
    }

    async encontrarPorLocalidad(idLocalidad: number): Promise<Cliente[]> {
        return this.clienteRepository.find({
            where: { id_localidad: idLocalidad, activo: true },
            relations: ['tipo_documento', 'pais', 'provincia', 'localidad', 'barrio']
        });
    }

    async encontrarPorProvincia(idProvincia: number): Promise<Cliente[]> {
        return this.clienteRepository.find({
            where: { id_provincia: idProvincia, activo: true },
            relations: ['tipo_documento', 'pais', 'provincia', 'localidad', 'barrio']
        });
    }
}