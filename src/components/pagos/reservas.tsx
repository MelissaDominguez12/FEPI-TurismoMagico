'use client';
import React, { useState } from 'react';

interface Reserva {
  id: number;
  id_actividad: string;
  necesita_pago: boolean;
  pago_hecho: boolean;
  status: number;
  fecha_reserva: string;
  pago: {
    id: string;
    monto: number;
    metodo: string;
  } | null;
}

interface Props {
  reservasPorRuta: Record<string, Reserva[]>;
  setReservasPorRuta: React.Dispatch<React.SetStateAction<Record<string, Reserva[]>>>;
  showNotification: (msg: string, type: 'success' | 'error' | 'info') => void;
  requestConfirm: (msg: string, onConfirm: () => void) => void;
}

const Reservas: React.FC<Props> = ({ reservasPorRuta, setReservasPorRuta, showNotification, requestConfirm }) => {
  const [filterStatus, setFilterStatus] = useState<number>(1); // 1: En progreso, 2: Cancelada

  const [seleccionadas, setSeleccionadas] = useState<{ [ruta: string]: number | null }>({});

  // Helper para filtrar las reservas por ruta según el estado seleccionado
  const getFilteredReservas = () => {
    const filtered: Record<string, Reserva[]> = {};

    Object.entries(reservasPorRuta).forEach(([ruta, reservas]) => {
      const reservasFiltradas = reservas.filter(r => r.status === filterStatus);
      if (reservasFiltradas.length > 0) {
        filtered[ruta] = reservasFiltradas;
      }
    });

    return filtered;
  };

  const filteredReservasPorRuta = getFilteredReservas();
  const hasReservas = Object.keys(filteredReservasPorRuta).length > 0;

  const toggleReserva = (ruta: string, id: number) => {
    setSeleccionadas(prev => ({
      ...prev,
      [ruta]: prev[ruta] === id ? null : id
    }));
  };

  const cancelarActividad = (ruta: string, id: number) => {
    setReservasPorRuta(prev => ({
      ...prev,
      [ruta]: prev[ruta].map(r => r.id === id ? { ...r, status: 2 } : r)
    }));
    showNotification("Reserva cancelada correctamente", "success");
  };

  const getStatusInfo = (status: number) => {
    switch (status) {
      case 0:
        return { texto: 'Vencida', color: 'text-red-600' };
      case 1:
        return { texto: 'En progreso', color: 'text-green-600' };
      case 2:
        return { texto: 'Cancelada', color: 'text-danger' };
      default:
        return { texto: 'Desconocido', color: 'text-gray-600' };
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Reservas por Ruta</h1>

      {/* Tabs */}
      <div className="flex space-x-4 mb-6 border-b border-detail pb-2">
        <button
          onClick={() => setFilterStatus(1)}
          className={`px-4 py-2 font-bold text-lg transition-colors ${filterStatus === 1
            ? 'text-primary border-b-2 border-primary'
            : 'text-text-secondary hover:text-text'}`}
        >
          En Progreso
        </button>
        <button
          onClick={() => setFilterStatus(2)}
          className={`px-4 py-2 font-bold text-lg transition-colors ${filterStatus === 2
            ? 'text-danger border-b-2 border-danger'
            : 'text-text-secondary hover:text-text'}`}
        >
          Canceladas
        </button>
      </div>

      {!hasReservas ? (
        <div className="text-center py-10 bg-detail rounded-xl">
          <p className="text-text-secondary text-lg">No hay reservas {filterStatus === 1 ? 'en progreso' : 'canceladas'}.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {Object.entries(filteredReservasPorRuta).map(([ruta, reservas]) => (
            <div key={ruta} className="border border-text-secondary p-4 rounded-2xl shadow-md shadow-text bg-detail h-fit">
              <h2 className="text-xl font-bold mb-4 capitalize text-primary">{ruta.replace("ruta", "Ruta ")}</h2>
              {reservas.map((reserva) => {
                const statusInfo = getStatusInfo(reserva.status);
                const estaSeleccionada = seleccionadas[ruta] === reserva.id;

                return (
                  <div
                    key={reserva.id}
                    className="w-full border border-text-secondary rounded-lg shadow-sm mb-3 p-3 cursor-pointer hover:bg-detail-hover transition bg-background"
                    onClick={() => !reserva.necesita_pago && toggleReserva(ruta, reserva.id)}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-base text-text">
                        {reserva.id_actividad}
                      </span>
                      <span className={`text-sm font-bold ${statusInfo.color}`}>
                        {statusInfo.texto}
                      </span>
                    </div>

                    <div className="text-sm text-text-secondary mt-1">
                      Fecha: {reserva.fecha_reserva}
                    </div>

                    {(reserva.necesita_pago || estaSeleccionada) && (
                      <div className="mt-2 text-sm text-text space-y-1 bg-detail p-2 rounded">
                        <div><span className="font-semibold">¿Pago?:</span> {reserva.necesita_pago ? (reserva.pago_hecho ? 'Sí' : 'Pendiente') : 'N/A'}</div>
                        {reserva.pago && (
                          <div>
                            <span className="font-semibold">Monto:</span> ${reserva.pago.monto} <br />
                            <span className="font-semibold">Método:</span> {reserva.pago.metodo}
                          </div>
                        )}
                      </div>
                    )}

                    {reserva.status === 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          requestConfirm(
                            `¿Estás seguro de que deseas cancelar la actividad "${reserva.id_actividad}"?`,
                            () => cancelarActividad(ruta, reserva.id)
                          );
                        }}
                        className="cursor-pointer mt-3 w-full py-2 text-sm bg-danger text-white rounded hover:bg-danger-hover font-medium transition-colors"
                      >
                        Cancelar reserva
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Reservas;
