'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { auth } from '@/auth'
import { Prisma } from '@prisma/client'
import type {
  Specimen,
  SpecimenData,
  SpecimenFormInput,
  SpecimenFilters,
  PaginatedSpecimens,
  SpecimenStatistics,
  ApiResponse,
  IdentificationFormInput,
  LoanFormInput,
  SpecimenImage
} from '@/types'
import { SpecimenStatus, ImageType, LoanStatus } from '@/types'

/**
 * Obtener especímenes con filtros y paginación
 */
export async function getSpecimens(
  filters?: SpecimenFilters,
  page: number = 1,
  pageSize: number = 10
): Promise<ApiResponse<PaginatedSpecimens>> {
  try {
    const skip = (page - 1) * pageSize

    // Construir condiciones de filtrado
    const where: Prisma.SpecimenWhereInput = {}

    if (filters) {
      if (filters.status && filters.status.length > 0) {
        where.status = { in: filters.status }
      }

      if (filters.family && filters.family.length > 0) {
        where.family = { in: filters.family }
      }

      if (filters.collector && filters.collector.length > 0) {
        where.collectorId = { in: filters.collector }
      }

      if (filters.isVerified !== undefined) {
        where.isVerified = filters.isVerified
      }

      if (filters.isDigitized !== undefined) {
        where.isDigitized = filters.isDigitized
      }

      if (filters.searchTerm) {
        where.OR = [
          { catalogNumber: { contains: filters.searchTerm, mode: 'insensitive' } },
          { family: { contains: filters.searchTerm, mode: 'insensitive' } },
          { scientificName: { contains: filters.searchTerm, mode: 'insensitive' } },
          { herbarium: { contains: filters.searchTerm, mode: 'insensitive' } }
        ]
      }

      if (filters.hasImages) {
        where.images = { some: {} }
      }

      if (filters.hasLoans) {
        where.loans = { some: { status: 'ACTIVE' } }
      }
    }

    // Obtener el total de registros
    const total = await prisma.specimen.count({ where })

    // Obtener los especímenes
    const specimens = await prisma.specimen.findMany({
      where,
      include: {
        collector: {
          select: {
            id: true,
            email: true,
            username: true,
            firstName: true,
            lastName: true
          }
        },
        images: {
          take: 1,
          orderBy: { createdAt: 'desc' }
        },
        identifications: {
          where: { isCurrent: true },
          take: 1,
          include: {
            identifier: {
              select: {
                id: true,
                firstName: true,
                lastName: true
              }
            }
          }
        },
        loans: {
          where: { status: 'ACTIVE' },
          take: 1
        },
        _count: {
          select: {
            images: true,
            identifications: true,
            loans: true
          }
        }
      },
      skip,
      take: pageSize,
      orderBy: { createdAt: 'desc' }
    })

    // Map Prisma result to Specimen type, handling the differences
    const formattedSpecimens: Specimen[] = specimens.map(specimen => {
      const { _count, ...specimenData } = specimen
      return {
        ...specimenData,
        data: specimenData.data as SpecimenData,
        status: specimenData.status as SpecimenStatus,
        images: specimenData.images?.map(img => ({
          id: img.id,
          specimenId: img.specimenId,
          url: img.url,
          thumbnailUrl: img.thumbnailUrl,
          type: img.type as ImageType,
          metadata: img.metadata as Record<string, string | number | boolean | null>,
          createdAt: img.createdAt
        })),
        identifications: specimenData.identifications?.map(id => ({
          id: id.id,
          specimenId: id.specimenId,
          identifiedBy: id.identifiedBy,
          identifier: id.identifier,
          family: id.family,
          scientificName: id.scientificName,
          notes: id.notes,
          identificationDate: id.identificationDate,
          isCurrent: id.isCurrent,
          createdAt: id.createdAt
        })),
        loans: specimenData.loans?.map(loan => ({
          id: loan.id,
          specimenId: loan.specimenId,
          borrowerName: loan.borrowerName,
          institution: loan.institution,
          purpose: loan.purpose,
          loanDate: loan.loanDate,
          expectedReturn: loan.expectedReturn,
          actualReturn: loan.actualReturn,
          status: loan.status as LoanStatus,
          notes: loan.notes,
          createdAt: loan.createdAt
        }))
      } as Specimen
    })
    
    return {
      success: true,
      data: {
        specimens: formattedSpecimens,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize)
      }
    }
  } catch (error) {
    console.error('Error fetching specimens:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al obtener especímenes'
    return {
      success: false,
      error: errorMessage
    }
  }
}

