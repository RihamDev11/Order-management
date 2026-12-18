
import { Drawer } from "expo-router/drawer";
import { Pressable, Text } from "react-native";
import { useAuth } from "../../context/AuthContext";

export default function DrawerLayout() {

    const { user, logout } = useAuth();

    return (
        <Drawer
            screenOptions={{
                drawerActiveTintColor: "#1D4ED8",

                headerRight: () => (
                    <Pressable
                        onPress={logout}
                        style={{ marginRight: 15 }}
                    >
                        <Text
                            style={{
                                color: "#DC2626",
                                fontWeight: "bold"
                            }}
                        >
                            Déconnexion
                        </Text>
                    </Pressable>
                )
            }}
        >

            {/* Home */}
            <Drawer.Screen
                name="tabs"
                options={{
                    title: "Bonjour " + (user?.nom || ""),
                    drawerLabel: "Accueil"
                }}
            />

            {/* Existing order history */}
            <Drawer.Screen
                name="commandes"
                options={{
                    title: "Mes commandes",
                    drawerLabel: "Mes commandes"
                }}
            />

            {/* New SQLite saved orders screen */}
            <Drawer.Screen
                name="commandes-sauvegardees"
                options={{
                    title: "Commandes sauvegardées",
                    drawerLabel: "Commandes sauvegardées"
                }}
            />

            {/* Settings */}
            <Drawer.Screen
                name="params"
                options={{
                    title: "Paramètres",
                    drawerLabel: "Paramètres"
                }}
            />

            {/* About */}
            <Drawer.Screen
                name="a_propos"
                options={{
                    title: "À propos",
                    drawerLabel: "À propos"
                }}
            />

            {/* Admin only */}
            <Drawer.Screen
                name="chiffre_daffaire"
                options={{
                    title: "Chiffre d'affaires",
                    drawerLabel: "Chiffre d'affaires",
                    drawerItemStyle:
                        user?.role === "admin"
                            ? {}
                            : { display: "none" },
                }}
            />

        </Drawer>
    );
}
