import { AppDataSource } from "../data-source";
import * as bcrypt from "bcrypt";
import { Role } from "../entities/role.entity";
import { Usuario } from "../entities/usuario.entity";

async function initData() {
    try {
        await AppDataSource.initialize();
        console.log("Conexión a la base de datos establecida");

        // Crear rol de administrador
        const adminRole = new Role();
        adminRole.nombre = "Administrador";
        adminRole.descripcion = "Rol con todos los permisos del sistema";
        adminRole.permisos = JSON.stringify(["*"]); // Convertir array a string JSON
        adminRole.activo = true;
        
        await AppDataSource.manager.save(adminRole);
        console.log("Rol de administrador creado");

        // Crear usuario administrador
        const adminUser = new Usuario();
        adminUser.nombre_usuario = "admin";
        adminUser.correo = "admin@sistema-agronor.com";
        adminUser.nombres = "Administrador";
        adminUser.apellidos = "Del Sistema";
        adminUser.clave_hash = await bcrypt.hash("Admin123!", 10);
        adminUser.id_rol = adminRole.id;
        adminUser.activo = true;

        await AppDataSource.manager.save(adminUser);
        console.log("Usuario administrador creado");

        console.log("Datos iniciales creados exitosamente");
        process.exit(0);
    } catch (error) {
        console.error("Error al crear datos iniciales:", error);
        process.exit(1);
    }
}

initData();