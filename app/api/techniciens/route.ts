// /api/techniciens/route.js
import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const techniciens = await prisma.technicien.findMany();
    return NextResponse.json(techniciens, { status: 200 });
  } catch (error) {
    console.error('Error fetching techniciens:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des techniciens' },
      { status: 500 }
    );
  }
}