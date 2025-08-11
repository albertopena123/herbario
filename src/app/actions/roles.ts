'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import type { 
  Role, 
  RoleWithPermissions, 
  RoleWithFullDetails,
  CreateRoleInput, 
  UpdateRoleInput,
  ApiResponse,
  Module
} from '@/types'

/**
 * Obtener todos los roles con contador de usuarios
 */
export async function getRoles(): Promise<ApiResponse<Array<Role & { _count?: { users: number } }>>> {
  try {
    const roles = await prisma.role.findMany({
      include: {
        _count: {
          select: { users: true }
        }
      },
      orderBy: { name: 'asc' }
    })
    
    return {
      success: true,
      data: roles
    }
  } catch (error) {
    console.error('Error fetching roles:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al obtener los roles'
    return {
      success: false,
      error: errorMessage,
      data: []
    }
  }
}

/**
 * Obtener roles con cantidad de usuarios
 */
export async function getRolesWithUserCount() {
  try {
    const roles = await prisma.role.findMany({
      include: {
        _count: {
          select: { users: true }
        }
      },
      orderBy: { name: 'asc' }
    })
    return roles
  } catch (error) {
    console.error('Error fetching roles with count:', error)
    return []
  }
}

/**
 * Obtener un rol por ID con todos sus detalles
 */
export async function getRoleById(roleId: string): Promise<RoleWithFullDetails | null> {
  try {
    const role = await prisma.role.findUnique({
      where: { id: roleId },
      include: {
        permissions: {
          include: {
            permission: {
              include: {
                module: true
              }
            }
          }
        },
        _count: {
          select: { users: true }
        }
      }
    })
    return role as RoleWithFullDetails | null
  } catch (error) {
    console.error('Error fetching role:', error)
    return null
  }
}

/**
 * Crear un nuevo rol
 */
export async function createRole(data: CreateRoleInput): Promise<ApiResponse<Role>> {
  try {
    // Verificar si el nombre ya existe
    const existingRole = await prisma.role.findUnique({
      where: { name: data.name }
    })

    if (existingRole) {
      return { 
        success: false, 
        error: 'Ya existe un rol con ese nombre' 
      }
    }

    // Crear el rol
    const role = await prisma.role.create({
      data: {
        name: data.name,
        description: data.description,
        // Si se proporcionan permisos, conectarlos
        ...(data.permissions && data.permissions.length > 0 && {
          permissions: {
            create: data.permissions.map(permissionId => ({
              permissionId
            }))
          }
        })
      }
    })

    revalidatePath('/roles')
    return { 
      success: true, 
      data: role 
    }
  } catch (error) {
    console.error('Error creating role:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al crear el rol'
    return { 
      success: false, 
      error: errorMessage 
    }
  }
}

/**
 * Actualizar un rol existente
 */
export async function updateRole(
  roleId: string, 
  data: UpdateRoleInput
): Promise<ApiResponse<Role>> {
  try {
    // Verificar que el rol existe
    const existingRole = await prisma.role.findUnique({
      where: { id: roleId }
    })

    if (!existingRole) {
      return { 
        success: false, 
        error: 'El rol no existe' 
      }
    }

    // Verificar roles protegidos
    if (existingRole.name === 'superadmin' && data.name && data.name !== 'superadmin') {
      return { 
        success: false, 
        error: 'No se puede renombrar el rol superadmin' 
      }
    }

    // Si se está cambiando el nombre, verificar que no exista otro con ese nombre
    if (data.name && data.name !== existingRole.name) {
      const duplicateRole = await prisma.role.findUnique({
        where: { name: data.name }
      })

      if (duplicateRole) {
        return { 
          success: false, 
          error: 'Ya existe un rol con ese nombre' 
        }
      }
    }

    // Actualizar el rol
    const role = await prisma.role.update({
      where: { id: roleId },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.description !== undefined && { description: data.description })
      }
    })

    // Si se proporcionan permisos, actualizar las relaciones
    if (data.permissions !== undefined) {
      // Primero eliminar todos los permisos existentes
      await prisma.rolePermission.deleteMany({
        where: { roleId }
      })

      // Luego crear las nuevas relaciones
      if (data.permissions.length > 0) {
        await prisma.rolePermission.createMany({
          data: data.permissions.map(permissionId => ({
            roleId,
            permissionId
          }))
        })
      }
    }

    revalidatePath('/roles')
    return { 
      success: true, 
      data: role 
    }
  } catch (error) {
    console.error('Error updating role:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al actualizar el rol'
    return { 
      success: false, 
      error: errorMessage 
    }
  }
}

/**
 * Eliminar un rol
 */
export async function deleteRole(roleId: string): Promise<ApiResponse<void>> {
  try {
    // Verificar que el rol existe
    const role = await prisma.role.findUnique({
      where: { id: roleId },
      include: {
        _count: {
          select: { users: true }
        }
      }
    })

    if (!role) {
      return { 
        success: false, 
        error: 'El rol no existe' 
      }
    }

    // No permitir eliminar roles protegidos
    if (role.name === 'superadmin' || role.name === 'admin') {
      return { 
        success: false, 
        error: 'No se pueden eliminar roles del sistema' 
      }
    }

    // No permitir eliminar si hay usuarios asignados
    if (role._count.users > 0) {
      return { 
        success: false, 
        error: `No se puede eliminar el rol. Hay ${role._count.users} usuario(s) asignado(s)` 
      }
    }

    // Eliminar el rol (las relaciones con permisos se eliminan automáticamente por cascade)
    await prisma.role.delete({
      where: { id: roleId }
    })

    revalidatePath('/roles')
    return { 
      success: true, 
      data: undefined 
    }
  } catch (error) {
    console.error('Error deleting role:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al eliminar el rol'
    return { 
      success: false, 
      error: errorMessage 
    }
  }
}

/**
 * Obtener todos los permisos disponibles agrupados por módulo
 */
export async function getPermissionsGroupedByModule() {
  try {
    const modules = await prisma.module.findMany({
      where: { isActive: true },
      include: {
        permissions: true
      },
      orderBy: { order: 'asc' }
    })
    return modules
  } catch (error) {
    console.error('Error fetching permissions:', error)
    return []
  }
}

/**
 * Asignar permisos a un rol
 */
export async function assignPermissionsToRole(
  roleId: string,
  permissionIds: string[]
): Promise<ApiResponse<void>> {
  try {
    // Verificar que el rol existe
    const role = await prisma.role.findUnique({
      where: { id: roleId }
    })

    if (!role) {
      return { 
        success: false, 
        error: 'El rol no existe' 
      }
    }

    // Eliminar permisos existentes
    await prisma.rolePermission.deleteMany({
      where: { roleId }
    })

    // Crear nuevas asignaciones
    if (permissionIds.length > 0) {
      await prisma.rolePermission.createMany({
        data: permissionIds.map(permissionId => ({
          roleId,
          permissionId
        }))
      })
    }

    revalidatePath('/roles')
    return { 
      success: true, 
      data: undefined 
    }
  } catch (error) {
    console.error('Error assigning permissions:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al asignar permisos'
    return { 
      success: false, 
      error: errorMessage 
    }
  }
}

/**
 * Obtener módulos con sus permisos y los permisos del rol
 */
export async function getModulesWithPermissions(roleId: string): Promise<ApiResponse<{
  modules: Array<{
    id: string
    name: string
    displayName: string
    description: string | null
    icon: string | null
    route: string | null
    order: number
    isActive: boolean
    createdAt: Date
    updatedAt: Date
    permissions: Array<{
      id: string
      name: string
      displayName: string
      action: string
      moduleId: string
      createdAt: Date
    }>
  }>
  rolePermissions: Array<{
    permissionId: string
  }>
}>> {
  try {
    // Obtener todos los módulos activos con sus permisos
    const modules = await prisma.module.findMany({
      where: { isActive: true },
      include: {
        permissions: {
          select: {
            id: true,
            name: true,
            displayName: true,
            action: true,
            moduleId: true,
            createdAt: true
          }
        }
      },
      orderBy: { order: 'asc' }
    })

    // Obtener los permisos actuales del rol
    const rolePermissions = await prisma.rolePermission.findMany({
      where: { roleId },
      select: {
        permissionId: true
      }
    })

    // Type the response properly
    const typedModules = modules.map(module => ({
      ...module,
      permissions: module.permissions.map(p => ({
        ...p,
        action: p.action as string
      }))
    }))

    return {
      success: true,
      data: {
        modules: typedModules,
        rolePermissions
      }
    }
  } catch (error) {
    console.error('Error fetching modules with permissions:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al obtener los permisos'
    return {
      success: false,
      error: errorMessage
    }
  }
}

/**
 * Actualizar los permisos de un rol
 */
export async function updateRolePermissions(
  roleId: string,
  permissionIds: string[]
): Promise<ApiResponse<void>> {
  try {
    // Verificar que el rol existe
    const role = await prisma.role.findUnique({
      where: { id: roleId }
    })

    if (!role) {
      return { 
        success: false, 
        error: 'El rol no existe' 
      }
    }

    // Los roles del sistema mantienen todos los permisos
    if (role.name === 'superadmin' || role.name === 'admin') {
      return {
        success: false,
        error: 'No se pueden modificar los permisos de los roles del sistema'
      }
    }

    // Eliminar todos los permisos existentes del rol
    await prisma.rolePermission.deleteMany({
      where: { roleId }
    })

    // Crear las nuevas asignaciones de permisos
    if (permissionIds.length > 0) {
      await prisma.rolePermission.createMany({
        data: permissionIds.map(permissionId => ({
          roleId,
          permissionId
        }))
      })
    }

    revalidatePath('/roles')
    return {
      success: true,
      data: undefined
    }
  } catch (error) {
    console.error('Error updating role permissions:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al actualizar los permisos'
    return {
      success: false,
      error: errorMessage
    }
  }
}