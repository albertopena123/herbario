import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '3');

    // Primero intentamos obtener especímenes publicados y digitalizados
    let specimens = await prisma.specimen.findMany({
      where: {
        status: 'PUBLISHED',
        isDigitized: true
      },
      include: {
        images: true
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: limit
    });

    // Si no hay especímenes publicados, obtenemos los últimos con imágenes
    if (specimens.length === 0) {
      specimens = await prisma.specimen.findMany({
        where: {
          images: {
            some: {}
          }
        },
        include: {
          images: true
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: limit
      });
    }

    // Formatear los datos para el frontend
    const featuredPlants = specimens.map(specimen => {
      const data = specimen.data as Record<string, unknown>;
      // Corregir la URL de la imagen para que use la API
      let imageUrl = specimen.images[0]?.url || null;
      if (imageUrl && imageUrl.startsWith('/uploads/')) {
        // Convertir /uploads/specimens/... a /api/uploads/specimens/...
        imageUrl = `/api${imageUrl}`;
      }
      
      return {
        id: specimen.id,
        name: (data.nombreComun as string) || specimen.scientificName,
        scientific: specimen.scientificName,
        family: specimen.family,
        uses: (data.usosMedicinales as string) || (data.descripcion as string) || 'Sin descripción disponible',
        image: imageUrl,
        catalogNumber: specimen.catalogNumber,
        collectionDate: (data.fechaColeccion as string) || null,
        location: (data.localidad as string) || null,
        habitat: (data.habitat as string) || null,
        altitude: (data.altitud as string) || null
      };
    });

    // Headers optimizados para performance
    return NextResponse.json(featuredPlants, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        'CDN-Cache-Control': 'max-age=60',
      }
    });
  } catch (error) {
    console.error('Error fetching featured specimens:', error);
    return NextResponse.json([], { status: 500 });
  }
}

export const dynamic = 'force-dynamic';