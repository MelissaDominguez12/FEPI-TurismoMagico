import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    // Mapear 'restaurante' a 'alimentos' en la DB
    const restaurantes = db.collection('alimentos').find();
    return NextResponse.json({ restaurantes });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch restaurantes' }, { status: 500 });
  }
}
