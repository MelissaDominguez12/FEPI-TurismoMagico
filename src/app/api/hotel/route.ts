import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const hoteles = db.collection('hoteles').find();
    return NextResponse.json({ hoteles });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch hoteles' }, { status: 500 });
  }
}
