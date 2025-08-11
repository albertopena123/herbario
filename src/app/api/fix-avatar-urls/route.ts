import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/auth'

export async function GET() {
  try {
    // This is a one-time migration, commenting auth check for now
    // const session = await auth()
    // if (!session) {
    //   return NextResponse.json(
    //     { error: 'No autorizado' },
    //     { status: 401 }
    //   )
    // }

    // Find all users with avatars that don't use the API route
    const users = await prisma.user.findMany({
      where: {
        avatar: {
          not: null,
          startsWith: '/uploads/avatars/'
        }
      }
    })

    // Update each user's avatar URL to use the API route
    const updates = await Promise.all(
      users.map(async (user) => {
        if (user.avatar && user.avatar.startsWith('/uploads/avatars/')) {
          const filename = user.avatar.replace('/uploads/avatars/', '')
          const newUrl = `/api/uploads/avatars/${filename}`
          
          return prisma.user.update({
            where: { id: user.id },
            data: { avatar: newUrl }
          })
        }
        return null
      })
    )

    const updatedCount = updates.filter(u => u !== null).length

    return NextResponse.json({
      success: true,
      message: `Updated ${updatedCount} avatar URLs to use API route`,
      updatedUsers: updatedCount
    })
  } catch (error) {
    console.error('Error fixing avatar URLs:', error)
    return NextResponse.json(
      { error: 'Error al actualizar las URLs de avatares' },
      { status: 500 }
    )
  }
}