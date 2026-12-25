
const API_URL = "http://192.168.1.6:3000";


export async function getProduit(code) {
  const response = await fetch(`${API_URL}/api/produits/${code}`);

  if (!response.ok) {
    throw new Error("Produit introuvable.");
  }

  return await response.json();
}

export async function creerCommande({
  items,
  total,
  localisation = null,
}) {
  const response = await fetch(`${API_URL}/api/commandes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      items,
      total,
      latitude: localisation?.latitude ?? null,
      longitude: localisation?.longitude ?? null,
      ville: localisation?.ville ?? null,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Impossible de créer la commande.");
  }

  return data.commande;
}

export default API_URL;
