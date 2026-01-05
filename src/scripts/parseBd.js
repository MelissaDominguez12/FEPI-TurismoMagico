const fs = require('fs');
const path = require('path');

const inputFile = path.join(__dirname, '../../Bd_json.txt');
const outputFile = path.join(__dirname, '../data/initialData.json');

const content = fs.readFileSync(inputFile, 'utf-8');

// Helper to generate simulated coordinates around Tepotzotlán
// Center: 19.722367, -99.208467
function generateCoords() {
  const centerLat = 19.722367;
  const centerLng = -99.208467;
  const radius = 0.02; // approx 2km radius spread
  return {
    lat: centerLat + (Math.random() - 0.5) * radius,
    long: centerLng + (Math.random() - 0.5) * radius
  };
}

function extractArray(text, label) {
  // Use multiline matching, look for label at start of line (ignoring whitespace)
  const regex = new RegExp('^\\s*' + label + '\\s*:\\s*(\\[)', 'im');
  const match = text.match(regex);

  if (!match) {
    console.log(`Warning: Label '${label}' not found.`);
    return [];
  }

  const startIdx = match.index + match[0].length - 1; // index of '['

  let depth = 0;
  let endIdx = -1;

  for (let i = startIdx; i < text.length; i++) {
    if (text[i] === '[') depth++;
    if (text[i] === ']') depth--;

    if (depth === 0) {
      endIdx = i + 1;
      break;
    }
  }

  if (endIdx === -1) {
    console.log(`Warning: Could not close array for '${label}'`);
    return [];
  }

  const jsonStr = text.substring(startIdx, endIdx);
  const cleanJson = jsonStr
    .replace(/,\s*\]/g, ']')
    .replace(/,\s*\}/g, '}');

  try {
    const items = JSON.parse(cleanJson);
    // Enrich items with missing map data

    // Helper to select a realistic image based on name/category
    function getImageForService(name) {
      const n = name.toLowerCase();
      // Pueblos / Lugares
      if (n.includes('cabecera') || n.includes('barrio') || n.includes('colonia') || n.includes('pueblo')) return 'https://images.unsplash.com/photo-1596135811065-276632c020d0?auto=format&fit=crop&w=800&q=80'; // Town street
      if (n.includes('hotel') || n.includes('posada') || n.includes('finca')) return 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80';
      if (n.includes('restaurante') || n.includes('cafe') || n.includes('cocina')) return 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80';
      if (n.includes('museo')) return 'https://images.unsplash.com/photo-1518998053901-5348d3969105?auto=format&fit=crop&w=800&q=80';
      if (n.includes('templo') || n.includes('iglesia') || n.includes('catedral') || n.includes('parroquia')) return 'https://images.unsplash.com/photo-1548625361-99a37e583b23?auto=format&fit=crop&w=800&q=80';
      if (n.includes('parque') || n.includes('jardin') || n.includes('camping') || n.includes('balneario')) return 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80';

      return "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Tepotzotlan_01.jpg/800px-Tepotzotlan_01.jpg"; // Fallback Tepotzotlán
    }

    // Helper for realistic schedules
    function getScheduleForService(name) {
      const n = name.toLowerCase();
      if (n.includes('hotel') || n.includes('posada')) return { "lunes": "00:00 - 23:59", "domingo": "00:00 - 23:59" }; // 24h
      if (n.includes('restaurante') || n.includes('cafe')) return { "lunes": "13:00 - 22:00", "domingo": "13:00 - 21:00" };
      if (n.includes('museo')) return { "lunes": "Cerrado", "martes": "09:00 - 17:00", "domingo": "10:00 - 15:00" };
      return { "lunes": "09:00 - 18:00", "domingo": "10:00 - 16:00" };
    }

    return items.map(item => ({
      ...item,
      coordenadas: item.coordenadas || generateCoords(),
      horarios: item.horarios || getScheduleForService(item.nombre),
      img_profile: item.img_profile || getImageForService(item.nombre),
      calificacion: item.calificacion || parseFloat((Math.random() * 2 + 3).toFixed(1)), // Random rating 3-5
      comentarios: []
    }));
  } catch (e) {
    if (label === 'pueblo') {
      console.log(`Error parsing '${label}' - Returning empty array.`);
      return [];
    }
    console.log(`Error parsing '${label}':`, e.message);
    return [];
  }
}

