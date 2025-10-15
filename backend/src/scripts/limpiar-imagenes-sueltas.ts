import fs from 'fs';
import path from 'path';

/**
 * Script para eliminar imágenes sueltas que no están dentro de carpetas de productos
 * Solo elimina archivos (no directorios) que estén directamente en /uploads/products/
 */
async function limpiarImagenesSueltas() {
    const uploadsDir = path.join(__dirname, '../../uploads/products');
    
    console.log('🧹 Iniciando limpieza de imágenes sueltas...');
    console.log(`📁 Directorio: ${uploadsDir}`);
    
    if (!fs.existsSync(uploadsDir)) {
        console.log('❌ El directorio uploads/products no existe');
        return;
    }
    
    const items = fs.readdirSync(uploadsDir);
    let archivosEliminados = 0;
    let carpetasIgnoradas = 0;
    
    for (const item of items) {
        const itemPath = path.join(uploadsDir, item);
        const stats = fs.statSync(itemPath);
        
        // Solo eliminar archivos, no directorios
        if (stats.isFile()) {
            try {
                fs.unlinkSync(itemPath);
                console.log(`🗑️  Eliminado: ${item}`);
                archivosEliminados++;
            } catch (error) {
                console.error(`❌ Error al eliminar ${item}:`, error);
            }
        } else if (stats.isDirectory()) {
            carpetasIgnoradas++;
        }
    }
    
    console.log('\n✅ Limpieza completada');
    console.log(`📊 Archivos eliminados: ${archivosEliminados}`);
    console.log(`📂 Carpetas conservadas: ${carpetasIgnoradas}`);
}

// Ejecutar el script
limpiarImagenesSueltas()
    .then(() => {
        console.log('\n✨ Script finalizado exitosamente');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n❌ Error al ejecutar el script:', error);
        process.exit(1);
    });
