
import { create } from "zustand";

export const usePanier = create((set) => ({

    articles: [],

    ajouter: (produit) =>
        set((state) => {

            const existe = state.articles.find(
                (a) => a.id === produit.id
            );

            if (existe) {
                return {
                    articles: state.articles.map((a) =>
                        a.id === produit.id
                            ? { ...a, quantite: a.quantite + 1 }
                            : a
                    ),
                };
            }

            return {
                articles: [
                    ...state.articles,
                    {
                        id: produit.id,
                        nom: produit.nom,
                        prix: produit.prix,
                        quantite: 1,
                    },
                ],
            };
        }),

    diminuer: (id) =>
        set((state) => ({
            articles: state.articles
                .map((a) =>
                    a.id === id
                        ? { ...a, quantite: a.quantite - 1 }
                        : a
                )
                .filter((a) => a.quantite > 0),
        })),

    retirer: (id) =>
        set((state) => ({
            articles: state.articles.filter(
                (a) => a.id !== id
            ),
        })),

    vider: () => set({ articles: [] }),

}));
