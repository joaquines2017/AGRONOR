import { AppDataSource } from '../config/database';
import { Pedido } from '../entities/pedido.entity';
import { Cobranza } from '../entities/cobranza.entity';

async function migrarCobranzas() {
  try {
    // Inicializar conexión
    await AppDataSource.initialize();
    console.log('✓ Conexión a BD establecida');

    const pedidoRepo = AppDataSource.getRepository(Pedido);
    const cobranzaRepo = AppDataSource.getRepository(Cobranza);

    // Buscar pedidos confirmados
    const pedidosConfirmados = await pedidoRepo.find({
      where: { estado: 'confirmado', activo: true },
    });

    console.log(`Encontrados ${pedidosConfirmados.length} pedidos confirmados`);

    let creadas = 0;
    let yaExisten = 0;

    for (const pedido of pedidosConfirmados) {
      // Verificar si ya existe cobranza
      const cobranzaExistente = await cobranzaRepo.findOne({
        where: { id_pedido: pedido.id },
      });

      if (cobranzaExistente) {
        console.log(`  - Pedido #${pedido.numero}: Ya tiene cobranza`);
        yaExisten++;
      } else {
        // Crear cobranza
        const nuevaCobranza = cobranzaRepo.create({
          id_pedido: pedido.id,
          monto_total: pedido.total,
          monto_pagado: 0,
          monto_pendiente: pedido.total,
          estado: 'pendiente',
        });
        await cobranzaRepo.save(nuevaCobranza);
        console.log(`  ✓ Pedido #${pedido.numero}: Cobranza creada (Total: $${pedido.total})`);
        creadas++;
      }
    }

    console.log('\n=== RESUMEN ===');
    console.log(`Cobranzas creadas: ${creadas}`);
    console.log(`Ya existían: ${yaExisten}`);
    console.log(`Total procesados: ${pedidosConfirmados.length}`);

    await AppDataSource.destroy();
    console.log('\n✓ Migración completada');
    process.exit(0);
  } catch (error) {
    console.error('Error en migración:', error);
    process.exit(1);
  }
}

migrarCobranzas();
