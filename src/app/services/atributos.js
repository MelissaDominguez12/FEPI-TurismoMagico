export async function obtenerAtributos() {
  try {
    const res = await fetch('/api/atributos');
    if (!res.ok) {
      const errorMessage = await res.text();
      throw new Error(`Error al obtener atributos: ${errorMessage}`);
    }
    const data = await res.json();
    return data.atributos || [];
  } catch (error) {
    console.error('Error en la solicitud:', error);
    throw new Error('No se pudo obtener atributos');
  }
}
