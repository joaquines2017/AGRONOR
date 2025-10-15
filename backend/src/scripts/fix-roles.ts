import { AppDataSource } from '../config/database';
import { Role } from '../entities/role.entity';

async function fixRoles() {
    try {
        await AppDataSource.initialize();
        console.log('Conexión establecida');

        // Obtener todos los roles
        const roleRepository = AppDataSource.getRepository(Role);
        const roles = await roleRepository.find();
        console.log('Roles encontrados:', roles.length);

        // Corregir roles con nombre null
        for (const role of roles) {
            if (!role.nombre) {
                console.log('Encontrado rol sin nombre, id:', role.id);
                // Si no tiene nombre, lo eliminamos ya que es un registro inválido
                await roleRepository.remove(role);
                console.log('Rol eliminado');
            }
        }

        console.log('Proceso completado');
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

fixRoles();