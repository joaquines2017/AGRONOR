import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';

const execAsync = promisify(exec);

// Configuración de la base de datos (leer desde variables de entorno o config)
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = process.env.DB_PORT || '5432';
const DB_NAME = process.env.DB_NAME || 'agronor_db';
const DB_USER = process.env.DB_USER || 'postgres';
const DB_PASSWORD = process.env.DB_PASSWORD || 'postgres';

// Directorio de backups - usar path relativo desde el directorio actual
const BACKUP_DIR = path.join(process.cwd(), 'backups');

// Crear directorio de backups si no existe
if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

async function backupDatabase() {
  try {
    // Generar nombre de archivo con timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
    const timeStr = new Date().toLocaleTimeString('es-AR', { hour12: false }).replace(/:/g, '-');
    const backupFileName = `backup_${DB_NAME}_${timestamp}_${timeStr}.sql`;
    const backupFilePath = path.join(BACKUP_DIR, backupFileName);

    console.log('🔄 Iniciando backup de la base de datos...');
    console.log(`📦 Base de datos: ${DB_NAME}`);
    console.log(`📁 Archivo: ${backupFileName}`);

    // Comando pg_dump para PostgreSQL
    const command = process.platform === 'win32'
      ? `SET PGPASSWORD=${DB_PASSWORD}&& pg_dump -h ${DB_HOST} -p ${DB_PORT} -U ${DB_USER} -F p -f "${backupFilePath}" ${DB_NAME}`
      : `PGPASSWORD=${DB_PASSWORD} pg_dump -h ${DB_HOST} -p ${DB_PORT} -U ${DB_USER} -F p -f "${backupFilePath}" ${DB_NAME}`;

    await execAsync(command);

    // Verificar que el archivo se creó
    if (fs.existsSync(backupFilePath)) {
      const stats = fs.statSync(backupFilePath);
      const fileSizeInMB = (stats.size / (1024 * 1024)).toFixed(2);
      
      console.log('✅ Backup completado exitosamente!');
      console.log(`📊 Tamaño: ${fileSizeInMB} MB`);
      console.log(`📍 Ubicación: ${backupFilePath}`);
      
      // Limpiar backups antiguos (mantener últimos 7)
      await cleanOldBackups();
      
      return backupFilePath;
    } else {
      throw new Error('El archivo de backup no se creó correctamente');
    }
  } catch (error: any) {
    console.error('❌ Error al crear backup:', error.message);
    throw error;
  }
}

async function cleanOldBackups() {
  try {
    const files = fs.readdirSync(BACKUP_DIR)
      .filter((file: string) => file.startsWith('backup_') && file.endsWith('.sql'))
      .map((file: string) => ({
        name: file,
        path: path.join(BACKUP_DIR, file),
        time: fs.statSync(path.join(BACKUP_DIR, file)).mtime.getTime()
      }))
      .sort((a: any, b: any) => b.time - a.time);

    // Mantener solo los últimos 7 backups
    if (files.length > 7) {
      console.log(`🧹 Limpiando backups antiguos (manteniendo los últimos 7)...`);
      const filesToDelete = files.slice(7);
      
      for (const file of filesToDelete) {
        fs.unlinkSync(file.path);
        console.log(`   🗑️  Eliminado: ${file.name}`);
      }
    }
  } catch (error: any) {
    console.error('⚠️  Error al limpiar backups antiguos:', error.message);
  }
}

async function restoreDatabase(backupFilePath: string) {
  try {
    if (!fs.existsSync(backupFilePath)) {
      throw new Error(`El archivo de backup no existe: ${backupFilePath}`);
    }

    console.log('🔄 Iniciando restauración de la base de datos...');
    console.log(`📦 Base de datos: ${DB_NAME}`);
    console.log(`📁 Desde archivo: ${path.basename(backupFilePath)}`);

    // Comando psql para restaurar
    const command = process.platform === 'win32'
      ? `SET PGPASSWORD=${DB_PASSWORD}&& psql -h ${DB_HOST} -p ${DB_PORT} -U ${DB_USER} -d ${DB_NAME} -f "${backupFilePath}"`
      : `PGPASSWORD=${DB_PASSWORD} psql -h ${DB_HOST} -p ${DB_PORT} -U ${DB_USER} -d ${DB_NAME} -f "${backupFilePath}"`;

    await execAsync(command);

    console.log('✅ Restauración completada exitosamente!');
    
  } catch (error: any) {
    console.error('❌ Error al restaurar backup:', error.message);
    throw error;
  }
}

// Ejecutar backup si se llama directamente
// @ts-ignore - require.main check for CommonJS
if (typeof require !== 'undefined' && require.main === module) {
  const args = process.argv.slice(2);
  
  if (args[0] === 'restore' && args[1]) {
    restoreDatabase(args[1])
      .then(() => process.exit(0))
      .catch(() => process.exit(1));
  } else {
    backupDatabase()
      .then(() => process.exit(0))
      .catch(() => process.exit(1));
  }
}

export { backupDatabase, restoreDatabase };
