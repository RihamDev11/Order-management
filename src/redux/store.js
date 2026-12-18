
import { configureStore } from "@reduxjs/toolkit";

import commandesReducer from "./commandesSlice";
import panierReducer from "./panierSlice";

export const store = configureStore({
    reducer: {
        commandes: commandesReducer,
        panier: panierReducer,
    },
});
