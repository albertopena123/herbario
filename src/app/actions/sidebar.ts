'use server'

import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function getSidebarData() {
  const session = await auth()
  
  if (!session?.user?.email) {
    return null
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: {
      role: {
        include: {
          permissions: {
            include: {
              permission: {
                include: {
                  module: true
                }
              }
            }
          }
        }
      }
    }
  })

  if (!user) {
    return null
  }

  // Obtener módulos únicos con permisos
  const modulesMap = new Map()
  
  user.role.permissions.forEach(rolePermission => {
    const moduleData = rolePermission.permission.module
    const action = rolePermission.permission.action
    
    if (!modulesMap.has(moduleData.id)) {
      modulesMap.set(moduleData.id, {
        id: moduleData.id,
        name: moduleData.name,
        displayName: moduleData.displayName,
        icon: moduleData.icon,
        route: moduleData.route,
        order: moduleData.order,
        permissions: []
      })
    }
    
    modulesMap.get(moduleData.id).permissions.push(action)
  })

  // Ordenar módulos
  const modules = Array.from(modulesMap.values()).sort((a, b) => a.order - b.order)

  return {
    user: {
      id: user.id,
      name: `${user.firstName} ${user.lastName}`,
      email: user.email,
      avatar: user.avatar || null,
      role: user.role.name,
      username: user.username
    },
    modules
  }
}