
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dbPath = path.join(__dirname, "emsi.db");

const db = new sqlite3.Database(dbPath, (error) => {
  if (error) {
    console.error("Database connection error:", error.message);
  } else {
    console.log("Connected to backend SQLite database.");
  }
});

db.serialize(() => {
  // Products table
  db.run(`
    CREATE TABLE IF NOT EXISTS produits (
      code TEXT PRIMARY KEY,
      nom TEXT NOT NULL,
      famille TEXT,
      gamme TEXT,
      marque TEXT,
      prixHT REAL NOT NULL,
      tva REAL NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      seuilAlerte INTEGER DEFAULT 0,
      unite TEXT,
      description TEXT,
      actif INTEGER DEFAULT 1
    )
  `);

  // Orders table
  db.run(`
    CREATE TABLE IF NOT EXISTS commandes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      total REAL NOT NULL,
      contenu TEXT NOT NULL,
      latitude REAL,
      longitude REAL,
      ville TEXT
    )
  `);
});

// Initial catalogue
const articles = [
  ["ART001", "PC Lenovo ThinkPad", "Informatique", "PC portable", "Lenovo", 6500, 20, 15, 5, "U", "Ordinateur portable professionnel", 1],
  ["ART002", "Écran Dell 24 pouces", "Informatique", "Écran", "Dell", 1900, 20, 3, 5, "U", "Écran Full HD", 1],
  ["ART003", "Souris Logitech", "Périphériques", "Souris", "Logitech", 180, 20, 0, 5, "U", "Souris sans fil", 1],
  ["ART004", "Clavier HP", "Périphériques", "Clavier", "HP", 250, 20, 2, 4, "U", "Clavier USB", 1],
  ["ART005", "Routeur TP-Link", "Réseau", "Routeur", "TP-Link", 850, 20, 22, 6, "U", "Routeur Wi-Fi professionnel", 1],
  ["ART006", "Switch Cisco 24 ports", "Réseau", "Switch", "Cisco", 3200, 20, 1, 3, "U", "Switch réseau administrable", 1],
  ["ART007", "SSD Samsung 1 To", "Stockage", "SSD", "Samsung", 900, 20, 18, 5, "U", "Disque SSD interne", 1],
  ["ART008", "Disque dur Seagate 2 To", "Stockage", "Disque dur", "Seagate", 750, 20, 0, 4, "U", "Disque dur externe", 1],
  ["ART009", "Imprimante HP LaserJet", "Bureautique", "Imprimante", "HP", 2700, 20, 7, 3, "U", "Imprimante laser", 1],
  ["ART010", "Ramette papier A4", "Bureautique", "Consommable", "Generic", 55, 20, 120, 20, "RAM", "Papier A4, 500 feuilles", 1],
  ["ART011", "Webcam Logitech HD", "Périphériques", "Webcam", "Logitech", 590, 20, 4, 5, "U", "Webcam pour visioconférence", 1],
  ["ART012", "PC HP ProBook", "Informatique", "PC portable", "HP", 7200, 20, 9, 3, "U", "Ordinateur portable professionnel", 1]
];

const insertProduct = db.prepare(`
  INSERT OR IGNORE INTO produits (
    code, nom, famille, gamme, marque, prixHT, tva,
    stock, seuilAlerte, unite, description, actif
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

articles.forEach((article) => insertProduct.run(article));

insertProduct.finalize((error) => {
  if (error) {
    console.error("Product insertion error:", error.message);
  } else {
    console.log("Catalogue initialized: 12 products.");
  }
});

module.exports = db;
