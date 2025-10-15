import { CreateClienteDto, UpdateClienteDto } from '../dtos/cliente.dto';
import { Cliente } from '../entities/cliente.entity';

export interface IClienteService {
    crear(createClienteDto: CreateClienteDto): Promise<Cliente>;
    encontrarTodos(): Promise<Cliente[]>;
    encontrarPorId(id: number): Promise<Cliente>;
    encontrarPorDocumento(tipoDocumento: number, numeroDocumento: string): Promise<Cliente | null>;
    actualizar(id: number, updateClienteDto: UpdateClienteDto): Promise<Cliente>;
    eliminar(id: number): Promise<void>;
    buscarClientes(termino: string): Promise<Cliente[]>;
    actualizarLimiteCredito(id: number, nuevoLimite: number): Promise<Cliente>;
    encontrarPorLocalidad(idLocalidad: number): Promise<Cliente[]>;
    encontrarPorProvincia(idProvincia: number): Promise<Cliente[]>;
}