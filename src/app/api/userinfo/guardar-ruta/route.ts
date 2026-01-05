import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '../../auth/route';
import { db } from '@/lib/db';

export async function GET() {
  const { decoded, error, status } = await verifyToken();
  if (error || !decoded) return NextResponse.json({ error }, { status });

  const userId = decoded.sub as string;
  const user = db.collection('usuarios').findById(userId);

  if (!user) {
    return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
  }

  return NextResponse.json({ guardados: user.guardados || [] });
}

export async function POST(req: NextRequest) {
  const { decoded, error, status } = await verifyToken();
  if (error || !decoded) return NextResponse.json({ error }, { status });

  const userId = decoded.sub as string;

  try {
    const ruta = await req.json();
    const user = db.collection('usuarios').findById(userId);

    if (!user) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    // Initialize guardados if missing
    if (!user.guardados) user.guardados = [];

    // Add new route
    user.guardados.push(ruta);

    // Update DB
    db.collection('usuarios').update(userId, { guardados: user.guardados });

    return NextResponse.json({ message: 'Ruta guardada con éxito', ruta });
  } catch (err) {
    console.error('Error en guardar-ruta:', err);
    return NextResponse.json({ error: 'Error al procesar la solicitud' }, { status: 500 });
  }
}
