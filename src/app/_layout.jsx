
import { useEffect } from "react";
import { Stack } from "expo-router";
import { AuthProvider, useAuth } from "../context/AuthContext";

// Redux imports
import { Provider } from "react-redux";
import { store } from "../redux/store";

// SQLite import
import { initDB } from "../db/database";

// Navigation component
function RootNavigator() {

    const { user } = useAuth();

    const estConnecte = user !== null;

    return (
        <Stack>

            {/* Screens accessible only when connected */}
            <Stack.Protected guard={estConnecte}>

                <Stack.Screen
                    name="index"
                    options={{ headerShown: false }}
                />

                <Stack.Screen
                    name="drawer"
                    options={{ headerShown: false }}
                />

                <Stack.Screen
                    name="details"
                    options={{ title: "Détails article" }}
                />

                <Stack.Screen
                    name="detail-client"
                    options={{ title: "Détail client" }}
                />

            </Stack.Protected>

            {/* Screen accessible only when NOT connected */}
            <Stack.Protected guard={!estConnecte}>

                <Stack.Screen
                    name="login"
                    options={{ headerShown: false }}
                />

            </Stack.Protected>

            {/* Screen accessible only to admin */}
            <Stack.Protected guard={user?.role === "admin"}>

                <Stack.Screen
                    name="chiffre_daffaire"
                    options={{
                        title: "Chiffre d'affaires",
                    }}
                />

            </Stack.Protected>

        </Stack>
    );
}

// Root layout
export default function RootLayout() {

    // Initialize SQLite when the application starts
    useEffect(() => {

        initDB()
            .then(() => {
                console.log("SQLite database initialized successfully");
            })
            .catch((error) => {
                console.error("SQLite initialization error:", error);
            });

    }, []);

    return (
        <Provider store={store}>

            <AuthProvider>
                <RootNavigator />
            </AuthProvider>

        </Provider>
    );
}
