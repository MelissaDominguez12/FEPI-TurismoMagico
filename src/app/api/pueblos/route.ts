import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const pueblos = db.collection('pueblos').find();
    return NextResponse.json({ pueblos });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch pueblos' }, { status: 500 });
  }
}