function parse() {
  console.log('Parsing Bd_json.txt...');

  const db = {
    usuarios: [],
    proveedores: [],
    niveles: extractArray(content, 'nivel'),
    categoria_hotel: extractArray(content, 'Categoria_hotel'),
    tipo_servicio_alimento: extractArray(content, 'Tipo_Servicio_alimento'),
    tipo_alimento: extractArray(content, 'Tipo_Alimento'),
    tipo_pago: extractArray(content, 'Tipo_pago'),
    localidades: extractArray(content, 'Localidad'),
    tipo_hotel: extractArray(content, 'Tipo_hotel'),
    atributos: [],
    servicios: extractArray(content, 'servicio'),
    hoteles: extractArray(content, 'Hoteles'),
    alimentos: [], // Alimentos is empty in file
    pueblos: [] // Pueblo logic below
  };

  // Try parsing pueblos specifically if extractArray failed or if we want to be safe
  const pueblosRaw = extractArray(content, 'pueblo');
  if (pueblosRaw.length > 0) db.pueblos = pueblosRaw;

  // Atributos Logic
  // We want the array that looks like { "id": 1, ... } not { "_id": ... }
  // The file has two arrays. The second one usually starts with "Atributos:" followed by [ { "id": 1

  // Find all occurrences of "Atributos"
  const indices = [];
  const regex = /Atributos:/g;
  let m;
  while ((m = regex.exec(content)) !== null) {
    indices.push(m.index);
  }

  // usually the second one is what we want
  let atributosContent = "";
  if (indices.length >= 2) {
    atributosContent = content.substring(indices[1]);
  } else {
    atributosContent = content; // Fallback
  }

  const atributosArray = extractArray(atributosContent, 'Atributos');
  if (atributosArray.length > 0 && atributosArray[0].id) {
    db.atributos = atributosArray;
  } else {
    // If failed, try the first one but map _id to id if possible? 
    // Nah, let's just stick to empty if not found to avoid crashing API.
    console.log("Could not find Integer-based Atributos, using empty array.");
  }

  // Fallback: If attributes are still empty, seeding with defaults
  if (!db.atributos || db.atributos.length === 0) {
    console.log("Seeding default attributes...");
    db.atributos = [
      {
        "_id": "attr_1",
        "nombre": "Naturaleza",
        "descripcion": "Disfruta de paisajes y aire libre",
        "img": "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=400&q=80"
      },
      {
        "_id": "attr_2",
        "nombre": "Cultura",
        "descripcion": "Museos, historia y tradiciones",
        "img": "https://images.unsplash.com/photo-1518998053901-5348d3969105?auto=format&fit=crop&w=400&q=80"
      },
      {
        "_id": "attr_3",
        "nombre": "Gastronomía",
        "descripcion": "Sabores locales y restaurantes",
        "img": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=400&q=80"
      },
      {
        "_id": "attr_4",
        "nombre": "Aventura",
        "descripcion": "Actividades extremas y deporte",
        "img": "https://images.unsplash.com/photo-1533669955142-6a73332af4db?auto=format&fit=crop&w=400&q=80"
      },
      {
        "_id": "attr_5",
        "nombre": "Relajación",
        "descripcion": "Spas, calma y descanso",
        "img": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=400&q=80"
      },
      {
        "_id": "attr_6",
        "nombre": "Vida Nocturna",
        "descripcion": "Bares, música y fiesta",
        "img": "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?auto=format&fit=crop&w=400&q=80"
      }
    ];
  }



  // Add default user
  // usuario: correo: juan@example.com key: 111
  const bcrypt = require('bcryptjs');
  const salt = bcrypt.genSaltSync(10);
  const hash = bcrypt.hashSync('111', salt);

  db.usuarios.push({
    id: 'u_1',
    nombre: 'Juan Publico',
    correo: 'juan@example.com',
    password: hash,
    role: 'user',
    preferencias: []
  });

  // Write to file
  fs.writeFileSync(outputFile, JSON.stringify(db, null, 2));
  console.log(`Saved to ${outputFile}`);
}

parse();
