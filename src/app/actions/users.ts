'use server'

import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { revalidatePath } from 'next/cache'
import { DocumentType } from '@prisma/client'

export async function getUsersWithRoles() {
  try {
    const users = await prisma.user.findMany({
      include: {
        role: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })
    return users
  } catch (error) {
    console.error('Error fetching users:', error)
    return []
  }
}

export async function getRoles() {
  try {
    const roles = await prisma.role.findMany({
      orderBy: {
        name: 'asc',
      },
    })
    return roles
  } catch (error) {
    console.error('Error fetching roles:', error)
    return []
  }
}

export async function createUser(data: {
  email: string
  username: string
  password: string
  firstName: string
  lastName: string
  roleId: string
  documentType: DocumentType
  documentNumber: string
  phone?: string
  address?: string
  isActive?: boolean
}) {
  try {
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: data.email },
          { username: data.username },
          { documentNumber: data.documentNumber },
        ],
      },
    })

    if (existingUser) {
      if (existingUser.email === data.email) {
        throw new Error('El email ya está registrado')
      }
      if (existingUser.username === data.username) {
        throw new Error('El nombre de usuario ya está en uso')
      }
      if (existingUser.documentNumber === data.documentNumber) {
        throw new Error('El número de documento ya está registrado')
      }
    }

    const hashedPassword = await bcrypt.hash(data.password, 10)

    const user = await prisma.user.create({
      data: {
        ...data,
        password: hashedPassword,
        emailVerified: false,
      },
      include: {
        role: true,
      },
    })

    revalidatePath('/users')
    return { success: true, user }
  } catch (error) {
    console.error('Error creating user:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al crear el usuario'
    return { success: false, error: errorMessage }
  }
}

export async function updateUser(
  userId: string,
  data: {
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
) {
  try {
    // Verificar duplicados solo si se están cambiando estos campos
    if (data.email || data.username || data.documentNumber) {
      const existingUser = await prisma.user.findFirst({
        where: {
          AND: [
            { id: { not: userId } },
            {
              OR: [
                data.email ? { email: data.email } : {},
                data.username ? { username: data.username } : {},
                data.documentNumber ? { documentNumber: data.documentNumber } : {},
              ],
            },
          ],
        },
      })

      if (existingUser) {
        if (data.email && existingUser.email === data.email) {
          throw new Error('El email ya está registrado')
        }
        if (data.username && existingUser.username === data.username) {
          throw new Error('El nombre de usuario ya está en uso')
        }
        if (data.documentNumber && existingUser.documentNumber === data.documentNumber) {
          throw new Error('El número de documento ya está registrado')
        }
      }
    }

    // Si se proporciona una nueva contraseña, hashearla
    const updateData = { ...data }
    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 10)
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      include: {
        role: true,
      },
    })

    revalidatePath('/users')
    return { success: true, user }
  } catch (error) {
    console.error('Error updating user:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al actualizar el usuario'
    return { success: false, error: errorMessage }
  }
}

export async function deleteUser(userId: string) {
  try {
    // Verificar que no sea el último superadmin
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    })

    if (user?.role.name === 'superadmin') {
      const superadminCount = await prisma.user.count({
        where: {
          role: {
            name: 'superadmin',
          },
        },
      })

      if (superadminCount <= 1) {
        throw new Error('No se puede eliminar el último superadministrador')
      }
    }

    await prisma.user.delete({
      where: { id: userId },
    })

    revalidatePath('/users')
    return { success: true }
  } catch (error) {
    console.error('Error deleting user:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al eliminar el usuario'
    return { success: false, error: errorMessage }
  }
}

export async function toggleUserStatus(userId: string, isActive: boolean) {
  try {
    const user = await prisma.user.update({
      where: { id: userId },
      data: { isActive },
    })

    revalidatePath('/users')
    return { success: true, user }
  } catch (error) {
    console.error('Error toggling user status:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al cambiar el estado del usuario'
    return { success: false, error: errorMessage }
  }
}