
const express = require("express");
const cors = require("cors");
const db = require("./db");
const QRCode = require("qrcode");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// ============================================
// TEST ENDPOINT
// ============================================

app.get("/", (req, res) => {
  res.json({
    message: "EMSI Catalogue API is running!"
  });
});

// ============================================
// GET ONE PRODUCT BY ITS CODE
// ============================================

app.get("/api/produits/:id", (req, res) => {
  const { id } = req.params;

  db.get(
    "SELECT * FROM produits WHERE code = ? AND actif = 1",
    [id],
    (error, produit) => {
      if (error) {
        return res.status(500).json({
          error: "Database error"
        });
      }

      if (!produit) {
        return res.status(404).json({
          error: "Product not found"
        });
      }

      res.json(produit);
    }
  );
});

// ============================================
// CREATE AN ORDER
// ============================================

app.post("/api/commandes", (req, res) => {
  const {
    items,
    total,
    latitude,
    longitude,
    ville
  } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      error: "Order must contain at least one product."
    });
  }

  if (
    typeof total !== "number" ||
    !Number.isFinite(total) ||
    total < 0
  ) {
    return res.status(400).json({
      error: "Invalid order total."
    });
  }

  const date = new Date().toISOString();
  const contenu = JSON.stringify(items);

  db.run(
    `INSERT INTO commandes
     (date, total, contenu, latitude, longitude, ville)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      date,
      total,
      contenu,
      latitude ?? null,
      longitude ?? null,
      ville ?? null
    ],
    function (error) {
      if (error) {
        console.error("Order insertion error:", error.message);

        return res.status(500).json({
          error: "Could not save order."
        });
      }

      res.status(201).json({
        message: "Order created successfully.",
        commande: {
          id: this.lastID,
          date,
          total,
          items,
          latitude: latitude ?? null,
          longitude: longitude ?? null,
          ville: ville ?? null
        }
      });
    }
  );
});

// ============================================
// GET ALL ORDERS
// ============================================

app.get("/api/commandes", (req, res) => {
  db.all(
    "SELECT * FROM commandes ORDER BY date DESC",
    [],
    (error, commandes) => {
      if (error) {
        return res.status(500).json({
          error: "Could not retrieve orders."
        });
      }

      const result = commandes.map((commande) => {
        let contenu = [];

        try {
          contenu = JSON.parse(commande.contenu);
        } catch (parseError) {
          console.error("Invalid order content:", parseError.message);
        }

        return {
          ...commande,
          contenu
        };
      });

      res.json(result);
    }
  );
});

// ============================================
// DISPLAY ORDERS ON LEAFLET / OPENSTREETMAP
// ============================================

app.get("/carte", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Carte des commandes EMSI</title>

      <link
        rel="stylesheet"
        href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
      />

      <style>
        body {
          margin: 0;
          font-family: Arial, sans-serif;
        }

        h2 {
          padding: 15px;
          margin: 0;
          background: #1D4ED8;
          color: white;
        }

        #map {
          height: calc(100vh - 55px);
          width: 100%;
        }
      </style>
    </head>

    <body>
      <h2>Localisation des commandes EMSI</h2>
      <div id="map"></div>

      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>

      <script>
        const map = L.map("map").setView([31.7917, -7.0926], 5);

        L.tileLayer(
          "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
          {
            attribution: "&copy; OpenStreetMap contributors"
          }
        ).addTo(map);

        async function chargerCommandes() {
          try {
            const response = await fetch("/api/commandes");

            if (!response.ok) {
              throw new Error("Erreur de chargement des commandes");
            }

            const commandes = await response.json();
            const positions = [];

            commandes.forEach((commande) => {
              if (
                commande.latitude == null ||
                commande.longitude == null
              ) {
                return;
              }

              const latitude = Number(commande.latitude);
              const longitude = Number(commande.longitude);

              if (
                !Number.isFinite(latitude) ||
                !Number.isFinite(longitude) ||
                Math.abs(latitude) > 90 ||
                Math.abs(longitude) > 180
              ) {
                return;
              }

              const marker = L.marker([
                latitude,
                longitude
              ]).addTo(map);

              const popup = document.createElement("div");

              const titre = document.createElement("strong");
              titre.textContent = "Commande #" + commande.id;

              const ville = document.createElement("p");
              ville.textContent = "Ville : " + (commande.ville || "Inconnue");

              const total = document.createElement("p");
              total.textContent = "Total : " + commande.total + " DH";

              popup.appendChild(titre);
              popup.appendChild(ville);
              popup.appendChild(total);

              marker.bindPopup(popup);

              positions.push([latitude, longitude]);
            });

            if (positions.length > 0) {
              map.fitBounds(positions, {
                padding: [40, 40]
              });
            } else {
              alert("Aucune commande avec localisation GPS disponible.");
            }

          } catch (error) {
            console.error(error);
            alert("Impossible de charger les commandes.");
          }
        }

        chargerCommandes();
      </script>
    </body>
    </html>
  `);
});

// ============================================
// GENERATE QR LABELS FOR ALL ACTIVE PRODUCTS
// ============================================

app.get("/etiquettes", (req, res) => {
  db.all(
    "SELECT * FROM produits WHERE actif = 1 ORDER BY code",
    [],
    async (error, produits) => {
      if (error) {
        console.error("Product retrieval error:", error.message);
        return res.status(500).send("Database error.");
      }

      try {
        const etiquettes = await Promise.all(
          produits.map(async (produit) => {
            const contenuQR = `EMSI-PRODUIT:${produit.code}`;

            const imageQR = await QRCode.toDataURL(contenuQR);

            return {
              ...produit,
              contenuQR,
              imageQR
            };
          })
        );

        const cartes = etiquettes.map((produit) => `
          <div class="carte">
            <img
              src="${produit.imageQR}"
              alt="QR ${produit.code}"
            />

            <h3>${produit.nom}</h3>
            <p><strong>Code :</strong> ${produit.code}</p>
            <p>${produit.contenuQR}</p>
          </div>
        `).join("");

        res.send(`
          <!DOCTYPE html>
          <html lang="fr">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">

            <title>Étiquettes QR - EMSI</title>

            <style>
              * {
                box-sizing: border-box;
              }

              body {
                font-family: Arial, sans-serif;
                background: #f3f6fa;
                padding: 20px;
                margin: 0;
              }

              h1 {
                color: #1d4ed8;
                text-align: center;
                margin-bottom: 30px;
              }

              .grille {
                display: grid;
                grid-template-columns: repeat(
                  auto-fit,
                  minmax(220px, 1fr)
                );
                gap: 20px;
              }

              .carte {
                background: white;
                padding: 20px;
                border-radius: 12px;
                text-align: center;
                box-shadow: 0 2px 8px rgba(0,0,0,0.1);
              }

              .carte img {
                width: 180px;
                height: 180px;
              }

              .carte h3 {
                color: #172b4d;
              }

              .carte p {
                color: #555;
                word-break: break-word;
              }

              @media print {
                body {
                  background: white;
                }

                .carte {
                  box-shadow: none;
                  border: 1px solid #ddd;
                  break-inside: avoid;
                }
              }
            </style>
          </head>

          <body>
            <h1>Étiquettes QR des produits EMSI</h1>

            <div class="grille">
              ${cartes}
            </div>
          </body>
          </html>
        `);

      } catch (error) {
        console.error("QR generation error:", error);
        res.status(500).send("QR generation failed.");
      }
    }
  );
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, "0.0.0.0", () => {
  console.log(`EMSI Catalogue API running on port ${PORT}`);
});
