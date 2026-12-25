
import * as SQLite from "expo-sqlite";

// Open the database
const dbPromise = SQLite.openDatabaseAsync("commandes.db");

// Initialize the database and migrate older versions
export async function initDB() {
    const db = await dbPromise;

    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS commandes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT,
            total REAL,
            contenu TEXT
        );
    `);

    // Check existing columns to support older databases
    const columns = await db.getAllAsync(
        "PRAGMA table_info(commandes)"
    );

    const columnNames = columns.map((column) => column.name);

    if (!columnNames.includes("latitude")) {
        await db.execAsync(
            "ALTER TABLE commandes ADD COLUMN latitude REAL"
        );
    }

    if (!columnNames.includes("longitude")) {
        await db.execAsync(
            "ALTER TABLE commandes ADD COLUMN longitude REAL"
        );
    }

    if (!columnNames.includes("ville")) {
        await db.execAsync(
            "ALTER TABLE commandes ADD COLUMN ville TEXT"
        );
    }

    console.log("Database initialized!");
}

// Save an order, with optional GPS location
export async function sauvegarderCommande(items, total, localisation = null) {
    await initDB();

    const db = await dbPromise;

    const date = new Date().toISOString();
    const contenu = JSON.stringify(items);

    const latitude = localisation?.latitude ?? null;
    const longitude = localisation?.longitude ?? null;
    const ville = localisation?.ville ?? null;

    await db.runAsync(
        `INSERT INTO commandes
         (date, total, contenu, latitude, longitude, ville)
         VALUES (?, ?, ?, ?, ?, ?)`,
        date,
        total,
        contenu,
        latitude,
        longitude,
        ville
    );

    console.log("Commande sauvegardée!");
}

// Get all saved orders
export async function getCommandes() {
    await initDB();

    const db = await dbPromise;

    const commandes = await db.getAllAsync(
        "SELECT * FROM commandes ORDER BY date DESC"
    );

    return commandes.map((commande) => ({
        ...commande,
        contenu: JSON.parse(commande.contenu),
    }));
}

// Delete an order
export async function supprimerCommande(id) {
    await initDB();

    const db = await dbPromise;

    await db.runAsync(
        "DELETE FROM commandes WHERE id = ?",
        id
    );

    console.log("Commande supprimée!");
}
