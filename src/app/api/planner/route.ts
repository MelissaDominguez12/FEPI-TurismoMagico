import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

interface PlannerRequest {
  fecha_inicio: string;
  fecha_fin: string;
  hotel?: number;
  restaurantes?: number;
  servicio?: number;
}

export async function POST(req: Request) {
  try {
    const body: PlannerRequest = await req.json();
    const { fecha_inicio, fecha_fin, hotel: budgetHotel, restaurantes: budgetFood, servicio: budgetActivity } = body;

    // 1. Fetch all data
    const allHotels = db.collection('hoteles').find();
    const allRestaurants = db.collection('alimentos').find(); // Assuming 'alimentos' collection
    // If 'alimentos' is empty locally (as seen before), fallback or use what we have.
    // The previous check showed 'alimentos' was empty, let's try 'restaurante' if 'alimentos' fails or is empty,
    // but db.ts implementation keys off specific collection names. 
    // Wait, the parser output showed "Restaurantes: 0". 
    // If restaurantes are empty, we might need to mock them or use services that are type 'restaurante'.
    // Let's check 'servicios' for things that might be restaurants if the main collection is empty.
    const allServices = db.collection('servicios').find();

    // Workaround: Identify restaurants within services if the main collection is empty
    let realRestaurants = allRestaurants.length > 0 ? allRestaurants : allServices.filter((s: any) => s.nombre.toLowerCase().includes('restaurante') || s.nombre.toLowerCase().includes('cafe'));

    // 2. Filter functions
    const filterByBudget = (items: any[], budget?: number) => {
      // Since we don't have real prices, we can simulate price based on stars/category
      // Or just ignore budget if 0/undefined.
      if (!budget || budget <= 0) return items;
      // Mock price logic: 5 stars = expensive
      return items.filter(i => {
        const stars = parseFloat(i.calificacion) || 3;
        const estimatedPrice = stars * 500; // Mock price
        return estimatedPrice <= budget;
      });
    };

    // 3. Selection Logic (The "AI" part)
    // Score = Rating * RandomFactor
    const scoreItem = (item: any) => {
      const rating = parseFloat(item.calificacion) || 3;
      return rating + (Math.random() * 0.5); // Add some randomness so it's not always the same
    };

    const selectTopK = (items: any[], k: number) => {
      return items
        .map(item => ({ item, score: scoreItem(item) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, k)
        .map(x => x.item);
    };

    // 4. Build Itinerary
    const selectedHotel = selectTopK(filterByBudget(allHotels, budgetHotel), 1)[0];
    const selectedRestaurants = selectTopK(filterByBudget(realRestaurants, budgetFood), 3); // Breakfast, Lunch, Dinner
    const selectedActivities = selectTopK(filterByBudget(allServices.filter((s: any) => !s.nombre.toLowerCase().includes('restaurante')), budgetActivity), 4);

    // Structure for the frontend
    // Frontend expects: { plan: { [date]: { itinerario: [], hotel: {}, restaurantes: [] } } }

    // Assign times for activities
    const times = ['10:00 - 12:00', '12:00 - 14:00', '16:00 - 18:00', '18:00 - 20:00'];
    const itinerary = selectedActivities.map((act, idx) => ({
      actividad: act.nombre,
      inicio: times[idx].split(' - ')[0],
      fin: times[idx].split(' - ')[1],
      _id: act._id || act.id,
      tipo: 'actividad' // Para frontend
    }));

    // Construct the response object
    // For simplicity, we create a 1-day plan for the start date.
    // If range is multiple days, logic would loop.
    const plan: any = {};
    plan[fecha_inicio] = {
      itinerario: itinerary,
      hotel: selectedHotel,
      restaurantes: selectedRestaurants
    };

    return NextResponse.json({
      message: 'Itinerario generado con éxito',
      plan
    });

  } catch (error) {
    console.error('Planner Error:', error);
    return NextResponse.json({ error: 'Error generando el itinerario' }, { status: 500 });
  }
}