# Script para preparar y subir el proyecto a GitHub
# Sistema AgroNor

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  Sistema AgroNor - Setup Git/GitHub" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Variables
$projectPath = "c:\apps\Proyectos\Sistema-AgroNor"
$githubUser = Read-Host "Ingresa tu usuario de GitHub"
$repoName = "agronor"

# Cambiar al directorio del proyecto
Set-Location $projectPath

Write-Host "📂 Ubicación: $projectPath" -ForegroundColor Green
Write-Host ""

# Verificar si Git está instalado
try {
    $gitVersion = git --version
    Write-Host "✅ Git instalado: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Git no está instalado. Por favor instala Git desde https://git-scm.com/" -ForegroundColor Red
    exit
}

Write-Host ""

# Verificar si ya es un repositorio Git
if (Test-Path ".git") {
    Write-Host "⚠️  El directorio ya es un repositorio Git" -ForegroundColor Yellow
    $reinit = Read-Host "¿Deseas reinicializar? (s/n)"
    if ($reinit -eq "s") {
        Remove-Item -Recurse -Force .git
        git init
        Write-Host "✅ Repositorio reinicializado" -ForegroundColor Green
    }
} else {
    Write-Host "🔄 Inicializando repositorio Git..." -ForegroundColor Cyan
    git init
    Write-Host "✅ Repositorio inicializado" -ForegroundColor Green
}

Write-Host ""

# Verificar archivos a incluir
Write-Host "📋 Verificando archivos a incluir..." -ForegroundColor Cyan
$filesToAdd = git status --porcelain
$fileCount = ($filesToAdd | Measure-Object).Count
Write-Host "📊 Archivos a agregar: $fileCount" -ForegroundColor Yellow

Write-Host ""
Write-Host "⚠️  IMPORTANTE: Verifica que NO se incluyan:" -ForegroundColor Yellow
Write-Host "   - Archivos .env" -ForegroundColor Yellow
Write-Host "   - Carpetas node_modules/" -ForegroundColor Yellow
Write-Host "   - Carpetas dist/ o build/" -ForegroundColor Yellow
Write-Host "   - Backups de base de datos" -ForegroundColor Yellow
Write-Host ""

$continue = Read-Host "¿Continuar con el commit? (s/n)"
if ($continue -ne "s") {
    Write-Host "❌ Proceso cancelado" -ForegroundColor Red
    exit
}

# Agregar archivos
Write-Host ""
Write-Host "📦 Agregando archivos al staging..." -ForegroundColor Cyan
git add .
Write-Host "✅ Archivos agregados" -ForegroundColor Green

# Crear commit
Write-Host ""
$commitMessage = Read-Host "Mensaje del commit (Enter para usar mensaje por defecto)"
if ([string]::IsNullOrWhiteSpace($commitMessage)) {
    $commitMessage = "Initial commit: Sistema AgroNor v1.0.0 - Sistema completo de gestión empresarial"
}

Write-Host "💾 Creando commit..." -ForegroundColor Cyan
git commit -m "$commitMessage"
Write-Host "✅ Commit creado" -ForegroundColor Green

# Renombrar rama a main
Write-Host ""
Write-Host "🔄 Renombrando rama a 'main'..." -ForegroundColor Cyan
git branch -M main
Write-Host "✅ Rama renombrada" -ForegroundColor Green

# Configurar remoto
Write-Host ""
Write-Host "🔗 Configurando repositorio remoto..." -ForegroundColor Cyan
$remoteUrl = "https://github.com/$githubUser/$repoName.git"

# Verificar si ya existe un remoto
$existingRemote = git remote -v
if ($existingRemote -match "origin") {
    Write-Host "⚠️  Ya existe un remoto configurado" -ForegroundColor Yellow
    git remote remove origin
    Write-Host "   Remoto anterior eliminado" -ForegroundColor Yellow
}

git remote add origin $remoteUrl
Write-Host "✅ Remoto configurado: $remoteUrl" -ForegroundColor Green

# Mostrar información
Write-Host ""
Write-Host "📊 Resumen:" -ForegroundColor Cyan
Write-Host "   Usuario GitHub: $githubUser" -ForegroundColor White
Write-Host "   Repositorio: $repoName" -ForegroundColor White
Write-Host "   URL: $remoteUrl" -ForegroundColor White
Write-Host "   Rama: main" -ForegroundColor White

# Preguntar si desea hacer push
Write-Host ""
Write-Host "🚀 ¿Deseas hacer push al repositorio de GitHub ahora?" -ForegroundColor Cyan
Write-Host "   (Necesitarás tus credenciales de GitHub)" -ForegroundColor Yellow
$doPush = Read-Host "   Push a GitHub? (s/n)"

if ($doPush -eq "s") {
    Write-Host ""
    Write-Host "📤 Subiendo código a GitHub..." -ForegroundColor Cyan
    Write-Host "   (Si el repositorio ya tiene contenido, esto puede fallar)" -ForegroundColor Yellow
    
    try {
        git push -u origin main
        Write-Host ""
        Write-Host "✅ ¡Código subido exitosamente a GitHub!" -ForegroundColor Green
        Write-Host "🌐 Visita: https://github.com/$githubUser/$repoName" -ForegroundColor Cyan
    } catch {
        Write-Host ""
        Write-Host "⚠️  El push falló. Esto puede ocurrir si el repositorio remoto ya tiene contenido." -ForegroundColor Yellow
        Write-Host ""
        $forcePush = Read-Host "¿Deseas forzar el push? (ADVERTENCIA: esto sobrescribirá el contenido remoto) (s/n)"
        
        if ($forcePush -eq "s") {
            Write-Host "🔄 Forzando push..." -ForegroundColor Yellow
            git push -u origin main --force
            Write-Host "✅ Push forzado completado" -ForegroundColor Green
        } else {
            Write-Host "💡 Puedes hacer el push manualmente después con:" -ForegroundColor Cyan
            Write-Host "   git push -u origin main" -ForegroundColor White
        }
    }
} else {
    Write-Host ""
    Write-Host "💡 Para subir el código más tarde, ejecuta:" -ForegroundColor Cyan
    Write-Host "   git push -u origin main" -ForegroundColor White
}

# Crear backup de base de datos
Write-Host ""
Write-Host "💾 ¿Deseas crear un backup de la base de datos?" -ForegroundColor Cyan
$doBackup = Read-Host "   Crear backup? (s/n)"

if ($doBackup -eq "s") {
    Write-Host ""
    Write-Host "🔄 Creando backup..." -ForegroundColor Cyan
    Set-Location "$projectPath\backend"
    npm run backup
    Set-Location $projectPath
}

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  ✅ Proceso completado" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📚 Documentación disponible:" -ForegroundColor Cyan
Write-Host "   - README.md - Guía general del proyecto" -ForegroundColor White
Write-Host "   - GIT-COMMANDS.md - Comandos de Git útiles" -ForegroundColor White
Write-Host "   - CONTRIBUTING.md - Guía de contribución" -ForegroundColor White
Write-Host "   - DEPLOYMENT.md - Guía de despliegue" -ForegroundColor White
Write-Host ""

# Mantener la ventana abierta
Write-Host "Presiona cualquier tecla para salir..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
