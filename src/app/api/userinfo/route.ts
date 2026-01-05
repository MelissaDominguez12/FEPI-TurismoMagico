import { NextResponse } from 'next/server';
import { verifyToken } from '../auth/route';
import { db } from '@/lib/db';

export async function GET() {
  const { decoded, error, status } = await verifyToken();

  if (error || !decoded) {
    return NextResponse.json({ error: error || 'Invalid token' }, { status: status || 401 });
  }

  const userId = decoded.sub as string;

  if (!userId) {
    return NextResponse.json({ error: 'Token missing subject' }, { status: 401 });
  }

  const user = db.collection('usuarios').findById(userId);

  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  // Remove password
  const { password, ...userData } = user;

  return NextResponse.json({
    userId,
    role: (decoded as any).role,
    userData
  });
}

export async function POST() {
  // Reusing the same verification logic for "full" info if requested via POST
  // The previous implementation used POST for "full" info.
  return GET();
}

export async function PATCH(req: Request) {
  const { decoded, error, status } = await verifyToken();

  if (error || !decoded) {
    return NextResponse.json({ error }, { status });
  }

  const userId = decoded.sub as string;
  if (!userId) {
    return NextResponse.json({ error: 'Token missing subject' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const updatedUser = db.collection('usuarios').update(userId, body);

    if (!updatedUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const { password, ...safeUser } = updatedUser;

    return NextResponse.json({
      message: 'Perfil actualizado',
      user: safeUser
    });
  } catch (err) {
    console.error('ERROR PATCH /api/userinfo', err);
    return NextResponse.json({ error: 'Error actualizando usuario' }, { status: 500 });
  }
}