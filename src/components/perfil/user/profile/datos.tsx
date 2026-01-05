"use client";
import React from 'react'
import { calcularEdad } from './datosFunctions'
// import { useEffect } from 'react';

interface DatosInfoProps {
  img?: string;
  rol?: string;
  editable?: boolean;
  formData?: any;
  setFormData?: (data: any) => void;
}

const DatosInfo: React.FC<DatosInfoProps> = ({
  img = "/user/img_usuario.png",
  rol = "No disponible",
  editable = false,
  formData = {},
  setFormData = () => { },
}) => {
  const [showAvatarModal, setShowAvatarModal] = React.useState(false);

  // Extraer campos de formData o asignar valor por defecto
  // const {
  //   nombre,
  //   nombre_viajero,
  //   primer_apellido,
  //   segundo_apellido,
  //   fecha_nacimiento,
  //   sexo,
  //   profesion,
  //   email
  // } = formData || {};

  // useEffect(() => {
  //   console.log("DatosInfo formData:", formData);
  // }, [formData]);

  // Versión mejorada de formatearFecha
  interface FormatearFechaOptions {
    locale?: string;
    options?: Intl.DateTimeFormatOptions;
  }

  const formatearFecha = (
    fechaISO: string | undefined,
    opts?: FormatearFechaOptions
  ): string | null => {
    if (!fechaISO) return null;

    try {
      const fecha = new Date(fechaISO);
      // Validación extra para fechas inválidas
      if (isNaN(fecha.getTime())) return null;

      return fecha.toLocaleDateString(
        opts?.locale || 'es-ES',
        opts?.options || {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        }
      ).replace(/\//g, '/'); // Aseguramos el formato con barras
    } catch (error) {
      console.error("Error al formatear fecha:", error);
      return null;
    }
  };

  // Versión más robusta de convertirFechaISO
  // interface ConvertirFechaISOResult {
  //   isoDate: string | null;
  // }

  const convertirFechaISO = (fechaTexto: string | undefined): string | null => {
    if (!fechaTexto || fechaTexto === "No disponible") return null;

    try {
      // Si ya está en formato ISO (YYYY-MM-DD)
      if (/^\d{4}-\d{2}-\d{2}$/.test(fechaTexto)) {
        return fechaTexto;
      }

      // Si está en formato DD/MM/YYYY
      const partes = fechaTexto.split('/');
      if (partes.length === 3) {
        const [dia, mes, año] = partes;
        return `${año.padStart(4, '0')}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
      }

      return null;
    } catch (error) {
      console.error("Error al convertir fecha:", error);
      return null;
    }
  };

  // Uso en el componente
  const fechaFormateada = formatearFecha(formData.fechaNacimiento) || "No disponible";

  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 sm:items-center w-full gap-4'>
      {/* Sección de imagen de perfil */}
      <div className='flex flex-col justify-center items-center rounded-lg relative'>
        <div className='w-32 h-32 md:w-48 md:h-48 relative group'>
          <img
            src={img || "/user/img_usuario.png"}
            alt="Foto de perfil"
            className='w-full h-full object-cover rounded-full border-4 border-detail shadow-md'
          />
          {editable && (
            <button
              onClick={() => setShowAvatarModal(true)}
              className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white font-medium text-sm"
            >
              Cambiar Foto
            </button>
          )}
        </div>
      </div>

      {showAvatarModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-xl p-6 max-w-lg w-full">
            <h3 className="text-xl font-bold mb-4 text-center">Elige tu Avatar</h3>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-4 mb-6">
              {[
                { url: "https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?auto=format&fit=crop&w=150&q=80", name: "Pug Viajero" },
                { url: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=150&q=80", name: "Gato Mochilero" },
                { url: "https://images.unsplash.com/photo-1541336032412-2048a678540d?auto=format&fit=crop&w=150&q=80", name: "Erizo Turista" },
                { url: "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=150&q=80", name: "Perro Playa" },
                { url: "https://images.unsplash.com/photo-1574158622682-e40e69881006?auto=format&fit=crop&w=150&q=80", name: "Gatito Curioso" },
                { url: "https://images.unsplash.com/photo-1591871937573-74dbba515c4c?auto=format&fit=crop&w=150&q=80", name: "Gato Explorador" },
                { url: "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=150&q=80", name: "Bulldog Piloto" },
                { url: "https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?auto=format&fit=crop&w=150&q=80", name: "Husky Aventura" },
                { url: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=150&q=80", name: "Gato Nieve" },
                { url: "/user/img_usuario.png", name: "Por Defecto" }
              ].map((avatar, idx) => (
                <div
                  key={idx}
                  className="group flex flex-col items-center cursor-pointer"
                  onClick={() => {
                    setFormData({ ...formData, img: avatar.url });
                    setShowAvatarModal(false);
                  }}
                >
                  <img
                    src={avatar.url}
                    alt={avatar.name}
                    className="w-full aspect-square object-cover rounded-full border-2 border-transparent group-hover:border-primary group-hover:scale-105 transition duration-200"
                  />
                  <span className="text-xs text-center mt-1 font-medium text-gray-600 group-hover:text-primary">{avatar.name}</span>
                </div>
              ))}
            </div>
            <button
              onClick={() => setShowAvatarModal(false)}
              className="w-full py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Sección de información del usuario */}
      <div className='bg-detail p-4 rounded-lg space-y-3'>

        <div className='bg-detail rounded-lg space-y-3'>
          {/* Contenedor de campos (grid responsive) */}
          <div className='grid grid-cols-1 sm:grid-cols-3 gap-4 '>

            {/* ----- Nombre ----- */}
            <div>
              <label className="block text-sm mb-1 font-medium text-text">
                Nombre
              </label>
              {editable ? (
                <input
                  type="text"
                  value={formData.nombre || ""}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  className="w-full p-2 rounded bg-background border border-gray-300 text-text"
                />
              ) : (
                <div className="w-full p-2 rounded bg-background border border-gray-300 text-text">
                  {formData.nombre || "—"}
                </div>
              )}
            </div>

            {/* ----- Primer Apellido ----- */}
            <div>
              <label className="block text-sm mb-1 font-medium text-text">
                Primer Apellido
              </label>
              {editable ? (
                <input
                  type="text"
                  value={formData.apellido_paterno || ""}
                  onChange={(e) => setFormData({ ...formData, apellido_paterno: e.target.value })}
                  className="w-full p-2 rounded bg-background border border-gray-300 text-text"
                />
              ) : (
                <div className="w-full p-2 rounded bg-background border border-gray-300 text-text">
                  {formData.apellido_paterno || "—"}
                </div>
              )}
            </div>

            {/* ----- Segundo Apellido ----- */}
            <div>
              <label className="block text-sm mb-1 font-medium text-text">
                Segundo Apellido
              </label>
              {editable ? (
                <input
                  type="text"
                  value={formData.apellido_materno || ""}
                  onChange={(e) => setFormData({ ...formData, apellido_materno: e.target.value })}
                  className="w-full p-2 rounded bg-background border border-gray-300 text-text"
                />
              ) : (
                <div className="w-full p-2 rounded bg-background border border-gray-300 text-text">
                  {formData.apellido_materno || "—"}
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Campo Edad  y fecha nacimiento*/}
        <div className='flex flex-wrap w-full sm:items-end'>
          {/* Edad */}
          <div className='w-full sm:w-1/2 sm:pr-2'>
            <label className="block text-sm mb-1 font-medium text-text">
              Edad
            </label>
            <div className="w-full p-2 rounded bg-background border border-gray-300">
              {calcularEdad(formData.fechaNacimiento) || "No disponible"}
            </div>
          </div>

          {/* Campo Fecha de Nacimiento */}
          <div className='w-full sm:w-1/2 sm:pr-2'>
            <label className="block text-sm mb-1 mt-1 font-medium text-text">Fecha de Nacimiento</label>

            {editable ? (
              <input
                type="date"
                value={formData?.fechaNacimiento || convertirFechaISO(formData.fechaNacimiento) || ""}
                onChange={(e) => setFormData({
                  ...formData,
                  fechaNacimiento: e.target.value
                })}
                className="w-full p-2 rounded bg-background border border-gray-300 text-text"
                max={new Date().toISOString().split('T')[0]}
              />
            ) : (
              <div className="w-full p-2 rounded bg-background border border-gray-300">
                {fechaFormateada || "No disponible"}
              </div>
            )}


          </div>
        </div>

        {/* Campo Sexo */}
        <div>
          <label className="block text-sm mb-1 font-medium text-text">Sexo</label>
          {editable ? (
            <select
              value={formData.sexo || ""}
              onChange={(e) => setFormData({ ...formData, sexo: e.target.value })}
              className="w-full p-2 rounded bg-background border border-gray-300 text-text"
            >
              <option value="">Selecciona una opción</option>
              <option value="Masculino">Masculino</option>
              <option value="Femenino">Femenino</option>
              <option value="Otro">Otro</option>
            </select>
          ) : (
            <div className="w-full p-2 rounded bg-background border border-gray-300">
              {formData.sexo || "No disponible"}
            </div>
          )}
        </div>



        {/* Campo Correo */}
        <div>
          <label className="block text-sm mb-1 font-medium text-text">Correo</label>
          {editable ? (
            <input
              type="email"
              value={formData.correo || ""}
              onChange={(e) => setFormData({ ...formData, correo: e.target.value })}
              className="w-full p-2 rounded bg-background border border-gray-300 text-text"
            />
          ) : (
            <div className="w-full p-2 rounded bg-background border border-gray-300">
              {formData.correo || "No disponible"}
            </div>
          )}
        </div>

      </div>

    </div>
  )
}

export default DatosInfo 
