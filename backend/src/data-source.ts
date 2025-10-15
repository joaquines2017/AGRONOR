import { DataSource } from "typeorm";
import { config } from "dotenv";
import { Role } from "./entities/role.entity";
import { Usuario } from "./entities/usuario.entity";

config();

export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "5432"),
    username: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
    database: process.env.DB_NAME || "sistema_agronor",
    synchronize: true,
    logging: true,
    entities: [Role, Usuario],
    subscribers: [],
    migrations: [],
});