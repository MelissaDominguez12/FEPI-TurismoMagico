'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Actividad {
  id: string;
  nombre?: string;
  tipo: 'servicio' | 'hotel' | 'alimento';
  estado?: 'reserva' | 'eliminar';
}

interface Guardado {
  id: string;
  nombre?: string;
  status: 'reserva' | 'eliminar';
  fecha_guardado: string;
  actividades: Actividad[];
}

const GuardadosPage = () => {
  const [guardados, setGuardados] = useState<Guardado[]>([]);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    const fetchGuardados = async () => {
      try {
        const resUser = await fetch('/api/userinfo', { method: 'POST' });
        // const { userId } = await resUser.json();

        const res = await fetch('/api/userinfo/guardar-ruta', { method: 'GET' });
        const data = await res.json();

        if (res.ok) {
          setGuardados(data.guardados || []);
        } else {
          showNotification('Error al cargar rutas', 'error');
        }
      } catch (err) {
        showNotification('Error inesperado al cargar guardados', 'error');
      }
    };

    fetchGuardados();
  }, []);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const eliminarGuardado = async (id: string) => {
    try {
      setGuardados(prev =>
        prev.map(g => g.id === id ? { ...g, status: 'eliminar' } : g)
      );

      const resUser = await fetch('/api/userinfo', { method: 'POST' });
      // const { userId } = await resUser.json();

      await fetch(`/api/userinfo/actualizar-ruta/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'eliminar' }),
      });
      showNotification('Ruta eliminada correctamente', 'success');
    } catch (error) {
      showNotification('Error al eliminar la ruta', 'error');
    }
  };

  const editarActividad = async (rutaId: string, actId: string, estado: 'reserva' | 'eliminar') => {
    try {
      const updated = guardados.map(g => {
        if (g.id !== rutaId) return g;
        return {
          ...g,
          actividades: g.actividades.map(a =>
            a.id === actId ? { ...a, estado } : a
          ),
        };
      });

      setGuardados(updated);

      const rutaActualizada = updated.find(g => g.id === rutaId);

      const resUser = await fetch('/api/userinfo', { method: 'POST' });
      // const { userId } = await resUser.json();

      await fetch(`/api/userinfo/actualizar-ruta/${rutaId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actividades: rutaActualizada?.actividades }),
      });
      showNotification(`Actividad actualizada a: ${estado === 'reserva' ? 'Reservada' : 'Eliminada'}`, 'success');
    } catch (error) {
      showNotification('Error al actualizar la actividad', 'error');
    }
  };

  return (
    <main className="p-6 bg-background text-text min-h-screen relative">
      {notification && (
        <div className={`fixed top-5 right-5 p-4 rounded shadow-lg z-50 text-white font-bold transition-all duration-300 ${notification.type === 'success' ? 'bg-secondary' : 'bg-danger'
          }`}>
          {notification.message}
        </div>
      )}
      <h1 className='text-5xl font-bold text-text mb-8 ml-4'>Rutas Guardadas</h1>
      <Guardados
        guardados={guardados}
        onEliminar={eliminarGuardado}
        onRestaurar={restaurarGuardado}
        onEditarActividad={editarActividad}
        showNotification={showNotification}
      />
    </main>
  );
};

