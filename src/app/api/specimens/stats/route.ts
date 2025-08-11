import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const total = await prisma.specimen.count();

    const stats = {
      total,
      medicinal: Math.floor(total * 0.3),
      aromatic: Math.floor(total * 0.2),
      ornamental: Math.floor(total * 0.4),
      native: Math.floor(total * 0.25)
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching specimen stats:', error);
    return NextResponse.json({
      total: 0,
      medicinal: 0,
      aromatic: 0,
      ornamental: 0,
      native: 0
    }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';