
import { createSlice } from "@reduxjs/toolkit";

const panierSlice = createSlice({
    name: "panier",

    initialState: {
        articles: [],
    },

    reducers: {

        // Add a product or increase its quantity
        ajouterArticle: (state, action) => {
            const produit = action.payload;

            const existe = state.articles.find(
                (a) => a.id === produit.id
            );

            if (existe) {
                existe.quantite += 1;
            } else {
                state.articles.push({
                    id: produit.id,
                    nom: produit.nom,
                    prix: produit.prix,
                    quantite: 1,
                });
            }
        },

        // Decrease quantity
        diminuerQuantite: (state, action) => {
            const article = state.articles.find(
                (a) => a.id === action.payload
            );

            if (article) {
                article.quantite -= 1;
            }

            state.articles = state.articles.filter(
                (a) => a.quantite > 0
            );
        },

        // Remove a product
        retirerArticle: (state, action) => {
            state.articles = state.articles.filter(
                (a) => a.id !== action.payload
            );
        },

        // Empty the cart
        viderPanier: (state) => {
            state.articles = [];
        },
    },
});

export const {
    ajouterArticle,
    diminuerQuantite,
    retirerArticle,
    viderPanier,
} = panierSlice.actions;

export default panierSlice.reducer;
