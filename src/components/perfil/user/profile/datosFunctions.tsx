// import React from 'react'

// interface UserInfo {
//     userId?: string;
//     role?: string;
//     userData?: any;
//     atributos?: any[];
// }

export function calcularEdad(fechaNacimiento: string | Date | undefined | null) {
  if (!fechaNacimiento) return null;

  const nacimiento = new Date(fechaNacimiento);

  // Validar si la fecha es válida
  if (isNaN(nacimiento.getTime())) return null;

  const hoy = new Date();

  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  const mes = hoy.getMonth() - nacimiento.getMonth();

  // Ajustar si aún no ha cumplido años este año
  if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
    edad--;
  }

  return edad >= 0 ? `${edad} años` : "Fecha inválida";
}
