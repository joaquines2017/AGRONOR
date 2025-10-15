# Script de Limpieza de Imágenes Sueltas

## Descripción
Este script elimina todas las imágenes que están directamente en `/uploads/products/` sin estar organizadas en carpetas de productos.

## ¿Por qué es necesario?
Antes de implementar la organización por carpetas, las imágenes se guardaban directamente en `/uploads/products/`. Ahora cada producto tiene su propia carpeta (ej: `/uploads/products/PRD-000001/`), por lo que las imágenes sueltas ya no son necesarias y ocupan espacio en disco.

## Cómo usar

### Desde la terminal
```bash
cd backend
npm run clean:images
```

## ¿Qué hace el script?
1. Escanea el directorio `/uploads/products/`
2. Identifica todos los **archivos** que están directamente en ese directorio
3. **Elimina** solo los archivos (no las carpetas)
4. **Conserva** todas las carpetas de productos (PRD-000001, PRD-000002, etc.)
5. Muestra un reporte de:
   - Cantidad de archivos eliminados
   - Cantidad de carpetas conservadas

## Ejemplo de salida
```
🧹 Iniciando limpieza de imágenes sueltas...
📁 Directorio: C:\apps\Proyectos\Sistema-AgroNor\backend\uploads\products
🗑️  Eliminado: producto-1234567890-123456789.webp
🗑️  Eliminado: producto-1234567891-987654321.jpg
🗑️  Eliminado: producto-1234567892-456789123.png

✅ Limpieza completada
📊 Archivos eliminados: 3
📂 Carpetas conservadas: 5

✨ Script finalizado exitosamente
```

## Seguridad
- ✅ **Solo elimina archivos**, nunca directorios
- ✅ **No afecta** las imágenes dentro de las carpetas de productos
- ✅ **No afecta** las imágenes que ya están organizadas
- ✅ **Registra** cada archivo eliminado para auditoría

## Cuándo ejecutarlo
- Después de migrar de la estructura antigua a la nueva
- Periódicamente para mantener el directorio limpio
- Antes de hacer un backup para reducir el tamaño

## Nota
Las imágenes nuevas que se suban **ya no** se quedarán sueltas. Se guardarán automáticamente en la carpeta del producto correspondiente. Este script es solo para limpiar imágenes antiguas.