/**
 * Obtener un espécimen por ID
 */
export async function getSpecimenById(id: string): Promise<ApiResponse<Specimen>> {
  try {
    const specimen = await prisma.specimen.findUnique({
      where: { id },
      include: {
        collector: true,
        images: {
          orderBy: { createdAt: 'desc' }
        },
        identifications: {
          include: {
            identifier: true
          },
          orderBy: { createdAt: 'desc' }
        },
        loans: {
          orderBy: { createdAt: 'desc' }
        }
      }
    })

    if (!specimen) {
      return {
        success: false,
        error: 'Espécimen no encontrado'
      }
    }

    return {
      success: true,
      data: specimen as Specimen
    }
  } catch (error) {
    console.error('Error fetching specimen:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al obtener el espécimen'
    return {
      success: false,
      error: errorMessage
    }
  }
}

/**
 * Obtener espécimen por número de catálogo
 */
export async function getSpecimenByCatalogNumber(catalogNumber: string): Promise<ApiResponse<Specimen>> {
  try {
    const specimen = await prisma.specimen.findUnique({
      where: { catalogNumber },
      include: {
        collector: true,
        images: true,
        identifications: {
          include: {
            identifier: true
          }
        },
        loans: true
      }
    })

    if (!specimen) {
      return {
        success: false,
        error: 'Espécimen no encontrado'
      }
    }

    return {
      success: true,
      data: specimen as Specimen
    }
  } catch (error) {
    console.error('Error fetching specimen:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al obtener el espécimen'
    return {
      success: false,
      error: errorMessage
    }
  }
}

/**
 * Cargar imagen de espécimen
 */
export async function uploadSpecimenImage(
  specimenId: string,
  imageData: string, // Base64
  type: ImageType,
  filename?: string
): Promise<ApiResponse<SpecimenImage>> {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return {
        success: false,
        error: 'No autorizado'
      }
    }

    // Aquí deberías implementar la lógica real de carga a un servicio de almacenamiento
    // Por ahora, simularemos guardando la URL en la base de datos
    
    // Simulación: normalmente subirías a S3, Cloudinary, etc.
    const url = `https://via.placeholder.com/800x600?text=${filename || 'specimen'}`
    const thumbnailUrl = `https://via.placeholder.com/200x150?text=${filename || 'specimen'}`

    const image = await prisma.specimenImage.create({
      data: {
        specimenId,
        url,
        thumbnailUrl,
        type,
        metadata: {
          filename,
          uploadedBy: session.user.id,
          uploadedAt: new Date().toISOString()
        }
      }
    })

    revalidatePath('/specimens')
    revalidatePath(`/specimens/${specimenId}`)

    return {
      success: true,
      data: image as SpecimenImage
    }
  } catch (error) {
    console.error('Error uploading image:', error)
    return {
      success: false,
      error: 'Error al cargar la imagen'
    }
  }
}

/**
 * Eliminar imagen de espécimen
 */
export async function deleteSpecimenImage(imageId: string): Promise<ApiResponse<void>> {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return {
        success: false,
        error: 'No autorizado'
      }
    }

    const image = await prisma.specimenImage.findUnique({
      where: { id: imageId },
      select: { specimenId: true, url: true }
    })

    if (!image) {
      return {
        success: false,
        error: 'Imagen no encontrada'
      }
    }

    // Intentar eliminar el archivo físico si existe
    try {
      const fileName = image.url.split('/').pop()
      if (fileName && (image.url.startsWith('/uploads/') || image.url.startsWith('/api/uploads/'))) {
        const fs = await import('fs/promises')
        const path = await import('path')
        const filePath = path.join(process.cwd(), 'public', 'uploads', 'specimens', fileName)
        await fs.unlink(filePath)
      }
    } catch (error) {
      console.error('Error eliminando archivo físico:', error)
      // Continuar aunque falle la eliminación del archivo
    }

    // Eliminar de la base de datos
    await prisma.specimenImage.delete({
      where: { id: imageId }
    })

    revalidatePath('/specimens')
    revalidatePath(`/specimens/${image.specimenId}`)

    return {
      success: true
    }
  } catch (error) {
    console.error('Error deleting image:', error)
    return {
      success: false,
      error: 'Error al eliminar la imagen'
    }
  }
}