const Guardados: React.FC<{
  guardados: Guardado[];
  onEliminar: (id: string) => void;
  onRestaurar: (id: string) => void;
  onEditarActividad: (rutaId: string, actId: string, estado: 'reserva' | 'eliminar') => void;
  showNotification: (msg: string, type: 'success' | 'error') => void;
}> = ({ guardados, onEliminar, onRestaurar, onEditarActividad, showNotification }) => {
  const router = useRouter();
  const [modalRutaId, setModalRutaId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<'reserva' | 'eliminar'>('reserva');

  // Filtrar rutas según la pestaña activa
  const filteredGuardados = guardados.filter(g => g.status === filterStatus);

  // Derivamos la ruta actual del estado global para asegurar reactividad
  const modalRuta = guardados.find(g => g.id === modalRutaId);

  return (
    <>
      {/* Tabs de navegación */}
      <div className="flex space-x-4 mb-6 border-b border-detail pb-2">
        <button
          onClick={() => setFilterStatus('reserva')}
          className={`px-4 py-2 font-bold text-lg transition-colors ${filterStatus === 'reserva'
            ? 'text-primary border-b-2 border-primary'
            : 'text-text-secondary hover:text-text'}`}
        >
          Rutas Activas
        </button>
        <button
          onClick={() => setFilterStatus('eliminar')}
          className={`px-4 py-2 font-bold text-lg transition-colors ${filterStatus === 'eliminar'
            ? 'text-danger border-b-2 border-danger'
            : 'text-text-secondary hover:text-text'}`}
        >
          Papelera ({guardados.filter(g => g.status === 'eliminar').length})
        </button>
      </div>

      {filteredGuardados.length === 0 ? (
        <div className="text-center py-10 bg-detail rounded-xl">
          <p className="text-text-secondary text-lg">No hay rutas en esta sección.</p>
        </div>
      ) : (
        <div className="grid xs:grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredGuardados.map((g) => (
            <div
              key={g.id}
              className={`border rounded-xl p-5 shadow hover:shadow-accent transition duration-300 ${g.status === 'eliminar' ? 'bg-gray-100 border-gray-300 opacity-80' : 'bg-detail border-detail'}`}
            >
              <div className="flex justify-between items-center mb-2">
                <h2 className="text-lg font-bold text-primary">{g.nombre || `Ruta ${g.id}`}</h2>
                <span
                  className={`text-sm font-medium ${g.status === 'reserva'
                    ? 'text-secondary'
                    : 'text-danger line-through'
                    }`}
                >
                  {g.status === 'reserva' ? 'Activa' : 'Eliminada'}
                </span>
              </div>

              <p className="text-sm text-text-secondary mb-2">
                Guardado el {g.fecha_guardado}
              </p>

              <div className="text-sm mb-3">
                <p className="font-semibold text-accent mb-1">Actividades:</p>
                <ul className="list-disc pl-4 space-y-1">
                  {g.actividades.map((a, i) => (
                    <li key={`${a.id}-${i}`}>
                      <span className="font-medium">{a.nombre || a.id}</span>
                      {a.estado === 'eliminar' && <span className="text-danger ml-2 font-bold">(Eliminada)</span>}
                      {a.estado === 'reserva' && <span className="text-secondary ml-2 font-bold">(Reservada)</span>}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {g.status === 'reserva' ? (
                  <>
                    <button
                      onClick={() => {
                        showNotification('¡Ruta enviada a reservas exitosamente!', 'success');
                        router.push(`/mis-reservas`);
                      }}
                      className="px-3 py-1 text-sm rounded bg-primary text-white hover:bg-primary-strong transition-colors"
                    >
                      Mandar a mis reservas
                    </button>
                    <button
                      onClick={() => onEliminar(g.id)}
                      className="px-3 py-1 text-sm rounded bg-danger text-white hover:bg-danger-hover transition-colors"
                    >
                      Eliminar
                    </button>
                    <button
                      onClick={() => setModalRutaId(g.id)}
                      className="px-3 py-1 text-sm rounded bg-accent text-white hover:bg-accent-hover transition-colors"
                    >
                      Editar
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => onRestaurar(g.id)}
                    className="px-3 py-1 text-sm rounded bg-secondary text-background hover:bg-secondary/80 font-bold w-full"
                  >
                    ♻️ Restaurar Ruta
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal - Ahora usa modalRuta derivado, siempre actualizado */}
      {modalRuta && (
        <div className="fixed inset-0 overflow-auto z-50 flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm">
          <div className="bg-detail p-6 rounded-xl shadow-2xl w-full max-w-lg border border-text-secondary">
            <h2 className="text-2xl font-bold text-primary mb-6">Editar Ruta: {modalRuta.nombre || modalRuta.id}</h2>
            <ul className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
              {modalRuta.actividades.map((a, i) => (
                <li key={`${a.id}-${i}`} className={`border border-detail p-4 rounded-lg bg-background transition-colors ${a.estado === 'eliminar' ? 'opacity-60 bg-gray-100' : ''}`}>
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <span className={`font-bold text-lg ${a.estado === 'eliminar' ? 'line-through text-gray-500' : 'text-text'}`}>{a.nombre || a.id}</span>
                      <p className="font-medium text-xs text-text-secondary mt-1 uppercase tracking-wider">{a.tipo}</p>
                    </div>
                    {a.estado === 'eliminar' && <span className="bg-danger text-white text-xs px-2 py-1 rounded-full font-bold">ELIMINADO</span>}
                    {a.estado === 'reserva' && <span className="bg-secondary text-white text-xs px-2 py-1 rounded-full font-bold">RESERVADO</span>}
                  </div>

                  <div className="flex gap-3 mt-2">
                    {a.estado !== 'eliminar' && (
                      <button
                        onClick={() => onEditarActividad(modalRuta.id, a.id, 'reserva')}
                        className={`flex-1 px-3 py-2 text-sm rounded font-medium transition-colors ${a.estado === 'reserva' ? 'bg-secondary/20 text-secondary cursor-not-allowed' : 'bg-secondary text-white hover:bg-secondary-dark'}`}
                        disabled={a.estado === 'reserva'}
                      >
                        {a.estado === 'reserva' ? 'Ya Reservado' : 'Reservar'}
                      </button>
                    )}
                    <button
                      onClick={() => onEditarActividad(modalRuta.id, a.id, a.estado === 'eliminar' ? 'reserva' : 'eliminar')}
                      className={`flex-1 px-3 py-2 text-sm rounded font-medium text-white transition-colors ${a.estado === 'eliminar' ? 'bg-gray-500 hover:bg-gray-600' : 'bg-danger hover:bg-danger-hover'}`}
                    >
                      {a.estado === 'eliminar' ? 'Restaurar' : 'Eliminar'}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-8 text-right border-t border-text-secondary pt-4">
              <button
                onClick={() => setModalRutaId(null)}
                className="px-6 py-2 rounded-lg bg-background hover:bg-detail-hover border border-text-secondary text-text font-medium transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default GuardadosPage;
