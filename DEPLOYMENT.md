# 🚀 Guía de Despliegue en Producción

Esta guía explica cómo desplegar el Sistema AgroNor en un entorno de producción.

## 📋 Requisitos Previos

- Servidor con Ubuntu 20.04+ o similar
- Node.js 18+
- PostgreSQL 14+
- Nginx (opcional, para reverse proxy)
- Dominio configurado (opcional)
- Certificado SSL (recomendado para producción)

## 🔧 Configuración del Servidor

### 1. Actualizar el sistema

```bash
sudo apt update
sudo apt upgrade -y
```

### 2. Instalar Node.js

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
node --version
npm --version
```

### 3. Instalar PostgreSQL

```bash
sudo apt install -y postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### 4. Configurar PostgreSQL

```bash
# Acceder a PostgreSQL
sudo -u postgres psql

# Crear usuario y base de datos
CREATE DATABASE agronor_db;
CREATE USER agronor_user WITH PASSWORD 'password_seguro_aqui';
GRANT ALL PRIVILEGES ON DATABASE agronor_db TO agronor_user;
\q
```

### 5. Instalar PM2 (Gestor de procesos)

```bash
sudo npm install -g pm2
```

## 📦 Despliegue del Backend

### 1. Clonar el repositorio

```bash
cd /var/www
sudo git clone https://github.com/tu-usuario/Sistema-AgroNor.git
cd Sistema-AgroNor/backend
```

### 2. Instalar dependencias

```bash
npm install --production
```

### 3. Configurar variables de entorno

```bash
sudo nano .env
```

Contenido del `.env`:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=agronor_db
DB_USER=agronor_user
DB_PASSWORD=password_seguro_aqui

JWT_SECRET=clave_jwt_muy_segura_cambiar

PORT=3001
NODE_ENV=production

CORS_ORIGINS=https://tu-dominio.com
```

### 4. Compilar TypeScript

```bash
npm run build
```

### 5. Ejecutar migraciones

```bash
npm run seed-ar
npm run init-db
```

### 6. Iniciar con PM2

```bash
pm2 start dist/index.js --name "agronor-backend"
pm2 save
pm2 startup
```

### 7. Configurar logs

```bash
pm2 logs agronor-backend
```

## 🌐 Despliegue del Frontend

### 1. Configurar variables de entorno

```bash
cd /var/www/Sistema-AgroNor/frontend
sudo nano .env
```

Contenido del `.env`:
```env
VITE_API_URL=https://api.tu-dominio.com/api
VITE_APP_NAME=Sistema AgroNor
VITE_ENV=production
```

### 2. Instalar dependencias y compilar

```bash
npm install
npm run build
```

Los archivos compilados estarán en la carpeta `dist/`.

## 🔒 Configurar Nginx (Reverse Proxy)

### 1. Instalar Nginx

```bash
sudo apt install -y nginx
```

### 2. Configurar sitio para Backend

```bash
sudo nano /etc/nginx/sites-available/agronor-backend
```

Contenido:
```nginx
server {
    listen 80;
    server_name api.tu-dominio.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 3. Configurar sitio para Frontend

```bash
sudo nano /etc/nginx/sites-available/agronor-frontend
```

Contenido:
```nginx
server {
    listen 80;
    server_name tu-dominio.com www.tu-dominio.com;

    root /var/www/Sistema-AgroNor/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache para assets estáticos
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### 4. Activar sitios

```bash
sudo ln -s /etc/nginx/sites-available/agronor-backend /etc/nginx/sites-enabled/
sudo ln -s /etc/nginx/sites-available/agronor-frontend /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 🔐 Configurar SSL con Let's Encrypt

### 1. Instalar Certbot

```bash
sudo apt install -y certbot python3-certbot-nginx
```

### 2. Obtener certificados

```bash
sudo certbot --nginx -d tu-dominio.com -d www.tu-dominio.com
sudo certbot --nginx -d api.tu-dominio.com
```

### 3. Renovación automática

```bash
sudo certbot renew --dry-run
```

El certificado se renovará automáticamente.

## 💾 Configurar Backups Automáticos

### 1. Crear script de backup

```bash
sudo nano /usr/local/bin/backup-agronor.sh
```

Contenido:
```bash
#!/bin/bash
cd /var/www/Sistema-AgroNor/backend
npm run backup

# Opcional: Subir a almacenamiento en la nube
# aws s3 cp backups/ s3://tu-bucket/backups/ --recursive
```

### 2. Dar permisos

```bash
sudo chmod +x /usr/local/bin/backup-agronor.sh
```

### 3. Configurar cron (backup diario a las 2 AM)

```bash
sudo crontab -e
```

Agregar:
```
0 2 * * * /usr/local/bin/backup-agronor.sh
```

## 📊 Monitoreo

### Ver estado de PM2

```bash
pm2 status
pm2 monit
```

### Ver logs

```bash
# Backend
pm2 logs agronor-backend

# Nginx
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### Reiniciar servicios

```bash
# Backend
pm2 restart agronor-backend

# Nginx
sudo systemctl restart nginx
```

## 🔄 Actualizar el Sistema

```bash
cd /var/www/Sistema-AgroNor
sudo git pull origin main

# Backend
cd backend
npm install
npm run build
pm2 restart agronor-backend

# Frontend
cd ../frontend
npm install
npm run build
sudo systemctl reload nginx
```

## 🛡️ Seguridad Adicional

### 1. Configurar Firewall

```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### 2. Fail2ban (protección contra ataques de fuerza bruta)

```bash
sudo apt install -y fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### 3. Limitar acceso SSH

Editar `/etc/ssh/sshd_config`:
```
PermitRootLogin no
PasswordAuthentication no
```

```bash
sudo systemctl restart sshd
```

## 📞 Soporte

Para problemas en producción, contactar a: soporte@agronor.com

---

**¡Tu Sistema AgroNor está listo para producción!** 🎉
