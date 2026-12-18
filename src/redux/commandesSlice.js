
import { createSlice } from "@reduxjs/toolkit";

const commandesSlice = createSlice({
    name: "commandes",

    initialState: {
        liste: [],
    },

    reducers: {
        // Add a new order at the beginning of the list
        ajouterCommande: (state, action) => {
            state.liste.unshift(action.payload);
        },

        // Delete one order using its ID
        supprimerCommande: (state, action) => {
            state.liste = state.liste.filter(
                (c) => c.id !== action.payload
            );
        },

        // Delete all orders belonging to one user
        viderHistorique: (state, action) => {
            state.liste = state.liste.filter(
                (c) => c.login !== action.payload
            );
        },
    },
});

// Automatically generated actions
export const {
    ajouterCommande,
    supprimerCommande,
    viderHistorique,
} = commandesSlice.actions;

// Export the reducer
export default commandesSlice.reducer;
