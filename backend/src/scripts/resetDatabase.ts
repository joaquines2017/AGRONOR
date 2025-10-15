import 'dotenv/config';
import { AppDataSource } from '../config/database';

(async () => {
  try {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
    // Forzar dropear y sincronizar todo el esquema
    // Nota: Esto borra todos los datos
    (AppDataSource.options as any).synchronize = true;
    (AppDataSource.options as any).dropSchema = true;
    await AppDataSource.initialize();
    await AppDataSource.synchronize(true);
    console.log('✅ Esquema reseteado y sincronizado.');
    await AppDataSource.destroy();
    process.exit(0);
  } catch (err) {
    console.error('❌ Error al resetear la base de datos:', err);
    if (AppDataSource.isInitialized) await AppDataSource.destroy();
    process.exit(1);
  }
})();