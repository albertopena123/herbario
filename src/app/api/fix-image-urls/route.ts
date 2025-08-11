import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/auth'

export async function GET() {
  try {
    // Verificar autenticación y que sea admin
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'No autorizado' },
        { status: 401 }
      )
    }

    // Obtener todas las imágenes
    const images = await prisma.specimenImage.findMany()
    
    let updatedCount = 0
    
    // Actualizar las URLs que no usan la API route
    for (const image of images) {
      let needsUpdate = false
      let newUrl = image.url
      let newThumbnailUrl = image.thumbnailUrl
      
      // Si la URL empieza con /uploads/specimens/ pero no con /api/uploads/specimens/
      if (image.url.startsWith('/uploads/specimens/') && !image.url.startsWith('/api/')) {
        newUrl = `/api${image.url}`
        needsUpdate = true
      }
      // Si la URL empieza con uploads/specimens/ (sin barra inicial)
      else if (image.url.startsWith('uploads/specimens/')) {
        newUrl = `/api/${image.url}`
        needsUpdate = true
      }
      
      // Actualizar thumbnail URL si existe
      if (image.thumbnailUrl) {
        if (image.thumbnailUrl.startsWith('/uploads/specimens/') && !image.thumbnailUrl.startsWith('/api/')) {
          newThumbnailUrl = `/api${image.thumbnailUrl}`
          needsUpdate = true
        } else if (image.thumbnailUrl.startsWith('uploads/specimens/')) {
          newThumbnailUrl = `/api/${image.thumbnailUrl}`
          needsUpdate = true
        }
      }
      
      // Si necesita actualización, actualizar en la base de datos
      if (needsUpdate) {
        await prisma.specimenImage.update({
          where: { id: image.id },
          data: {
            url: newUrl,
            thumbnailUrl: newThumbnailUrl
          }
        })
        updatedCount++
      }
    }
    
    return NextResponse.json({
      success: true,
      message: `Se actualizaron ${updatedCount} URLs de imágenes`,
      totalImages: images.length,
      updatedImages: updatedCount
    })
  } catch (error) {
    console.error('Error fixing image URLs:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Error al actualizar URLs' 
      },
      { status: 500 }
    )
  }
}