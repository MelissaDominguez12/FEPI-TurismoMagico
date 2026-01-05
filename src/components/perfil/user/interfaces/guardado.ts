id: string;
nombre ?: string;
tipo: 'servicio' | 'hotel' | 'alimento';
estado ?: 'reserva' | 'eliminar';

export interface Guardado {
  id: string;
  nombre: string;
  status: 'reserva' | 'eliminar';
  fecha_guardado: string;
  actividades: Actividad[];
}
