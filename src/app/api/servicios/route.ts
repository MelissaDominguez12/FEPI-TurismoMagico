import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const eventos = db.collection('servicios').find();
    return NextResponse.json({ eventos });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch eventos' }, { status: 500 });
  }
}
