
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '../src/data/db.json');

// Mix of culture, nature, and landmark images for activities
const activityImages = [
    "https://images.unsplash.com/photo-1599423300746-b62533397364?auto=format&fit=crop&w=800&q=80", // Museum/Culture
    "https://images.unsplash.com/photo-1589828952402-b2f1265b7501?auto=format&fit=crop&w=800&q=80", // Park
    "https://images.unsplash.com/photo-1518998053901-5348d3969105?auto=format&fit=crop&w=800&q=80", // Museum interior
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80", // Nature/Landscape
    "https://images.unsplash.com/photo-1566127444979-b3d2b654e3d7?auto=format&fit=crop&w=800&q=80", // Historic building
    "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=800&q=80", // Nature trail
    "https://images.unsplash.com/photo-1533669955142-6a73332af4db?auto=format&fit=crop&w=800&q=80", // Adventure
    "https://images.unsplash.com/photo-1544985223-3b1a8519e59d?auto=format&fit=crop&w=800&q=80", // Festival/Culture
    "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?auto=format&fit=crop&w=800&q=80", // Night/Festival
    "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=800&q=80", // Nature small
    "https://images.unsplash.com/photo-1623568772969-9336d370126c?auto=format&fit=crop&w=800&q=80", // Historic
    "https://images.unsplash.com/photo-1562240974-954842d07639?auto=format&fit=crop&w=800&q=80", // Colorful market
];

try {
    const rawData = fs.readFileSync(dbPath, 'utf8');
    const db = JSON.parse(rawData);

    if (db.servicios && Array.isArray(db.servicios)) {
        db.servicios = db.servicios.map((actividad, index) => {
            // Assign a random image from the list, ensuring consistency based on index
            const imgUrl = activityImages[index % activityImages.length];
            return {
                ...actividad,
                img_profile: imgUrl
            };
        });

        fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
        console.log(`Updated images for ${db.servicios.length} activities successfully.`);
    } else {
        console.error('No servicios array found in db.json');
    }
} catch (error) {
    console.error('Error updating DB:', error);
}
