// src/app/api/_helpers/auth.ts
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

export async function verifyToken() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  if (!token) {
    return { error: 'No token', status: 401 };
  }

  try {
    const secret = process.env.JWT_SECRET || 'secreto_super_seguro_fepi_turismo_2024';
    const decoded = jwt.verify(token, secret) as jwt.JwtPayload;
    return { decoded };
  } catch (err) {
    console.error('Auth error:', err);
    return { error: 'Invalid token', status: 403 };
  }
}