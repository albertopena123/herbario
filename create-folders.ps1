# create-folders.ps1
# Script para crear estructura de carpetas en PowerShell

# Función para crear carpeta si no existe
function Create-Folder {
    param($Path)
    if (!(Test-Path -Path $Path)) {
        New-Item -ItemType Directory -Path $Path -Force | Out-Null
        Write-Host "✅ Creado: $Path" -ForegroundColor Green
    } else {
        Write-Host "⏭️  Ya existe: $Path" -ForegroundColor Yellow
    }
}

# Crear carpetas principales
$folders = @(
    "src/components",
    "src/lib",
    "src/hooks",
    "src/types",
    "src/app",
    
    # Components
    "src/components/ui",
    "src/components/auth",
    "src/components/modules",
    "src/components/layout",
    
    # Lib
    "src/lib/auth",
    "src/lib/db",
    "src/lib/utils",
    "src/lib/validations",
    
    # Hooks
    "src/hooks/auth",
    "src/hooks/queries",
    "src/hooks/mutations",
    
    # Types
    "src/types/schemas",
    "src/types/generated",
    
    # App
    "src/app/api",
    "src/app/dashboard",
    "src/app/(auth)",
    "src/app/api/auth",
    "src/app/(auth)/login",
    "src/app/(auth)/register",
    "src/app/dashboard/herbarium",
    "src/app/dashboard/users",
    "src/app/dashboard/settings",
    
    # Prisma
    "prisma/seed"
)

Write-Host "`n🚀 Creando estructura de carpetas..." -ForegroundColor Cyan

foreach ($folder in $folders) {
    Create-Folder -Path $folder
}

Write-Host "`n✨ Estructura de carpetas completada!" -ForegroundColor Magenta