/**
 * Exportar especímenes
 */
interface ExportOptions {
  includeImages?: boolean
  includeIdentifications?: boolean
  includeLoans?: boolean
  includeMetadata?: boolean
}

export async function exportSpecimens(
  filters?: SpecimenFilters,
  options?: ExportOptions
): Promise<ApiResponse<Record<string, unknown>[]>> {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return {
        success: false,
        error: 'No autorizado'
      }
    }

    // Construir condiciones de filtrado
    const where: Prisma.SpecimenWhereInput = {}

    if (filters) {
      if (filters.status && filters.status.length > 0) {
        where.status = { in: filters.status }
      }

      if (filters.family && filters.family.length > 0) {
        where.family = { in: filters.family }
      }

      if (filters.isVerified !== undefined) {
        where.isVerified = filters.isVerified
      }

      if (filters.isDigitized !== undefined) {
        where.isDigitized = filters.isDigitized
      }

      if (filters.searchTerm) {
        where.OR = [
          { catalogNumber: { contains: filters.searchTerm, mode: 'insensitive' } },
          { family: { contains: filters.searchTerm, mode: 'insensitive' } },
          { scientificName: { contains: filters.searchTerm, mode: 'insensitive' } }
        ]
      }
    }

    // Obtener especímenes con relaciones según las opciones
    const specimens = await prisma.specimen.findMany({
      where,
      include: {
        collector: true,
        images: options?.includeImages || false,
        identifications: options?.includeIdentifications ? {
          include: { identifier: true }
        } : false,
        loans: options?.includeLoans || false
      },
      orderBy: { createdAt: 'desc' }
    })

    // Formatear los datos para exportación
    const formattedData = specimens.map(specimen => {
      const base: Record<string, unknown> = {
        catalogNumber: specimen.catalogNumber,
        herbarium: specimen.herbarium,
        family: specimen.family,
        scientificName: specimen.scientificName,
        status: specimen.status,
        isVerified: specimen.isVerified,
        isDigitized: specimen.isDigitized,
        collector: specimen.collector ? 
          `${specimen.collector.firstName} ${specimen.collector.lastName}` : '',
      }

      // Agregar datos del JSON
      if (specimen.data && typeof specimen.data === 'object') {
        const data = specimen.data as Record<string, unknown>
        base.collectionDate = data.collectionDate
        base.country = data.country
        base.stateProvince = data.stateProvince
        base.locality = data.locality
        base.decimalLatitude = data.decimalLatitude
        base.decimalLongitude = data.decimalLongitude
        base.minimumElevationInMeters = data.minimumElevationInMeters
        base.habitat = data.habitat
        base.plantDescription = data.plantDescription
        base.fieldNotes = data.fieldNotes
        base.vernacularName = Array.isArray(data.vernacularName) 
          ? (data.vernacularName as string[]).join(', ') 
          : data.vernacularName
        base.uses = data.uses
      }

      // Agregar metadatos si se solicita
      if (options?.includeMetadata) {
        base.createdAt = specimen.createdAt
        base.updatedAt = specimen.updatedAt
      }

      // Agregar imágenes si se solicita
      if (options?.includeImages && specimen.images) {
        base.imageCount = specimen.images.length
        base.imageUrls = specimen.images.map(img => img.url).join('; ')
      }

      // Agregar identificaciones si se solicita
      if (options?.includeIdentifications && specimen.identifications) {
        base.identificationCount = specimen.identifications.length
        const current = specimen.identifications.find(id => id.isCurrent)
        if (current) {
          base.currentIdentification = current.scientificName
          // Cast necesario porque TypeScript no infiere la inclusión condicional
          const currentWithIdentifier = current as typeof current & { 
            identifier?: { firstName: string; lastName: string } 
          }
          base.identifiedBy = currentWithIdentifier.identifier ? 
            `${currentWithIdentifier.identifier.firstName} ${currentWithIdentifier.identifier.lastName}` : 
            current.identifiedBy
        }
      }

      // Agregar préstamos si se solicita
      if (options?.includeLoans && specimen.loans) {
        base.loanCount = specimen.loans.length
        const activeLoan = specimen.loans.find(loan => loan.status === 'ACTIVE')
        if (activeLoan) {
          base.activeLoanTo = activeLoan.borrowerName
          base.activeLoanInstitution = activeLoan.institution
        }
      }

      return base
    })

    return {
      success: true,
      data: formattedData
    }
  } catch (error) {
    console.error('Error exporting specimens:', error)
    return {
      success: false,
      error: 'Error al exportar los especímenes'
    }
  }
}

