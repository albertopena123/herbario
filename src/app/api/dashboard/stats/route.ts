import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // Get total counts
    const [
      totalSpecimens,
      publishedSpecimens,
      digitizedSpecimens,
      totalImages,
      recentSpecimens,
      specimensByFamily
    ] = await Promise.all([
      // Total specimens
      prisma.specimen.count(),
      
      // Published specimens
      prisma.specimen.count({
        where: { status: 'PUBLISHED' }
      }),
      
      // Digitized specimens
      prisma.specimen.count({
        where: { isDigitized: true }
      }),
      
      // Total images
      prisma.specimenImage.count(),
      
      // Recent specimens (last 5)
      prisma.specimen.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          scientificName: true,
          catalogNumber: true,
          createdAt: true,
          status: true
        }
      }),
      
      // Specimens grouped by family (top 5)
      prisma.specimen.groupBy({
        by: ['family'],
        _count: {
          family: true
        },
        orderBy: {
          _count: {
            family: 'desc'
          }
        },
        take: 5
      })
    ]);

    // Calculate monthly growth (simplified - comparing with last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const lastMonthCount = await prisma.specimen.count({
      where: {
        createdAt: {
          lt: thirtyDaysAgo
        }
      }
    });
    
    const thisMonthCount = await prisma.specimen.count({
      where: {
        createdAt: {
          gte: thirtyDaysAgo
        }
      }
    });
    
    const monthlyGrowth = lastMonthCount > 0 
      ? Math.round(((thisMonthCount / lastMonthCount) * 100) - 100)
      : 100;

    // Format the response
    const stats = {
      totalSpecimens,
      publishedSpecimens,
      digitizedSpecimens,
      totalImages,
      recentSpecimens: recentSpecimens.map(s => ({
        id: s.id,
        scientificName: s.scientificName,
        catalogNumber: s.catalogNumber,
        createdAt: s.createdAt.toISOString(),
        status: s.status
      })),
      specimensByFamily: specimensByFamily.map(item => ({
        family: item.family,
        count: item._count.family
      })),
      monthlyGrowth: Math.max(0, monthlyGrowth), // Ensure non-negative
      thisMonthCount,
      lastMonthCount
    };

    return NextResponse.json(stats, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard statistics' },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';