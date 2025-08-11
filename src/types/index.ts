/**
 * Archivo centralizado de tipos para toda la aplicación
 * Esto evita duplicación y problemas de sincronización de tipos
 */

import { DocumentType } from '@prisma/client'

// Tipos base que corresponden con el esquema de Prisma
export interface Role {
  id: string
  name: string
  description: string | null
  createdAt: Date
  updatedAt: Date
}

// Tipos adicionales para Roles
export interface Permission {
  id: string
  name: string
  description: string | null
  moduleId: string
  module?: Module
  createdAt: Date
  updatedAt: Date
}

export interface Module {
  id: string
  name: string
  displayName: string
  description: string | null
  icon: string | null
  route: string | null
  order: number
  isActive: boolean
  permissions?: Permission[]
  createdAt: Date
  updatedAt: Date
}

export interface RolePermission {
  id: string
  roleId: string
  permissionId: string
  role?: Role
  permission?: Permission
  createdAt: Date
}

// Tipos con relaciones para Roles
export interface RoleWithPermissions extends Role {
  permissions: RolePermission[]
}

export interface RoleWithUsers extends Role {
  users: User[]
  _count?: {
    users: number
  }
}

export interface RoleWithFullDetails extends Role {
  permissions: Array<{
    permission: Permission & {
      module: Module
    }
  }>
  _count: {
    users: number
  }
}

export interface User {
  id: string
  email: string
  username: string
  firstName: string
  lastName: string
  avatar: string | null
  emailVerified: boolean
  isActive: boolean
  documentType: DocumentType | null
  documentNumber: string | null
  phone: string | null
  address: string | null
  roleId: string
  role?: Role
  createdAt: Date
  updatedAt: Date
}

// Tipo para el usuario con rol incluido (común en consultas)
export interface UserWithRole extends User {
  role: Role
}

// Tipo para el contexto de autenticación
export interface AuthUser {
  id: string
  name: string
  email: string
  avatar: string | null
}

// Tipos para formularios y acciones
export interface CreateUserInput {
  email: string
  username: string
  password: string
  firstName: string
  lastName: string
  roleId: string
  documentType?: DocumentType
  documentNumber?: string
  phone?: string
  address?: string
  isActive?: boolean
}

export interface UpdateUserInput {
  email?: string
  username?: string
  firstName?: string
  lastName?: string
  roleId?: string
  documentType?: DocumentType
  documentNumber?: string
  phone?: string
  address?: string
  isActive?: boolean
  password?: string
}

// Tipos para formularios y acciones de Roles
export interface CreateRoleInput {
  name: string
  description?: string
  permissions?: string[] // Array de IDs de permisos
}

export interface UpdateRoleInput {
  name?: string
  description?: string
  permissions?: string[] // Array de IDs de permisos
}

export interface AssignPermissionsInput {
  roleId: string
  permissionIds: string[]
}

// Tipos para respuestas de API
export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

// Re-export specimen types
export * from './specimens'