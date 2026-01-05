import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'src', 'data', 'db.json');
const INIT_PATH = path.join(process.cwd(), 'src', 'data', 'initialData.json');

// Interface for database schema (partial)
interface Database {
    usuarios: any[];
    proveedores: any[];
    [key: string]: any[];
}

let cachedDb: Database | null = null;

function loadDb(): Database {
    if (cachedDb) return cachedDb;

    if (!fs.existsSync(DB_PATH)) {
        if (fs.existsSync(INIT_PATH)) {
            const initData = fs.readFileSync(INIT_PATH, 'utf-8');
            fs.writeFileSync(DB_PATH, initData);
            cachedDb = JSON.parse(initData);
        } else {
            cachedDb = { usuarios: [], proveedores: [] }; // Fallback
        }
    } else {
        cachedDb = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
    }
    return cachedDb as Database;
}

function saveDb() {
    if (cachedDb) {
        fs.writeFileSync(DB_PATH, JSON.stringify(cachedDb, null, 2));
    }
}

export const db = {
    collection: (name: string) => {
        return {
            find: (predicate?: (item: any) => boolean) => {
                const data = loadDb();
                const collection = data[name] || [];
                if (!predicate) return collection;
                return collection.filter(predicate);
            },
            findOne: (predicate: (item: any) => boolean) => {
                const data = loadDb();
                const collection = data[name] || [];
                return collection.find(predicate) || null;
            },
            findById: (id: string | number) => {
                const data = loadDb();
                const collection = data[name] || [];
                // Handle both string and number IDs
                return collection.find((item: any) => item.id == id || item._id == id) || null;
            },
            create: (item: any) => {
                const data = loadDb();
                if (!data[name]) data[name] = [];

                // Auto-generate ID if missing
                if (!item.id && !item._id) {
                    const crypto = require('crypto');
                    item.id = crypto.randomUUID();
                }

                data[name].push(item);
                saveDb();
                return item;
            },
            update: (id: string | number, updates: any) => {
                const data = loadDb();
                const collection = data[name] || [];
                const index = collection.findIndex((item: any) => item.id == id || item._id == id);

                if (index === -1) return null;

                collection[index] = { ...collection[index], ...updates };
                saveDb();
                return collection[index];
            },
            delete: (id: string | number) => {
                const data = loadDb();
                const collection = data[name];
                if (!collection) return false;

                const initialLength = collection.length;
                data[name] = collection.filter((item: any) => item.id != id && item._id != id);

                if (data[name].length !== initialLength) {
                    saveDb();
                    return true;
                }
                return false;
            }
        };
    }
};
