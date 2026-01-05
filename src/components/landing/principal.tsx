import React from 'react';
import Image from 'next/image';

const Principal = () => {
  return (
    <div id='Inicio' className="relative h-screen w-full overflow-hidden">
      {/* Imagen de fondo */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/landing/Principal.jpg" // Reemplaza con tu ruta de imagen
          alt="Fondo principal"
          fill
          style={{ objectFit: 'cover' }}
          quality={100}
          priority
        />

        {/* Degradado negro de la imagen */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/90 via-black/30 to-transparent"></div>
      </div>

      {/* Contenido sobre la imagen */}

      {/* Texto principal */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full text-white p-4">
        <h1 className="text-4xl md:text-5xl text-center font-bold mb-4">
          Explora la Magia de México: Tus Rutas a Pueblos Encantados
        </h1>
        <p className="text-lg md:text-xl max-w-2xl text-center mb-8">
          Descubre rutas únicas y personalizadas para vivir experiencias inolvidables en los Pueblos Mágicos.
        </p>
      </div>
    </div>
  );
};

export default Principal;