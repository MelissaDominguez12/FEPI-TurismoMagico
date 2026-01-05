import React, { useEffect } from 'react';
import { ServicioAll } from '@/components/perfil/user/interfaces/mapa';

const Infoevent: React.FC<{ servicio: ServicioAll; onClose?: () => void }> = ({
  servicio,
  onClose,
}) => {
  const {
    nombre,
    img_profile,
    calificacion,
    descripcion,
    imagenes,
    duracion,
    precio,
    tel,
    email,
    web,
    horarios,
    fecha,
    comentarios,
    localidad,
    categoria,
    tipo,
    subtipo,
    jerarquia,
    tangible,
    pueblo,
    coordenadas,
    ubicacion,
  } = servicio;

  // Helpers para simulación de datos (Mocking) si faltan
  const getSimulatedPrice = () => {
    if (precio !== undefined && precio !== null) return precio;
    // Generar precio aleatorio entre 100 y 2000 basado en el nombre (hash simple)
    const hash = nombre.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return (hash % 20) * 100 + 150;
  };

  const getSimulatedDuration = () => {
    if (duracion) return duracion;
    const hash = nombre.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return (hash % 4) * 30 + 30; // 30, 60, 90, 120 mins
  };

  const getSimulatedContact = () => {
    return {
      tel: tel || `55 ${Math.floor(Math.random() * 90000000) + 10000000}`,
      email: email || `contacto@${nombre.toLowerCase().replace(/\s+/g, '')}.com`,
      web: web || `https://www.visita-${nombre.toLowerCase().replace(/\s+/g, '-')}.com`
    };
  };

  const contactMock = getSimulatedContact();
  const displayPrice = getSimulatedPrice();
  const displayDuration = getSimulatedDuration();

  const parsedFecha = React.useMemo(() => {
    if (!fecha) return null;
    try {
      return typeof fecha === 'string' ? JSON.parse(fecha) : fecha;
    } catch (e) {
      return null; // Quietly fail
    }
  }, [fecha]);

  const renderStars = () => {
    const safeRating = calificacion ?? 4.5; // Default rating bueno si no hay
    const fullStars = Math.floor(safeRating);
    const hasHalfStar = safeRating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <>
        {'★'.repeat(fullStars)}
        {hasHalfStar && (
          <span style={{ position: 'relative', display: 'inline-block' }}>
            <span style={{ position: 'absolute', width: '50%', overflow: 'hidden' }}>★</span>
            <span style={{ opacity: 0.5 }}>☆</span>
          </span>
        )}
        {'☆'.repeat(emptyStars)}
      </>
    );
  };

  return (
    <div className="relative h-full overflow-y-auto p-4 bg-background rounded-r-xl font-sans text-text">
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-text hover:text-detail cursor-pointer z-10 bg-white/20 rounded-full p-1"
        >
          ✕
        </button>
      )}

      {/* Título */}
      <h1 className="text-2xl font-bold mb-2 text-primary">{nombre}</h1>

      {/* Imagen principal */}
      <img
        src={img_profile || "/atributos/default.png"}
        alt={nombre}
        className="w-full h-56 object-cover rounded-xl mb-4 shadow-md"
        onError={(e) => {
          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80'; // Fallback genérico bonito
        }}
      />

      {/* Calificación */}
      <div className="flex items-center mb-4">
        <span className="text-secondary font-bold text-lg mr-2">{(calificacion || 4.5).toFixed(1)}</span>
        <span className="text-yellow-400 text-lg tracking-wide">{renderStars()}</span>
        <span className="ml-2 text-xs text-text-secondary">({comentarios?.length || Math.floor(Math.random() * 50) + 10} reseñas)</span>
      </div>

      {/* Descripción */}
      {descripcion ? (
        <p className="text-sm mb-6 leading-relaxed text-text-secondary">{descripcion}</p>
      ) : (
        <p className="text-sm mb-6 leading-relaxed text-text-secondary italic">
          Descubre la magia de {nombre}, un lugar único donde la tradición y la belleza se encuentran. Ideal para quienes buscan experiencias auténticas y momentos inolvidables.
        </p>
      )}

      {/* Detalles Principales (Grid) */}
      <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
        <div className="bg-detail p-3 rounded-lg">
          <p className="font-bold text-primary mb-1">Categoría</p>
          <p className="capitalize">{categoria?.nombre || 'Turismo General'}</p>
        </div>
        <div className="bg-detail p-3 rounded-lg">
          <p className="font-bold text-primary mb-1">Tipo</p>
          <p className="capitalize">{tipo?.nombre || 'Atracción'}</p>
        </div>
        <div className="bg-detail p-3 rounded-lg">
          <p className="font-bold text-primary mb-1">Duración Sugerida</p>
          <p>{displayDuration} min</p>
        </div>
        <div className="bg-detail p-3 rounded-lg">
          <p className="font-bold text-primary mb-1">Precio Aprox.</p>
          <p>${displayPrice} MXN</p>
        </div>
      </div>

      {/* Ubicación (Solo si es relevante) */}
      <div className="mb-6">
        <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
          📍 Ubicación
        </h3>
        <p className="text-sm text-text-secondary">
          {ubicacion || `Centro de ${pueblo || 'la ciudad'}, cerca de la plaza principal.`}
        </p>
        {(coordenadas?.lat && coordenadas?.long) && (
          <p className="text-xs text-gray-400 mt-1">Coordenadas: {coordenadas.lat.toFixed(4)}, {coordenadas.long.toFixed(4)}</p>
        )}
      </div>

      {/* Información Adicional (Condicional) */}
      {parsedFecha && (
        <div className="mb-6 bg-accent/10 p-3 rounded-lg border border-accent/20">
          <h3 className="font-bold text-accent mb-1">📅 Evento Especial</h3>
          <p className="text-sm font-medium">{parsedFecha.descripcion}</p>
          <p className="text-xs text-text-secondary mt-1">Del {parsedFecha.inicio} al {parsedFecha.fin}</p>
        </div>
      )}

      {/* Contacto Simulado */}
      <div className="mb-6">
        <h3 className="font-bold text-lg mb-2">📞 Contacto</h3>
        <ul className="space-y-2 text-sm">
          <li className="flex items-center gap-2">
            <span className="text-primary font-bold">Tel:</span>
            <a href={`tel:${contactMock.tel}`} className="hover:text-primary transition-colors">{contactMock.tel}</a>
          </li>
          <li className="flex items-center gap-2">
            <span className="text-primary font-bold">Email:</span>
            <span>{contactMock.email}</span>
          </li>
          <li className="flex items-center gap-2">
            <span className="text-primary font-bold">Web:</span>
            <a href={contactMock.web} target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline truncate max-w-[200px]">
              Visitar sitio web
            </a>
          </li>
        </ul>
      </div>

      {/* Horarios */}
      {horarios?.length > 0 && (
        <div className="mb-4 text-sm">
          <strong>Horarios:</strong>
          <ul className="list-disc list-inside">
            {horarios.map(h => (
              <li key={h._id}>
                {h.dia}: {h.apertura} - {h.cierre}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Imágenes adicionales */}
      {imagenes?.length > 0 && (
        <div className="mb-4">
          <strong>Galería:</strong>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {imagenes.map(img => (
              <img
                key={img._id}
                src={img.url}
                alt="Imagen"
                className="w-full h-24 object-cover rounded-md"
              />
            ))}
          </div>
        </div>
      )}

      {/* Comentarios */}
      {comentarios?.length > 0 && (
        <div className="mb-4">
          <strong>Comentarios:</strong>
          <ul className="mt-2 space-y-2">
            {comentarios.map(c => (
              <li key={c._id} className="border-b pb-2">
                <p className="text-sm font-semibold">{c.usuario?.nombre_viajero || 'Anónimo'}:</p>
                <p className="text-xs">{c.comentario}</p>
                <p className="text-xs text-gray-500">Calificación: {c.calificacion}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

    </div>
  );
};

export default Infoevent;
