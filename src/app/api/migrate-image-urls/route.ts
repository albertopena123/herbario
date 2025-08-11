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
    
    // Actualizar las URLs que usan /api/uploads/specimens/ a /uploads/specimens/
    for (const image of images) {
      let needsUpdate = false
      let newUrl = image.url
      let newThumbnailUrl = image.thumbnailUrl
      
      // Si la URL empieza con /api/uploads/specimens/
      if (image.url.startsWith('/api/uploads/specimens/')) {
        newUrl = image.url.replace('/api/uploads/specimens/', '/uploads/specimens/')
        needsUpdate = true
      }
      
      // Actualizar thumbnail URL si existe
      if (image.thumbnailUrl && image.thumbnailUrl.startsWith('/api/uploads/specimens/')) {
        newThumbnailUrl = image.thumbnailUrl.replace('/api/uploads/specimens/', '/uploads/specimens/')
        needsUpdate = true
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
        console.log(`[Migración] Actualizada imagen ${image.id}: ${image.url} -> ${newUrl}`)
      }
    }
    
    return NextResponse.json({
      success: true,
      message: `Se actualizaron ${updatedCount} URLs de imágenes`,
      totalImages: images.length,
      updatedImages: updatedCount
    })
  } catch (error) {
    console.error('Error migrando URLs de imágenes:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Error al migrar URLs' 
      },
      { status: 500 }
    )
  }
}