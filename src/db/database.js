
import * as SQLite from "expo-sqlite";

// Open the database
const dbPromise = SQLite.openDatabaseAsync("commandes.db");

// Initialize the database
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

    console.log("Database initialized!");
}

// Save an order
export async function sauvegarderCommande(items, total) {
    await initDB();

    const db = await dbPromise;

    const date = new Date().toISOString();
    const contenu = JSON.stringify(items);

    await db.runAsync(
        `INSERT INTO commandes (date, total, contenu)
         VALUES (?, ?, ?)`,
        date,
        total,
        contenu
    );

    console.log("Commande sauvegardée!");
}

// Get all saved orders
export async function getCommandes() {
    await initDB();

    const db = await dbPromise;

    const commandes = await db.getAllAsync(
        `SELECT * FROM commandes ORDER BY date DESC`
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
        `DELETE FROM commandes WHERE id = ?`,
        id
    );

    console.log("Commande supprimée!");
}
