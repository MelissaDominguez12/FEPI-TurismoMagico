import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
    try {
        const {
            nombre_viajero,
            primer_Apellido_viajero,
            segundo_Apellido_viajero,
            correo_viajero,
            pass_viajero,
            sexo_viajero,
            fecha_nacimiento_viajero,
            telefono_viajero
        } = await req.json();

        if (!nombre_viajero || !correo_viajero || !pass_viajero) {
            return NextResponse.json({ error: 'Faltan campos obligatorios' }, { status: 400 });
        }

        // Check if user exists
        const existingUser = db.collection('usuarios').findOne((u) => u.correo === correo_viajero);
        if (existingUser) {
            return NextResponse.json({ error: 'El correo ya está registrado' }, { status: 400 });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(pass_viajero, salt);

        const newUser = db.collection('usuarios').create({
            nombre: nombre_viajero,
            apellido_paterno: primer_Apellido_viajero,
            apellido_materno: segundo_Apellido_viajero,
            correo: correo_viajero,
            password: hashedPassword,
            sexo: sexo_viajero,
            fechaNacimiento: fecha_nacimiento_viajero,
            telefono: telefono_viajero,
            role: 'user',
            preferencias: [], // Inicializar preferencias vacías
            createdAt: new Date().toISOString()
        });

        // Remove password from response
        const { password: _, ...userWithoutPass } = newUser;

        return NextResponse.json({ message: 'Usuario registrado exitosamente', user: userWithoutPass }, { status: 201 });
    } catch (error) {
        console.error('Register error:', error);
        return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
    }
}
