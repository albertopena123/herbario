import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { prisma } from '@/lib/prisma'
import { ImageType } from '@/types'

export async function POST(request: NextRequest) {
  try {
    // Verificar autenticación
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'No autorizado' },
        { status: 401 }
      )
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const specimenId = formData.get('specimenId') as string
    const imageType = formData.get('imageType') as ImageType
    
    if (!file || !specimenId) {
      return NextResponse.json(
        { success: false, error: 'Archivo o ID de espécimen no proporcionado' },
        { status: 400 }
      )
    }

    // Verificar que el espécimen existe
    const specimen = await prisma.specimen.findUnique({
      where: { id: specimenId }
    })

    if (!specimen) {
      return NextResponse.json(
        { success: false, error: 'Espécimen no encontrado' },
        { status: 404 }
      )
    }

    // Convertir archivo a buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Crear nombre único para el archivo
    const timestamp = Date.now()
    const originalName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
    const fileName = `${specimenId}_${timestamp}_${originalName}`
    
    // Definir rutas - siempre usar public/uploads
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'specimens')
    const filePath = path.join(uploadsDir, fileName)
    
    // Crear directorio si no existe
    await mkdir(uploadsDir, { recursive: true })
    
    // Guardar archivo
    await writeFile(filePath, buffer)
    
    // URLs directas a la carpeta public (sin /api)
    const url = `/uploads/specimens/${fileName}`
    const thumbnailUrl = url // Por ahora usamos la misma URL, podrías generar thumbnails aquí
    
    // Guardar en base de datos
    const image = await prisma.specimenImage.create({
      data: {
        specimenId,
        url,
        thumbnailUrl,
        type: imageType || ImageType.SPECIMEN,
        metadata: {
          filename: file.name,
          size: file.size,
          mimeType: file.type,
          uploadedBy: session.user.id,
          uploadedAt: new Date().toISOString()
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: image
    })
  } catch (error) {
    console.error('Error uploading image:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Error al cargar la imagen' 
      },
      { status: 500 }
    )
  }
}

// Configurar el tamaño máximo del body (10MB)
export const runtime = 'nodejs'