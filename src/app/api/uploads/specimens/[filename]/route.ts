import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import path from 'path'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await params
    
    console.log('[Image API] Solicitando imagen:', filename)
    
    // Validar que el filename es seguro (no permite path traversal)
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      console.log('[Image API] Filename inválido:', filename)
      return new NextResponse('Invalid filename', { status: 400 })
    }
    
    // Construir la ruta del archivo
    const filePath = path.join(process.cwd(), 'public', 'uploads', 'specimens', filename)
    console.log('[Image API] Ruta del archivo:', filePath)
    
    // Leer el archivo como Buffer
    const fileBuffer = await readFile(filePath)
    console.log('[Image API] Archivo leído, tamaño:', fileBuffer.length, 'bytes')
    
    // Determinar el content type basado en la extensión
    let contentType = 'application/octet-stream'
    if (filename.endsWith('.jpg') || filename.endsWith('.jpeg')) {
      contentType = 'image/jpeg'
    } else if (filename.endsWith('.png')) {
      contentType = 'image/png'
    } else if (filename.endsWith('.gif')) {
      contentType = 'image/gif'
    } else if (filename.endsWith('.webp')) {
      contentType = 'image/webp'
    }
    
    // Convertir Buffer a Uint8Array para NextResponse
    const fileData = new Uint8Array(fileBuffer)
    
    // Retornar la imagen con headers optimizados para performance
    return new NextResponse(fileData, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Length': fileBuffer.length.toString(),
        'ETag': `"${filename}-${fileBuffer.length}"`,
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (error) {
    console.error('[Image API] Error sirviendo imagen:', error)
    console.error('[Image API] Detalles del error:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      code: (error as NodeJS.ErrnoException)?.code || 'N/A'
    })
    return new NextResponse('Image not found', { status: 404 })
  }
}