/**
 * Crear un nuevo espécimen
 */
export async function createSpecimen(input: SpecimenFormInput): Promise<ApiResponse<Specimen>> {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return {
        success: false,
        error: 'No autorizado'
      }
    }

    // Verificar que el número de catálogo no exista
    const existing = await prisma.specimen.findUnique({
      where: { catalogNumber: input.catalogNumber }
    })

    if (existing) {
      return {
        success: false,
        error: 'El número de catálogo ya existe'
      }
    }

    const specimen = await prisma.specimen.create({
      data: {
        catalogNumber: input.catalogNumber,
        herbarium: input.herbarium,
        family: input.family,
        scientificName: input.scientificName,
        data: input.data as Prisma.InputJsonValue,
        status: input.status || 'DRAFT',
        isVerified: input.isVerified || false,
        isDigitized: input.isDigitized || false,
        collectorId: session.user.id
      },
      include: {
        collector: true
      }
    })

    revalidatePath('/specimens')
    
    return {
      success: true,
      data: specimen as Specimen,
      message: 'Espécimen creado exitosamente'
    }
  } catch (error) {
    console.error('Error creating specimen:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al crear el espécimen'
    return {
      success: false,
      error: errorMessage
    }
  }
}

/**
 * Actualizar un espécimen
 */
