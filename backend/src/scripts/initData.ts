import { AppDataSource } from '../config/database';
import { Role } from '../entities/role.entity';
import { Usuario } from '../entities/usuario.entity';
import * as bcrypt from 'bcrypt';

async function initializeData() {
    let queryRunner = null;
    try {
        console.log('Iniciando proceso de inicialización de datos...');
        
        // Asegurarse de que no haya una conexión previa
        if (AppDataSource.isInitialized) {
            await AppDataSource.destroy();
        }
        
        // Esperar a que la conexión esté lista
        console.log('Conectando a la base de datos...');
        await AppDataSource.initialize();
        console.log('Conexión establecida');

        // Iniciar transacción
        queryRunner = AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        // Crear roles predeterminados
        console.log('Inicializando roles predeterminados...');
        const roleRepository = queryRunner.manager.getRepository(Role);
        
        const rolesConfig = [
            {
                nombre: 'Administrador',
                descripcion: 'Acceso completo al sistema',
                permisos: {
                    usuarios: ['ver', 'crear', 'editar', 'eliminar'],
                    roles: ['ver', 'crear', 'editar', 'eliminar'],
                    productos: ['ver', 'crear', 'editar', 'eliminar'],
                    clientes: ['ver', 'crear', 'editar', 'eliminar'],
                    dashboard: ['ver', 'exportar']
                }
            },
            {
                nombre: 'Gerente',
                descripcion: 'Gestión y supervisión general',
                permisos: {
                    usuarios: ['ver'],
                    roles: ['ver'],
                    productos: ['ver', 'crear', 'editar'],
                    clientes: ['ver', 'crear', 'editar'],
                    dashboard: ['ver', 'exportar']
                }
            },
            {
                nombre: 'Supervisor',
                descripcion: 'Supervisión de operaciones',
                permisos: {
                    usuarios: ['ver'],
                    productos: ['ver', 'crear', 'editar'],
                    clientes: ['ver', 'crear', 'editar'],
                    dashboard: ['ver']
                }
            },
            {
                nombre: 'Vendedor',
                descripcion: 'Gestión de ventas y clientes',
                permisos: {
                    productos: ['ver'],
                    clientes: ['ver', 'crear', 'editar'],
                    dashboard: ['ver']
                }
            },
            {
                nombre: 'Administrativo',
                descripcion: 'Tareas administrativas básicas',
                permisos: {
                    productos: ['ver'],
                    clientes: ['ver'],
                    dashboard: ['ver']
                }
            }
        ];

        // Crear o actualizar roles
        for (const roleConfig of rolesConfig) {
            let existingRole = await roleRepository.findOne({ where: { nombre: roleConfig.nombre } });
            
            if (!existingRole) {
                existingRole = roleRepository.create({
                    ...roleConfig,
                    activo: true
                });
            } else {
                // Actualizar permisos si el rol ya existe
                Object.assign(existingRole, {
                    ...roleConfig,
                    activo: true
                });
            }
            
            await queryRunner.manager.save(Role, existingRole);
            console.log(`✅ Rol ${roleConfig.nombre} ${!existingRole ? 'creado' : 'actualizado'}`);
        }

        // Crear usuario administrador
        const userRepository = queryRunner.manager.getRepository(Usuario);
        let adminUser = await userRepository.findOne({ where: { nombre_usuario: 'admin' } });
        const adminRole = await roleRepository.findOne({ where: { nombre: 'Administrador' } });

        if (!adminRole) {
            throw new Error('No se pudo encontrar el rol de Administrador');
        }

        if (!adminUser) {
            const hashedPassword = await bcrypt.hash('Admin123!', 10);
            adminUser = userRepository.create({
                nombre_usuario: 'admin',
                correo: 'admin@agronor.com',
                clave_hash: hashedPassword,
                nombres: 'Administrador',
                apellidos: 'Sistema',
                id_rol: adminRole.id,
                activo: true
            });

            await queryRunner.manager.save(Usuario, adminUser);
            console.log('✅ Usuario administrador creado');
        }

        // Commit de la transacción
        await queryRunner.commitTransaction();
        console.log('✅ Datos iniciales creados correctamente');
        
        // Cerrar la conexión
        await queryRunner.release();
        await AppDataSource.destroy();
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error al crear datos iniciales:', error);
        
        // Rollback si hay error
        if (queryRunner) {
            await queryRunner.rollbackTransaction();
            await queryRunner.release();
        }
        
        if (AppDataSource.isInitialized) {
            await AppDataSource.destroy();
        }
        
        process.exit(1);
    }
}

initializeData();