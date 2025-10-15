import 'dotenv/config';
import { AppDataSource } from "../config/database";
import { Usuario } from "../entities/usuario.entity";
import { Rol } from "../entities/rol.entity";
import * as bcrypt from 'bcryptjs';

console.log('Configuración de base de datos:', {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  username: process.env.DB_USERNAME,
  database: process.env.DB_DATABASE,
});

async function createDefaultUser() {
  try {
    await AppDataSource.initialize();
    
    // Primero, crear el rol de administrador si no existe
    const rolRepository = AppDataSource.getRepository(Rol);
    let adminRol = await rolRepository.findOne({ where: { nombre: 'Administrador' } });
    
    if (!adminRol) {
      adminRol = rolRepository.create({
        nombre: 'Administrador',
        descripcion: 'Rol con acceso total al sistema',
        activo: true
      });
      await rolRepository.save(adminRol);
    }

    // Crear usuario administrador
    const usuarioRepository = AppDataSource.getRepository(Usuario);
    const adminExists = await usuarioRepository.findOne({
      where: { nombre_usuario: 'admin' }
    });

    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('Admin123!', 10);
      
      const admin = usuarioRepository.create({
        nombre_usuario: 'admin',
        correo: 'admin@agronordeal.com',
        clave_hash: hashedPassword,
        nombres: 'Administrador',
        apellidos: 'Sistema',
        id_rol: adminRol.id,
        activo: true
      });

      await usuarioRepository.save(admin);
      console.log('Usuario administrador creado exitosamente');
    } else {
      console.log('El usuario administrador ya existe');
    }

  } catch (error) {
    console.error('Error al crear el usuario por defecto:', error);
  } finally {
    await AppDataSource.destroy();
  }
}

createDefaultUser();