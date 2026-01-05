import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const atributos = db.collection('atributos').find();
    return NextResponse.json({ atributos });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch atributos' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { ids } = await req.json();
    const allAtributos = db.collection('atributos').find();

    // Filter by IDs
    const filtered = allAtributos.filter((a) => ids.includes(a.id) || ids.includes(a._id));

    return NextResponse.json({ atributos: filtered });
  } catch (err) {
    return NextResponse.json({ error: 'Error fetching atributos' }, { status: 500 });
  }
}