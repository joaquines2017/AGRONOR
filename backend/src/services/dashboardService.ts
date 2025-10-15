import { AppDataSource } from '../config/database';
import { Producto } from '../entities/producto.entity';
import { Cliente } from '../entities/cliente.entity';
import { Pedido, PedidoEstado } from '../entities/pedido.entity';
import { Presupuesto, PresupuestoEstado } from '../entities/presupuesto.entity';
import { PedidoDetalle } from '../entities/pedido-detalle.entity';
import { Between, MoreThanOrEqual } from 'typeorm';

export class DashboardService {
    private productoRepo = AppDataSource.getRepository(Producto);
    private clienteRepo = AppDataSource.getRepository(Cliente);
    private pedidoRepo = AppDataSource.getRepository(Pedido);
    private presupuestoRepo = AppDataSource.getRepository(Presupuesto);
    private pedidoDetalleRepo = AppDataSource.getRepository(PedidoDetalle);

    async obtenerEstadisticas() {
        const ahora = new Date();
        const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
        const inicioAnio = new Date(ahora.getFullYear(), 0, 1);
        const hace30Dias = new Date(ahora.getTime() - 30 * 24 * 60 * 60 * 1000);

        // Totales generales
        const totalProductos = await this.productoRepo.count();
        const totalClientes = await this.clienteRepo.count();
        const totalPedidos = await this.pedidoRepo.count();
        const totalPresupuestos = await this.presupuestoRepo.count();

        // Productos con stock bajo (menos de 10 unidades)
        const productosConStock = await this.productoRepo.find();
        const stockBajo = productosConStock.filter(p => Number(p.stock) < 10).length;

        // Ventas del mes actual
        const pedidosMes = await this.pedidoRepo.find({
            where: {
                fecha: MoreThanOrEqual(inicioMes.toISOString().split('T')[0])
            }
        });
        const ventasMes = pedidosMes.reduce((sum, p) => sum + Number(p.total || 0), 0);
        const pedidosMesCount = pedidosMes.length;

        // Ventas del año
        const pedidosAnio = await this.pedidoRepo.find({
            where: {
                fecha: MoreThanOrEqual(inicioAnio.toISOString().split('T')[0])
            }
        });
        const ventasAnio = pedidosAnio.reduce((sum, p) => sum + Number(p.total || 0), 0);

        // Presupuestos pendientes
        const presupuestosPendientes = await this.presupuestoRepo.count({
            where: { estado: 'pendiente' as PresupuestoEstado }
        });

        // Pedidos por estado
        const pedidosPendientes = await this.pedidoRepo.count({ where: { estado: 'borrador' as PedidoEstado } });
        const pedidosEnProceso = await this.pedidoRepo.count({ where: { estado: 'preparacion' as PedidoEstado } });
        const pedidosEntregados = await this.pedidoRepo.count({ where: { estado: 'entregado' as PedidoEstado } });
        const pedidosCancelados = await this.pedidoRepo.count({ where: { estado: 'cancelado' as PedidoEstado } });

        // Ventas últimos 30 días
        const pedidosRecientes = await this.pedidoRepo.find({
            where: {
                fecha: MoreThanOrEqual(hace30Dias.toISOString().split('T')[0])
            },
            order: { fecha: 'ASC' }
        });

        const ventasPorDia = new Map<string, number>();
        pedidosRecientes.forEach(p => {
            const fecha = p.fecha;
            const total = ventasPorDia.get(fecha) || 0;
            ventasPorDia.set(fecha, total + Number(p.total || 0));
        });

        const ventasUltimos30Dias = Array.from(ventasPorDia.entries()).map(([fecha, total]) => ({
            fecha,
            total: Number(total.toFixed(2))
        }));

        // Top 5 productos más vendidos
        const pedidosDelMes = await this.pedidoRepo.find({
            where: {
                fecha: MoreThanOrEqual(inicioMes.toISOString().split('T')[0])
            },
            select: ['id']
        });

        const pedidoIds = pedidosDelMes.map(p => p.id);
        
        let topProductos: Array<{ id: number; codigo: string; nombre: string; cantidad: number; total: number }> = [];
        
        if (pedidoIds.length > 0) {
            const detalles = await this.pedidoDetalleRepo
                .createQueryBuilder('detalle')
                .leftJoinAndSelect('detalle.producto', 'producto')
                .where('detalle.id_pedido IN (:...ids)', { ids: pedidoIds })
                .getMany();

            const productoVentas = new Map<number, { id: number; codigo: string; nombre: string; cantidad: number; total: number }>();
            
            detalles.forEach(detalle => {
                if (detalle.producto) {
                    const existing = productoVentas.get(detalle.producto.id);
                    if (existing) {
                        existing.cantidad += Number(detalle.cantidad);
                        existing.total += Number(detalle.subtotal || 0);
                    } else {
                        productoVentas.set(detalle.producto.id, {
                            id: detalle.producto.id,
                            codigo: detalle.producto.codigo,
                            nombre: detalle.producto.nombre,
                            cantidad: Number(detalle.cantidad),
                            total: Number(detalle.subtotal || 0)
                        });
                    }
                }
            });

            topProductos = Array.from(productoVentas.values())
                .sort((a, b) => b.cantidad - a.cantidad)
                .slice(0, 5);
        }

        // Top 5 clientes con más compras
        const clientesConPedidos = await this.pedidoRepo.find({
            relations: ['cliente'],
            where: {
                fecha: MoreThanOrEqual(inicioMes.toISOString().split('T')[0])
            }
        });

        const clienteCompras = new Map<number, { id: number; nombre: string; totalCompras: number; cantidadPedidos: number }>();
        clientesConPedidos.forEach(pedido => {
            if (pedido.cliente) {
                const nombre = pedido.cliente.razon_social || 
                             `${pedido.cliente.nombres || ''} ${pedido.cliente.apellidos || ''}`.trim();
                const existing = clienteCompras.get(pedido.cliente.id);
                if (existing) {
                    existing.totalCompras += Number(pedido.total || 0);
                    existing.cantidadPedidos += 1;
                } else {
                    clienteCompras.set(pedido.cliente.id, {
                        id: pedido.cliente.id,
                        nombre,
                        totalCompras: Number(pedido.total || 0),
                        cantidadPedidos: 1
                    });
                }
            }
        });

        const topClientes = Array.from(clienteCompras.values())
            .sort((a, b) => b.totalCompras - a.totalCompras)
            .slice(0, 5);

        // Ventas por mes (últimos 6 meses)
        const ventasPorMes = [];
        for (let i = 5; i >= 0; i--) {
            const fecha = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
            const inicioMesLoop = new Date(fecha.getFullYear(), fecha.getMonth(), 1);
            const finMesLoop = new Date(fecha.getFullYear(), fecha.getMonth() + 1, 0);
            
            const pedidosMesLoop = await this.pedidoRepo.find({
                where: {
                    fecha: Between(
                        inicioMesLoop.toISOString().split('T')[0],
                        finMesLoop.toISOString().split('T')[0]
                    )
                }
            });

            const totalMes = pedidosMesLoop.reduce((sum, p) => sum + Number(p.total || 0), 0);
            const nombreMes = fecha.toLocaleDateString('es-AR', { month: 'short', year: 'numeric' });

            ventasPorMes.push({
                mes: nombreMes,
                ventas: Number(totalMes.toFixed(2)),
                pedidos: pedidosMesLoop.length
            });
        }

        return {
            totales: {
                productos: totalProductos,
                clientes: totalClientes,
                pedidos: totalPedidos,
                presupuestos: totalPresupuestos,
                ventasMes: Number(ventasMes.toFixed(2)),
                ventasAnio: Number(ventasAnio.toFixed(2)),
                pedidosMes: pedidosMesCount,
                presupuestosPendientes,
                productosStockBajo: stockBajo
            },
            pedidosPorEstado: {
                pendientes: pedidosPendientes,
                enProceso: pedidosEnProceso,
                entregados: pedidosEntregados,
                cancelados: pedidosCancelados
            },
            ventasUltimos30Dias,
            ventasPorMes,
            topProductos,
            topClientes
        };
    }

    async obtenerActividadReciente() {
        const ultimosPedidos = await this.pedidoRepo.find({
            relations: ['cliente'],
            order: { fecha: 'DESC', id: 'DESC' },
            take: 10
        });

        const ultimosPresupuestos = await this.presupuestoRepo.find({
            relations: ['cliente'],
            order: { fecha: 'DESC', id: 'DESC' },
            take: 10
        });

        return {
            pedidos: ultimosPedidos.map(p => ({
                id: p.id,
                numero: p.numero,
                fecha: p.fecha,
                cliente: p.cliente?.razon_social || `${p.cliente?.nombres || ''} ${p.cliente?.apellidos || ''}`.trim(),
                total: Number(p.total || 0),
                estado: p.estado
            })),
            presupuestos: ultimosPresupuestos.map(p => ({
                id: p.id,
                numero: p.numero,
                fecha: p.fecha,
                cliente: p.cliente?.razon_social || `${p.cliente?.nombres || ''} ${p.cliente?.apellidos || ''}`.trim(),
                total: Number(p.total || 0),
                estado: p.estado
            }))
        };
    }
}

export const dashboardService = new DashboardService();
