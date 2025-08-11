import { PrismaClient, DocumentType, PermissionAction, FieldType } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...')

  // 1. Crear módulos del sistema
  const modules = [
    {
      name: 'dashboard',
      displayName: 'Dashboard',
      description: 'Panel de control y estadísticas',
      icon: 'LayoutDashboard',
      route: '/dashboard',
      order: 1
    },
    {
      name: 'specimens',
      displayName: 'Especímenes',
      description: 'Gestión de especímenes del herbario',
      icon: 'Leaf',
      route: '/specimens',
      order: 2
    },
    {
      name: 'identifications',
      displayName: 'Identificaciones',
      description: 'Gestión de identificaciones taxonómicas',
      icon: 'Microscope',
      route: '/identifications',
      order: 3
    },
    {
      name: 'loans',
      displayName: 'Préstamos',
      description: 'Gestión de préstamos de especímenes',
      icon: 'Coins',
      route: '/loans',
      order: 4
    },
    {
      name: 'users',
      displayName: 'Usuarios',
      description: 'Gestión de usuarios del sistema',
      icon: 'Users',
      route: '/users',
      order: 5
    },
    {
      name: 'roles',
      displayName: 'Roles',
      description: 'Gestión de roles y permisos',
      icon: 'Shield',
      route: '/roles',
      order: 6
    },
    {
      name: 'reports',
      displayName: 'Reportes',
      description: 'Generación de reportes y estadísticas',
      icon: 'FileText',
      route: '/reports',
      order: 7
    },
    {
      name: 'settings',
      displayName: 'Configuración',
      description: 'Configuración del sistema',
      icon: 'Settings',
      route: '/settings',
      order: 8
    }
  ]

  const createdModules = []
  for (const moduleData of modules) {
    const created = await prisma.module.upsert({
      where: { name: moduleData.name },
      update: {},
      create: moduleData
    })
    createdModules.push(created)
    console.log(`✅ Módulo creado: ${moduleData.displayName}`)
  }

  // 2. Crear permisos para cada módulo
  const actions = Object.values(PermissionAction)
  const permissions = []

  for (const mod of createdModules) {
    for (const action of actions) {
      const permission = await prisma.permission.upsert({
        where: {
          moduleId_action: {
            moduleId: mod.id,
            action: action
          }
        },
        update: {},
        create: {
          name: `${mod.name}.${action.toLowerCase()}`,
          displayName: `${getActionName(action)} ${mod.displayName}`,
          action: action,
          moduleId: mod.id
        }
      })
      permissions.push(permission)
    }
  }
  console.log(`✅ ${permissions.length} permisos creados`)

  // 3. Crear roles
  const roles = [
    {
      name: 'superadmin',
      description: 'Super Administrador con acceso total al sistema'
    },
    {
      name: 'admin',
      description: 'Administrador con acceso a gestión del herbario'
    },
    {
      name: 'moderator',
      description: 'Moderador con permisos de edición y revisión'
    },
    {
      name: 'user',
      description: 'Usuario regular con permisos básicos de consulta'
    }
  ]

  const createdRoles = []
  for (const role of roles) {
    const created = await prisma.role.upsert({
      where: { name: role.name },
      update: {},
      create: role
    })
    createdRoles.push(created)
    console.log(`✅ Rol creado: ${role.name}`)
  }

  // 4. Asignar permisos a los roles
  const rolePermissions = {
    superadmin: permissions, // Todos los permisos
    admin: permissions.filter(p => 
      !p.name.startsWith('roles.') || p.action === 'VIEW'
    ), // Todo excepto gestión de roles (solo ver)
    moderator: permissions.filter(p => 
      ['VIEW', 'CREATE', 'EDIT'].includes(p.action) && 
      !['users', 'roles', 'settings'].some(m => p.name.startsWith(`${m}.`))
    ), // Ver, crear y editar especímenes, identificaciones y préstamos
    user: permissions.filter(p => 
      p.action === 'VIEW' && 
      !['users', 'roles', 'settings'].some(m => p.name.startsWith(`${m}.`))
    ) // Solo ver contenido del herbario
  }

  // Asignar permisos a cada rol
  for (const [roleName, rolePerms] of Object.entries(rolePermissions)) {
    const role = createdRoles.find(r => r.name === roleName)
    if (!role) continue

    for (const permission of rolePerms) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId: permission.id
          }
        },
        update: {},
        create: {
          roleId: role.id,
          permissionId: permission.id
        }
      })
    }
    console.log(`✅ Permisos asignados al rol: ${roleName} (${rolePerms.length} permisos)`)
  }

  // 5. Crear usuarios de prueba
  const users = [
    {
      email: 'superadmin@herbario.com',
      username: 'superadmin',
      password: 'SuperAdmin123!',
      firstName: 'Super',
      lastName: 'Admin',
      role: 'superadmin',
      documentType: DocumentType.DNI,
      documentNumber: '00000001'
    },
    {
      email: 'admin@herbario.com',
      username: 'admin',
      password: 'Admin123!',
      firstName: 'Admin',
      lastName: 'Sistema',
      role: 'admin',
      documentType: DocumentType.DNI,
      documentNumber: '12345678'
    },
    {
      email: 'moderator@herbario.com',
      username: 'moderator',
      password: 'Moderator123!',
      firstName: 'Moderador',
      lastName: 'Herbario',
      role: 'moderator',
      documentType: DocumentType.DNI,
      documentNumber: '87654321'
    },
    {
      email: 'user@herbario.com',
      username: 'user',
      password: 'User123!',
      firstName: 'Usuario',
      lastName: 'Regular',
      role: 'user',
      documentType: DocumentType.DNI,
      documentNumber: '11223344'
    }
  ]

  for (const userData of users) {
    const { role: roleName, password, ...userInfo } = userData
    const hashedPassword = await bcrypt.hash(password, 10)
    const role = createdRoles.find(r => r.name === roleName)
    
    if (!role) continue

    await prisma.user.upsert({
      where: { email: userData.email },
      update: {},
      create: {
        ...userInfo,
        password: hashedPassword,
        emailVerified: true,
        roleId: role.id
      }
    })
    console.log(`✅ Usuario creado: ${userData.email} (Rol: ${roleName})`)
  }

  // 6. Crear configuraciones de campos para especímenes
  const fieldConfigurations = [
    // Información básica
    {
      category: 'basic',
      fieldName: 'catalogNumber',
      displayName: 'Número de Catálogo',
      fieldType: 'TEXT',
      isRequired: true,
      order: 1
    },
    {
      category: 'basic',
      fieldName: 'herbarium',
      displayName: 'Herbario',
      fieldType: 'TEXT',
      isRequired: false,
      order: 2
    },
    {
      category: 'basic',
      fieldName: 'collectionDate',
      displayName: 'Fecha de Colección',
      fieldType: 'DATE',
      isRequired: true,
      order: 3
    },
    // Taxonomía
    {
      category: 'taxonomy',
      fieldName: 'family',
      displayName: 'Familia',
      fieldType: 'TEXT',
      isRequired: true,
      order: 1
    },
    {
      category: 'taxonomy',
      fieldName: 'genus',
      displayName: 'Género',
      fieldType: 'TEXT',
      isRequired: true,
      order: 2
    },
    {
      category: 'taxonomy',
      fieldName: 'species',
      displayName: 'Especie',
      fieldType: 'TEXT',
      isRequired: true,
      order: 3
    },
    {
      category: 'taxonomy',
      fieldName: 'subspecies',
      displayName: 'Subespecie',
      fieldType: 'TEXT',
      isRequired: false,
      order: 4
    },
    {
      category: 'taxonomy',
      fieldName: 'author',
      displayName: 'Autor',
      fieldType: 'TEXT',
      isRequired: false,
      order: 5
    },
    // Localidad
    {
      category: 'location',
      fieldName: 'country',
      displayName: 'País',
      fieldType: 'SELECT',
      isRequired: true,
      options: ['Perú', 'Colombia', 'Ecuador', 'Brasil', 'Bolivia', 'Chile', 'Argentina'],
      order: 1
    },
    {
      category: 'location',
      fieldName: 'department',
      displayName: 'Departamento',
      fieldType: 'TEXT',
      isRequired: true,
      order: 2
    },
    {
      category: 'location',
      fieldName: 'province',
      displayName: 'Provincia',
      fieldType: 'TEXT',
      isRequired: true,
      order: 3
    },
    {
      category: 'location',
      fieldName: 'district',
      displayName: 'Distrito',
      fieldType: 'TEXT',
      isRequired: false,
      order: 4
    },
    {
      category: 'location',
      fieldName: 'locality',
      displayName: 'Localidad',
      fieldType: 'TEXT',
      isRequired: true,
      order: 5
    },
    {
      category: 'location',
      fieldName: 'coordinates',
      displayName: 'Coordenadas',
      fieldType: 'COORDINATES',
      isRequired: false,
      order: 6,
      helpText: 'Formato: latitud, longitud'
    },
    {
      category: 'location',
      fieldName: 'elevation',
      displayName: 'Elevación (m)',
      fieldType: 'NUMBER',
      isRequired: false,
      order: 7
    },
    // Hábitat
    {
      category: 'habitat',
      fieldName: 'habitat',
      displayName: 'Hábitat',
      fieldType: 'TEXT',
      isRequired: false,
      order: 1
    },
    {
      category: 'habitat',
      fieldName: 'phenology',
      displayName: 'Fenología',
      fieldType: 'MULTISELECT',
      isRequired: false,
      options: ['Vegetativo', 'Flores', 'Frutos', 'Semillas'],
      order: 2
    },
    {
      category: 'habitat',
      fieldName: 'abundance',
      displayName: 'Abundancia',
      fieldType: 'SELECT',
      isRequired: false,
      options: ['Raro', 'Escaso', 'Común', 'Abundante', 'Muy abundante'],
      order: 3
    },
    // Colector
    {
      category: 'collector',
      fieldName: 'collectorName',
      displayName: 'Nombre del Colector',
      fieldType: 'TEXT',
      isRequired: true,
      order: 1
    },
    {
      category: 'collector',
      fieldName: 'collectorNumber',
      displayName: 'Número del Colector',
      fieldType: 'TEXT',
      isRequired: true,
      order: 2
    },
    {
      category: 'collector',
      fieldName: 'additionalCollectors',
      displayName: 'Colectores Adicionales',
      fieldType: 'TEXT',
      isRequired: false,
      order: 3
    },
    // Notas
    {
      category: 'notes',
      fieldName: 'description',
      displayName: 'Descripción',
      fieldType: 'TEXT',
      isRequired: false,
      order: 1,
      helpText: 'Descripción detallada del espécimen'
    },
    {
      category: 'notes',
      fieldName: 'uses',
      displayName: 'Usos',
      fieldType: 'TEXT',
      isRequired: false,
      order: 2,
      helpText: 'Usos tradicionales o medicinales'
    },
    {
      category: 'notes',
      fieldName: 'notes',
      displayName: 'Notas Adicionales',
      fieldType: 'TEXT',
      isRequired: false,
      order: 3
    }
  ]

  for (const field of fieldConfigurations) {
    await prisma.fieldConfiguration.upsert({
      where: {
        category_fieldName: {
          category: field.category,
          fieldName: field.fieldName
        }
      },
      update: {},
      create: {
        ...field,
        fieldType: field.fieldType as FieldType,
        options: field.options || []
      }
    })
  }
  console.log(`✅ ${fieldConfigurations.length} configuraciones de campo creadas`)

  console.log('\n🎉 Seed completado exitosamente!')
  console.log('\n📝 Usuarios creados:')
  console.log('  - superadmin@herbario.com / SuperAdmin123!')
  console.log('  - admin@herbario.com / Admin123!')
  console.log('  - moderator@herbario.com / Moderator123!')
  console.log('  - user@herbario.com / User123!')
}

function getActionName(action: PermissionAction): string {
  const actionNames = {
    VIEW: 'Ver',
    CREATE: 'Crear',
    EDIT: 'Editar',
    DELETE: 'Eliminar',
    EXPORT: 'Exportar'
  }
  return actionNames[action] || action
}

main()
  .catch((e) => {
    console.error('❌ Error en el seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })