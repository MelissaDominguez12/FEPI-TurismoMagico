"use client";
import React, { useState } from "react";
import TermsModal from "./notificacion/Terminos";
import PrivacyModal from "./notificacion/Privacidad";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";

interface FormData {
  nombre_viajero: string;
  primer_Apellido_viajero: string;
  segundo_Apellido_viajero: string;
  correo_viajero: string;
  pass_viajero: string;
  sexo_viajero: string;
  fecha_nacimiento_viajero: string;
  telefono_viajero: string;
}

const FormInicioRegistro = () => {
  const router = useRouter();
  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [form, setForm] = useState<FormData>({
    nombre_viajero: "",
    primer_Apellido_viajero: "",
    segundo_Apellido_viajero: "",
    correo_viajero: "",
    pass_viajero: "",
    sexo_viajero: "",
    fecha_nacimiento_viajero: "",
    telefono_viajero: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null); // Limpiar mensajes previos

    try {
      const response = await fetch('/api/auth/register-usuario', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });

      if (response.ok) {
        const data = await response.json();
        // Guardar token en cookies
        Cookies.set('token', data.token);

        setStatus({ type: 'success', message: '¡Registro exitoso! Redirigiendo...' });

        // Redirigir con pequeño delay para leer el mensaje
        setTimeout(() => {
          router.push('/session/Acceso/Preferencias');
        }, 1500);

      } else {
        const errorData = await response.json();
        setStatus({ type: 'error', message: errorData.error || 'Error al registrar el usuario.' });
      }
    }
    catch (error) {
      setStatus({ type: 'error', message: 'Error de conexión. Inténtalo más tarde.' });
    }
  };

  return (
    <div className="max-w-md mx-auto p-8 rounded-lg">
      <h2 className="text-2xl font-bold mb-6">Regístrate Usuario</h2>


      {status && (
        <div className={`p-3 mb-4 rounded-lg text-sm font-medium ${status.type === 'success'
          ? 'bg-green-100 text-green-700 border border-green-200'
          : 'bg-red-100 text-red-700 border border-red-200'
          }`}>
          {status.message}
        </div>
      )}

      <form onSubmit={handleSubmit}>

        {/* campo primer nombre */}
        <label className="block text-sm mb-1" htmlFor="nombre_viajero">Nombre(s)</label>
        <input
          type="text"
          name="nombre_viajero"
          id="nombre_viajero"
          className="w-full p-2 rounded bg-detail border border-text text-text mb-4"
          placeholder="Tu nombre(s)"
          value={form.nombre_viajero}
          onChange={handleChange}
          required
        />

        {/* Campo primer apellido */}
        <label className="block text-sm mb-1" htmlFor="nombre_viajero">Primer apellido</label>
        <input
          type="text"
          name="primer_Apellido_viajero"
          id="primer_Apellido_viajero"
          className="w-full p-2 rounded bg-detail border border-text text-text mb-4"
          placeholder="Tu primer apellido"
          value={form.primer_Apellido_viajero}
          onChange={handleChange}
          required
        />

        {/* Campo segundo apellido */}
        <label className="block text-sm mb-1" htmlFor="nombre_viajero">Segundo apellido</label>
        <input
          type="text"
          name="segundo_Apellido_viajero"
          id="segundo_Apellido_viajero"
          className="w-full p-2 rounded bg-detail border border-text text-text mb-4"
          placeholder="Tu segundo apellido"
          value={form.segundo_Apellido_viajero}
          onChange={handleChange}
          required
        />

        {/* Campo correo */}
        <label className="block text-sm mb-1" htmlFor="correo_viajero">Correo</label>
        <input
          type="email"
          name="correo_viajero"
          id="correo_viajero"
          className="w-full p-2 rounded bg-detail border border-text text-text mb-4"
          placeholder="name@correo.com"
          value={form.correo_viajero}
          onChange={handleChange}
          required
        />


        {/* Campo contraseña */}
        <label className="block text-sm mb-1" htmlFor="pass_viajero">Contraseña</label>
        <input
          type="password"
          name="pass_viajero"
          id="pass_viajero"
          className="w-full p-2 rounded bg-detail border border-text text-text mb-4"
          value={form.pass_viajero}
          onChange={handleChange}
          required
        />

        {/* campo sexo */}
        <label className="block text-sm mb-1" htmlFor="sexo">Sexo</label>
        <select
          name="sexo_viajero"
          id="sexo_viajero"
          className="w-full p-2 rounded bg-detail border border-text text-text mb-4"
          value={form.sexo_viajero}
          onChange={handleChange}
          required
        >
          <option value="" disabled >Selecciona tu sexo</option>
          <option value="femenino">Femenino</option>
          <option value="masculino">Masculino</option>
          <option value="otro">Otro</option>
        </select>


        {/* Campo fecha de nacimiento */}
        <label className="block text-sm mb-1" htmlFor="fecha_nacimiento">Fecha de nacimiento</label>
        <input
          type="date"
          name="fecha_nacimiento_viajero"
          id="fecha_nacimiento_viajero"
          className="w-full p-2 rounded bg-detail border border-text text-text mb-4"
          value={form.fecha_nacimiento_viajero}
          onChange={handleChange}
          min="1900-01-01"
          max={new Date().toISOString().split('T')[0]}
          required
        />


        {/* Campo teléfono */}
        <label className="block text-sm mb-1" htmlFor="telefono">Teléfono</label>
        <input
          type="tel"
          name="telefono_viajero"
          id="telefono_viajero"
          className="w-full p-2 rounded bg-detail border border-text text-text mb-4"
          placeholder="10 dígitos"
          value={form.telefono_viajero}
          onChange={handleChange}
          required
        />


        {/* Campo Terminos y Politicas */}
        <div className="flex items-start mb-4">
          <input
            id="terms"
            type="checkbox"
            name="acceptTerms"
            // onChange={handleChange}
            className="mr-2 mt-1"
            required
          />
          <label htmlFor="terms" className="text-sm text-gray-400">
            Al registrarte, aceptas los{" "}
            <button
              type="button"
              onClick={() => setShowTerms(true)}
              className="underline text-blue-600 hover:text-blue-800 text-sm"
            >
              Términos de uso
            </button>{" "}
            y{" "}
            <button
              type="button"
              onClick={() => setShowPrivacy(true)}
              className="underline text-blue-600 hover:text-blue-800 text-sm"
            >
              Política de privacidad
            </button>
          </label>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 transition-colors"
        >
          Crear cuenta
        </button>
      </form>

      <TermsModal open={showTerms} onClose={() => setShowTerms(false)} />
      <PrivacyModal open={showPrivacy} onClose={() => setShowPrivacy(false)} />
    </div>
  );
};

export default FormInicioRegistro;
