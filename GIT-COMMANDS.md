# 📝 Guía de Comandos para Git y GitHub

## Pasos para subir el proyecto a GitHub

### 1. Inicializar Git (si no está inicializado)
```bash
cd c:\apps\Proyectos\Sistema-AgroNor
git init
```

### 2. Configurar usuario de Git (si no está configurado)
```bash
git config --global user.name "Tu Nombre"
git config --global user.email "tu-email@example.com"
```

### 3. Agregar todos los archivos al staging
```bash
git add .
```

### 4. Verificar qué archivos se van a subir
```bash
git status
```

### 5. Crear el primer commit
```bash
git commit -m "Initial commit: Sistema AgroNor v1.0.0 - Sistema completo de gestión empresarial con dashboard, clientes, productos, pedidos, cobranzas y control de stock"
```

### 6. Renombrar la rama principal a 'main' (si es necesario)
```bash
git branch -M main
```

### 7. Conectar con el repositorio remoto de GitHub
```bash
git remote add origin https://github.com/tu-usuario/agronor.git
```

**Nota**: Reemplaza `tu-usuario` con tu nombre de usuario de GitHub.

### 8. Verificar la conexión remota
```bash
git remote -v
```

### 9. Subir el código a GitHub
```bash
git push -u origin main
```

**Nota**: Si el repositorio ya tiene contenido, puedes necesitar forzar el push:
```bash
git push -u origin main --force
```

---

## Comandos para futuras actualizaciones

### Verificar cambios
```bash
git status
```

### Agregar cambios específicos
```bash
git add archivo.ts
# O todos los cambios
git add .
```

### Crear commit
```bash
git commit -m "Descripción del cambio"
```

### Subir cambios
```bash
git push
```

### Ver historial
```bash
git log --oneline
```

### Crear una rama nueva
```bash
git checkout -b feature/nueva-funcionalidad
```

### Cambiar de rama
```bash
git checkout main
```

### Fusionar rama
```bash
git checkout main
git merge feature/nueva-funcionalidad
```

---

## Crear un backup antes de subir

### Opción 1: Backup de la base de datos
```bash
cd backend
npm run backup
```

### Opción 2: Backup completo del proyecto (sin node_modules)
```bash
# Crear carpeta de backup
mkdir ..\Sistema-AgroNor-Backup

# Copiar todo excepto node_modules y dist
robocopy . ..\Sistema-AgroNor-Backup /E /XD node_modules dist .git backups
```

---

## Verificar qué archivos se están ignorando

```bash
git check-ignore -v *
```

---

## Comandos útiles para GitHub

### Ver el estado del repositorio remoto
```bash
git remote show origin
```

### Traer cambios del repositorio remoto
```bash
git pull origin main
```

### Ver diferencias antes de commit
```bash
git diff
```

### Deshacer cambios en un archivo
```bash
git checkout -- archivo.ts
```

### Ver ramas
```bash
git branch -a
```

---

## 🔐 Autenticación con GitHub

Si GitHub te pide autenticación, tienes dos opciones:

### Opción 1: Personal Access Token (Recomendado)
1. Ve a GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Click en "Generate new token (classic)"
3. Dale un nombre descriptivo: "Sistema AgroNor"
4. Selecciona permisos: `repo` (todos los sub-permisos)
5. Click en "Generate token"
6. **COPIA EL TOKEN** (no lo verás de nuevo)
7. Cuando hagas `git push`, usa el token como contraseña

### Opción 2: SSH Key
1. Generar clave SSH:
```bash
ssh-keygen -t ed25519 -C "tu-email@example.com"
```

2. Copiar la clave pública:
```bash
cat ~/.ssh/id_ed25519.pub
```

3. Agregar en GitHub → Settings → SSH and GPG keys → New SSH key

4. Cambiar la URL del remoto a SSH:
```bash
git remote set-url origin git@github.com:tu-usuario/agronor.git
```

---

## ✅ Checklist antes de subir a GitHub

- [ ] Archivo `.gitignore` creado
- [ ] Archivo `.env` NO incluido (usar `.env.example`)
- [ ] README.md actualizado
- [ ] Contraseñas cambiadas de valores por defecto
- [ ] node_modules NO incluidos
- [ ] Backup de base de datos creado
- [ ] Todos los archivos compilados excluidos (dist/, build/)

---

## 🚀 Comando rápido para todo el proceso

```bash
cd c:\apps\Proyectos\Sistema-AgroNor
git init
git add .
git commit -m "Initial commit: Sistema AgroNor v1.0.0"
git branch -M main
git remote add origin https://github.com/tu-usuario/agronor.git
git push -u origin main
```

---

## 📞 Ayuda

Si encuentras problemas:
- Verifica que `.gitignore` esté funcionando: `git status`
- Si hay conflictos: `git pull origin main --rebase`
- Para forzar push (con cuidado): `git push --force`
