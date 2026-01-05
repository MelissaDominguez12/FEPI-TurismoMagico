"use client";
import React, { useState } from 'react';
import Cancelacion from '@/components/pagos/cancelacion';
import Reservas from '@/components/pagos/reservas';
import Pagar from '@/components/pagos/pagar';
import Tarjetas from '@/components/pagos/tarjetas';

const botones = [
  "Mis reservas",
  "Mis pagos",
  "Cancelaciones",
  "Tarjetas registradas"
];

// Define the Reserva interface
interface Reserva {
  id: number;
  id_actividad: string;
  necesita_pago: boolean;
  pago_hecho: boolean;
  status: number;
  fecha_reserva: string;
  fecha_cancelacion?: string | null;
  pago: {
    id: string;
    monto: number;
    metodo: string;
  } | null;
}

const Pagos = () => {
  const [activo, setActivo] = useState(0);

  // Estado para reservas (antes mock)
  const [reservasPorRuta, setReservasPorRuta] = useState<Record<string, Reserva[]>>({});

  // Estado para notificaciones
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info'; visible: boolean }>({
    message: '',
    type: 'info',
    visible: false
  });

  // Estado para modal de confirmación
  const [confirmModal, setConfirmModal] = useState<{ message: string; onConfirm: () => void; visible: boolean }>({
    message: '',
    onConfirm: () => { },
    visible: false
  });

  React.useEffect(() => {
    if (notification.visible) {
      const timer = setTimeout(() => {
        setNotification(prev => ({ ...prev, visible: false }));
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notification.visible]);

  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setNotification({ message, type, visible: true });
  };

  const requestConfirm = (message: string, onConfirm: () => void) => {
    setConfirmModal({ message, onConfirm, visible: true });
  };

  const handleConfirm = () => {
    confirmModal.onConfirm();
    setConfirmModal(prev => ({ ...prev, visible: false }));
  };

  const handleCancelConfirm = () => {
    setConfirmModal(prev => ({ ...prev, visible: false }));
  };

  React.useEffect(() => {
    const fetchReservas = async () => {
      try {
        const res = await fetch('/api/userinfo/guardar-ruta');
        if (!res.ok) return;
        const data = await res.json();
        const guardados = data.guardados || [];

        const newReservas: Record<string, Reserva[]> = {};

        guardados.forEach((g: any) => {
          // Solo procesar rutas activas (no eliminadas)
          if (g.status === 'eliminar') return;

          const lista: Reserva[] = g.actividades
            .filter((act: any) => act.estado === 'reserva') // Solo actividades reservadas
            .map((act: any, idx: number) => ({
              id: idx + Date.now(), // ID temporal para el frontend
              id_actividad: act.nombre || act.id, // Usar nombre si existe
              necesita_pago: act.tipo !== 'servicio', // Asumimos que servicio no paga y hoteles/ali sí
              pago_hecho: false, // Por defecto no pagado
              status: 1, // En progreso
              fecha_reserva: g.fecha_guardado,
              fecha_cancelacion: null,
              pago: null,
              tipoOriginal: act.tipo // Guardamos tipo original por si acaso
            }));

          if (lista.length > 0) {
            newReservas[g.nombre || `Ruta ${g.id}`] = lista;
          }
        });

        setReservasPorRuta(newReservas);

      } catch (error) {
        showNotification("Error al cargar reservas", 'error');
      }
    };
    fetchReservas();
  }, []);

  const renderContenido = () => {
    const commonProps = {
      reservasPorRuta,
      setReservasPorRuta,
      showNotification,
      requestConfirm
    };

    switch (activo) {
      case 0:
        return <Reservas {...commonProps} />;
      case 1:
        return <Pagar {...commonProps} />;
      case 2:
        return <Cancelacion reservasPorRuta={reservasPorRuta} />;
      case 3:
        return <Tarjetas />;
      default:
        return null;
    }
  };

  return (
    <div className="pagos-container relative min-h-screen">
      <h1 className='text-5xl font-bold text-text mb-10 ml-4'>Mis reservas y pagos</h1>
      <div className="menu">
        {botones.map((texto, i) => (
          <div
            key={i}
            className={`inline-block px-4 py-2.5 m-1 rounded-full cursor-pointer transition-colors duration-300 ${activo === i
              ? "bg-primary text-white"
              : "bg-detail text-text hover:bg-text-secondary"
              } font-medium`}
            onClick={() => setActivo(i)}
          >
            {texto}
          </div>
        ))}
      </div>
      <div className="contenido mt-6">
        {renderContenido()}
      </div>

      {/* Notification Toast */}
      {notification.visible && (
        <div className={`fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg text-white font-medium transform transition-all duration-300 ease-in-out z-50 ${notification.type === 'success' ? 'bg-secondary' :
          notification.type === 'error' ? 'bg-danger' : 'bg-primary'
          }`}>
          {notification.message}
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmModal.visible && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-background p-6 rounded-xl shadow-2xl max-w-sm w-full mx-4 border border-detail">
            <h3 className="text-xl font-bold mb-4 text-text">¿Estás seguro?</h3>
            <p className="text-text-secondary mb-6">{confirmModal.message}</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={handleCancelConfirm}
                className="px-4 py-2 rounded-lg text-text hover:bg-detail transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirm}
                className="px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors shadow-md"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Pagos;