"use client";
import React, { useState } from "react";
// import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

const FormInicioSession: React.FC = () => {
  const router = useRouter();
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo: form.email, password: form.password }),
    });

    if (!res.ok) {
      console.error('Error al iniciar sesión');
      return;
    }

    const data = await res.json();

    if (data.role === "proveedor") {
      router.push("/Proveedor");
    } else {
      router.push("/Usuario/mapa");
    }
  };


  return (
    <div className="">

      {/* inicio sesion pc */}
      <div className="max-w-md mx-auto p-8 rounded-lg ">
        <h2 className="text-2xl font-bold mb-6">Inicia Sesion</h2>


        <form onSubmit={handleSubmit}>
          <label htmlFor="email" className="block text-sm mb-1">Correo electrónico</label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="name@company.com"
            value={form.email}
            onChange={handleChange}
            className="w-full p-2 rounded bg-detail border border-gray-700 text-text mb-4"
            required
          />

          <label htmlFor="password" className="block text-sm mb-1">Contraseña</label>
          <input
            type="password"
            id="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            className="w-full p-2 rounded bg-detail border border-gray-700 text-text mb-4"
            required
          />

          <button
            type="submit"
            className="w-full bg-primary text-white py-2 px-4 rounded hover:bg-blue-700 transition-colors cursor-pointer"
          >
            Acceso
          </button>
        </form>

      </div>

    </div>
  );
};

export default FormInicioSession;
