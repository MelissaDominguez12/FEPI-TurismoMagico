import React, { useState, useEffect } from 'react';
import { XMarkIcon, CheckCircleIcon } from '@heroicons/react/24/solid';
import { bajarUsuarioInfo } from '@/services/bajarUsuarioInfo';
import { subirInformacionInfo } from '@/services/subirInformacionInfo';

interface Atributo {
  _id: string;
  nombre: string;
  img?: string;
  descripcion?: string;
}

interface PerfilAtributosProps {
  atributos: Atributo[]; // Preferencias actuales del usuario
  isOpen: boolean;
  onClose: () => void;
}

const PerfilAtributos: React.FC<PerfilAtributosProps> = ({ atributos: userAtributos, isOpen, onClose }) => {
  const [allAtributos, setAllAtributos] = useState<Atributo[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Inicializar seleccionados cuando se abre o cambian las props
  useEffect(() => {
    if (isOpen) {
      setSelectedIds(userAtributos.map(a => a._id));
      fetchAllAtributos();
    }
  }, [isOpen, userAtributos]);

  const fetchAllAtributos = async () => {
    try {
      setLoading(true);
      // Si no existe end-point para "todos", usamos el de /api/atributos que devuelve todo
      const res = await fetch('/api/atributos');
      const data = await res.json();
      // Asumiendo que data.atributos contiene todo, o data es el array
      setAllAtributos(data.atributos || []);
    } catch (error) {
      console.error("Error cargando atributos", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelection = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const handleSave = async () => {
    try {
      setSaving(true);
      setNotification(null);

      const infoUser = await bajarUsuarioInfo();
      const nuevasPreferencias = selectedIds.map(id => ({ atributoID: id }));

      await subirInformacionInfo(infoUser.userId, {
        preferencias: nuevasPreferencias
      });

      setNotification({ type: 'success', message: '¡Preferencias actualizadas correctamente!' });

      // Esperar un momento para ver el mensaje antes de cerrar
      setTimeout(() => {
        window.location.reload();
        onClose();
      }, 1500);

    } catch (error) {
      console.error("Error guardando preferencias", error);
      setNotification({ type: 'error', message: 'Error al guardar los cambios.' });
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[rgba(0,0,0,0.5)] flex items-center justify-center z-50">
      <div className="bg-white text-gray-800 rounded-lg p-6 w-11/12 max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center mb-4 border-b pb-4">
          <div>
            <h2 className="text-2xl font-bold text-primary">Personaliza tu Experiencia</h2>
            <p className="text-gray-500 text-sm">Selecciona lo que más te gusta para recibir recomendaciones.</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-red-500 transition"
          >
            <XMarkIcon className="h-8 w-8" />
          </button>
        </div>

        {notification && (
          <div className={`p-3 mx-2 mb-2 rounded text-center text-white font-medium ${notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
            {notification.message}
          </div>
        )}

        <div className="overflow-y-auto flex-grow p-2">
          {loading ? (
            <div className="text-center py-10">Cargando opciones...</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {allAtributos.map((atributo) => {
                const isSelected = selectedIds.includes(atributo._id);
                return (
                  <div
                    key={atributo._id}
                    onClick={() => toggleSelection(atributo._id)}
                    className={`
                            relative cursor-pointer rounded-xl h-40 overflow-hidden group transition-all duration-300
                            ${isSelected ? 'ring-4 ring-green-500 scale-95 shadow-lg' : 'hover:scale-105 border border-gray-200'}
                        `}
                  >
                    {/* Imagen de fondo */}
                    <div
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                      style={{
                        backgroundImage: `url(${atributo.img || '/atributos/default.png'})`,
                      }}
                    />
                    {/* Overlay oscuro */}
                    <div className={`absolute inset-0 ${isSelected ? 'bg-black/60' : 'bg-black/30 group-hover:bg-black/50'} transition-colors`} />

                    {/* Check icon */}
                    {isSelected && (
                      <CheckCircleIcon className="absolute top-2 right-2 h-8 w-8 text-green-400 drop-shadow-md animate-bounce" />
                    )}

                    {/* Contenido */}
                    <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                      <h3 className="font-bold text-lg leading-tight shadow-black drop-shadow-md">{atributo.nombre}</h3>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-6 pt-4 border-t flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg text-gray-600 hover:bg-gray-100 font-medium"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-8 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition shadow-lg font-bold disabled:opacity-70"
          >
            {saving ? 'Guardando...' : 'Guardar Preferencias'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PerfilAtributos;