export async function updateSpecimen(
  id: string,
  input: Partial<SpecimenFormInput>
): Promise<ApiResponse<Specimen>> {
  try {
    // Verificar que el espécimen existe
    const existing = await prisma.specimen.findUnique({
      where: { id }
    })

    if (!existing) {
      return {
        success: false,
        error: 'Espécimen no encontrado'
      }
    }

    // Si se está cambiando el número de catálogo, verificar que no exista
    if (input.catalogNumber && input.catalogNumber !== existing.catalogNumber) {
      const duplicate = await prisma.specimen.findUnique({
        where: { catalogNumber: input.catalogNumber }
      })

      if (duplicate) {
        return {
          success: false,
          error: 'El número de catálogo ya existe'
        }
      }
    }

    const specimen = await prisma.specimen.update({
      where: { id },
      data: {
        catalogNumber: input.catalogNumber,
        herbarium: input.herbarium,
        family: input.family,
        scientificName: input.scientificName,
        data: input.data as Prisma.InputJsonValue,
        status: input.status,
        isVerified: input.isVerified,
        isDigitized: input.isDigitized
      },
      include: {
        collector: true,
        images: true,
        identifications: {
          include: {
            identifier: true
          }
        },
        loans: true
      }
    })

    revalidatePath('/specimens')
    revalidatePath(`/specimens/${id}`)
    
    return {
      success: true,
      data: specimen as Specimen,
      message: 'Espécimen actualizado exitosamente'
    }
  } catch (error) {
    console.error('Error updating specimen:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al actualizar el espécimen'
    return {
      success: false,
      error: errorMessage
    }
  }
}

/**
 * Eliminar un espécimen
 */
export async function deleteSpecimen(id: string): Promise<ApiResponse<void>> {
  try {
    // Verificar que el espécimen existe
    const specimen = await prisma.specimen.findUnique({
      where: { id },
      include: {
        loans: {
          where: { status: 'ACTIVE' }
        }
      }
    })

    if (!specimen) {
      return {
        success: false,
        error: 'Espécimen no encontrado'
      }
    }

    // No permitir eliminar si tiene préstamos activos
    if (specimen.loans.length > 0) {
      return {
        success: false,
        error: 'No se puede eliminar un espécimen con préstamos activos'
      }
    }

    // Eliminar el espécimen (las relaciones se eliminan en cascada)
    await prisma.specimen.delete({
      where: { id }
    })

    revalidatePath('/specimens')
    
    return {
      success: true,
      message: 'Espécimen eliminado exitosamente'
    }
  } catch (error) {
    console.error('Error deleting specimen:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al eliminar el espécimen'
    return {
      success: false,
      error: errorMessage
    }
  }
}

/**
 * Cambiar el estado de un espécimen
 */
export async function updateSpecimenStatus(
  id: string,
  status: SpecimenStatus
): Promise<ApiResponse<Specimen>> {
  try {
    const specimen = await prisma.specimen.update({
      where: { id },
      data: { status },
      include: {
        collector: true
      }
    })

    revalidatePath('/specimens')
    revalidatePath(`/specimens/${id}`)
    
    return {
      success: true,
      data: specimen as Specimen,
      message: `Estado cambiado a ${status}`
    }
  } catch (error) {
    console.error('Error updating specimen status:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al cambiar el estado'
    return {
      success: false,
      error: errorMessage
    }
  }
}

/**
 * Verificar un espécimen
 */
export async function verifySpecimen(id: string): Promise<ApiResponse<Specimen>> {
  try {
    const specimen = await prisma.specimen.update({
      where: { id },
      data: { isVerified: true },
      include: {
        collector: true
      }
    })

    revalidatePath('/specimens')
    revalidatePath(`/specimens/${id}`)
    
    return {
      success: true,
      data: specimen as Specimen,
      message: 'Espécimen verificado exitosamente'
    }
  } catch (error) {
    console.error('Error verifying specimen:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al verificar el espécimen'
    return {
      success: false,
      error: errorMessage
    }
  }
}

/**
 * Marcar un espécimen como digitalizado
 */
export async function digitizeSpecimen(id: string): Promise<ApiResponse<Specimen>> {
  try {
    const specimen = await prisma.specimen.update({
      where: { id },
      data: { isDigitized: true },
      include: {
        collector: true
      }
    })

    revalidatePath('/specimens')
    revalidatePath(`/specimens/${id}`)
    
    return {
      success: true,
      data: specimen as Specimen,
      message: 'Espécimen marcado como digitalizado'
    }
  } catch (error) {
    console.error('Error digitizing specimen:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al digitalizar el espécimen'
    return {
      success: false,
      error: errorMessage
    }
  }
}

/**
 * Agregar una identificación a un espécimen
 */
export async function addIdentification(input: IdentificationFormInput): Promise<ApiResponse<void>> {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return {
        success: false,
        error: 'No autorizado'
      }
    }

    // Si es la identificación actual, marcar las demás como no actuales
    if (input.isCurrent) {
      await prisma.identification.updateMany({
        where: { specimenId: input.specimenId },
        data: { isCurrent: false }
      })
    }

    await prisma.identification.create({
      data: {
        specimenId: input.specimenId,
        identifiedBy: session.user.id,
        family: input.family,
        scientificName: input.scientificName,
        notes: input.notes,
        identificationDate: new Date(input.identificationDate),
        isCurrent: input.isCurrent || false
      }
    })

    // Si es la identificación actual, actualizar el espécimen
    if (input.isCurrent) {
      await prisma.specimen.update({
        where: { id: input.specimenId },
        data: {
          family: input.family,
          scientificName: input.scientificName
        }
      })
    }

    revalidatePath(`/specimens/${input.specimenId}`)
    
    return {
      success: true,
      message: 'Identificación agregada exitosamente'
    }
  } catch (error) {
    console.error('Error adding identification:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al agregar la identificación'
    return {
      success: false,
      error: errorMessage
    }
  }
}

/**
 * Crear un préstamo
 */
export async function createLoan(input: LoanFormInput): Promise<ApiResponse<void>> {
  try {
    await prisma.loan.create({
      data: {
        specimenId: input.specimenId,
        borrowerName: input.borrowerName,
        institution: input.institution,
        purpose: input.purpose,
        loanDate: new Date(input.loanDate),
        expectedReturn: new Date(input.expectedReturn),
        notes: input.notes,
        status: 'ACTIVE'
      }
    })

    revalidatePath(`/specimens/${input.specimenId}`)
    revalidatePath('/loans')
    
    return {
      success: true,
      message: 'Préstamo creado exitosamente'
    }
  } catch (error) {
    console.error('Error creating loan:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al crear el préstamo'
    return {
      success: false,
      error: errorMessage
    }
  }
}

/**
 * Devolver un préstamo
 */
export async function returnLoan(loanId: string): Promise<ApiResponse<void>> {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return {
        success: false,
        error: 'No autorizado'
      }
    }

    // Verificar que el préstamo existe y está activo
    const loan = await prisma.loan.findUnique({
      where: { id: loanId }
    })

    if (!loan) {
      return {
        success: false,
        error: 'Préstamo no encontrado'
      }
    }

    if (loan.status !== 'ACTIVE') {
      return {
        success: false,
        error: 'El préstamo no está activo'
      }
    }

    // Actualizar el préstamo
    await prisma.loan.update({
      where: { id: loanId },
      data: {
        status: 'RETURNED',
        actualReturn: new Date()
      }
    })

    revalidatePath(`/specimens/${loan.specimenId}`)
    revalidatePath('/loans')
    
    return {
      success: true,
      message: 'Préstamo devuelto exitosamente'
    }
  } catch (error) {
    console.error('Error returning loan:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al devolver el préstamo'
    return {
      success: false,
      error: errorMessage
    }
  }
}

/**
 * Obtener estadísticas de especímenes
 */
export async function getSpecimenStatistics(): Promise<ApiResponse<SpecimenStatistics>> {
  try {
    const [
      total,
      statusCounts,
      familyCounts,
      verified,
      digitized,
      withImages,
      activeLoans,
      recentAdditions
    ] = await Promise.all([
      // Total de especímenes
      prisma.specimen.count(),
      
      // Conteo por estado
      prisma.specimen.groupBy({
        by: ['status'],
        _count: true
      }),
      
      // Top 10 familias
      prisma.specimen.groupBy({
        by: ['family'],
        _count: true,
        orderBy: {
          _count: {
            family: 'desc'
          }
        },
        take: 10
      }),
      
      // Verificados
      prisma.specimen.count({
        where: { isVerified: true }
      }),
      
      // Digitalizados
      prisma.specimen.count({
        where: { isDigitized: true }
      }),
      
      // Con imágenes
      prisma.specimen.count({
        where: {
          images: {
            some: {}
          }
        }
      }),
      
      // Préstamos activos
      prisma.loan.count({
        where: { status: 'ACTIVE' }
      }),
      
      // Adiciones recientes (últimos 30 días)
      prisma.specimen.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
          }
        }
      })
    ])

    // Formatear conteos por estado
    const byStatus: Record<string, number> = {}
    statusCounts.forEach(item => {
      byStatus[item.status] = item._count
    })

    // Formatear conteos por familia
    const byFamily = familyCounts.map(item => ({
      family: item.family,
      count: item._count
    }))

    return {
      success: true,
      data: {
        total,
        byStatus: byStatus as Record<SpecimenStatus, number>,
        byFamily,
        verified,
        digitized,
        withImages,
        activeLoans,
        recentAdditions
      }
    }
  } catch (error) {
    console.error('Error fetching statistics:', error)
    const errorMessage = error instanceof Error ? error.message : 'Error al obtener estadísticas'
    return {
      success: false,
      error: errorMessage
    }
  }
}

/**
 * Obtener familias únicas para filtros
 */
export async function getUniqueFamilies(): Promise<ApiResponse<string[]>> {
  try {
    const families = await prisma.specimen.findMany({
      select: { family: true },
      distinct: ['family'],
      orderBy: { family: 'asc' }
    })

    return {
      success: true,
      data: families.map(f => f.family)
    }
  } catch (error) {
    console.error('Error fetching families:', error)
    return {
      success: false,
      error: 'Error al obtener familias',
      data: []
    }
  }
}

/**
 * Obtener colectores para filtros
 */
export async function getCollectors(): Promise<ApiResponse<Array<{ id: string; name: string }>>> {
  try {
    const collectors = await prisma.user.findMany({
      where: {
        specimens: {
          some: {}
        }
      },
      select: {
        id: true,
        firstName: true,
        lastName: true
      },
      orderBy: { firstName: 'asc' }
    })

    return {
      success: true,
      data: collectors.map(c => ({
        id: c.id,
        name: `${c.firstName} ${c.lastName}`
      }))
    }
  } catch (error) {
    console.error('Error fetching collectors:', error)
    return {
      success: false,
      error: 'Error al obtener colectores',
      data: []
    }
  }
}