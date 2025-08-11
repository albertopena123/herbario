import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { unlink } from 'fs/promises'
import path from 'path'
import { prisma } from '@/lib/prisma'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ imageId: string }> }
) {
  try {
    // Verificar autenticación
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'No autorizado' },
        { status: 401 }
      )
    }

    const { imageId } = await params

    // Buscar la imagen en la base de datos
    const image = await prisma.specimenImage.findUnique({
      where: { id: imageId }
    })

    if (!image) {
      return NextResponse.json(
        { success: false, error: 'Imagen no encontrada' },
        { status: 404 }
      )
    }

    // Intentar eliminar el archivo físico
    try {
      const fileName = image.url.split('/').pop()
      if (fileName) {
        const filePath = path.join(process.cwd(), 'public', 'uploads', 'specimens', fileName)
        await unlink(filePath)
      }
    } catch (error) {
      console.error('Error eliminando archivo físico:', error)
      // Continuar con la eliminación de la base de datos aunque falle el archivo
    }

    // Eliminar de la base de datos
    await prisma.specimenImage.delete({
      where: { id: imageId }
    })

    return NextResponse.json({
      success: true,
      message: 'Imagen eliminada correctamente'
    })
  } catch (error) {
    console.error('Error deleting image:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Error al eliminar la imagen' 
      },
      { status: 500 }
    )
  }
}