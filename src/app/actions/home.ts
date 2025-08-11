'use server'

import { prisma } from '@/lib/prisma'
import { Specimen, SpecimenImage } from '@prisma/client'

export type SpecimenWithImages = Specimen & {
  images: SpecimenImage[]
}

export async function getLatestSpecimens(limit: number = 3): Promise<SpecimenWithImages[]> {
  try {
    // Primero intentamos obtener especímenes publicados y digitalizados
    let specimens = await prisma.specimen.findMany({
      where: {
        status: 'PUBLISHED',
        isDigitized: true
      },
      include: {
        images: {
          take: 1
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: limit
    })

    console.log('[getLatestSpecimens] Especímenes PUBLISHED encontrados:', specimens.length)

    // Si no hay especímenes publicados, obtenemos los últimos con imágenes
    if (specimens.length === 0) {
      specimens = await prisma.specimen.findMany({
        where: {
          images: {
            some: {} // Que tengan al menos una imagen
          }
        },
        include: {
          images: {
            take: 1
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: limit
      })
      console.log('[getLatestSpecimens] Especímenes con imágenes encontrados:', specimens.length)
    }

    // Log de las URLs de imágenes
    specimens.forEach((specimen, index) => {
      console.log(`[getLatestSpecimens] Espécimen ${index + 1}:`, {
        id: specimen.id,
        catalogNumber: specimen.catalogNumber,
        imageCount: specimen.images.length,
        imageUrl: specimen.images[0]?.url || 'Sin imagen'
      })
    })

    // Las URLs ya vienen correctas de la base de datos con el formato /api/uploads/specimens/
    return specimens
  } catch (error) {
    console.error('Error fetching latest specimens:', error)
    return []
  }
}

export async function getSpecimenStats() {
  try {
    // Contar todos los especímenes, no solo los publicados
    const total = await prisma.specimen.count()

    // Por ahora, retornamos valores estáticos para las categorías
    // En el futuro, se pueden agregar campos específicos a la base de datos
    // o usar una búsqueda más compleja en el campo JSON
    return {
      total,
      medicinal: Math.floor(total * 0.3),
      aromatic: Math.floor(total * 0.2),
      ornamental: Math.floor(total * 0.4),
      native: Math.floor(total * 0.25)
    }
  } catch (error) {
    console.error('Error fetching specimen stats:', error)
    return {
      total: 0,
      medicinal: 0,
      aromatic: 0,
      ornamental: 0,
      native: 0
    }
  }
}