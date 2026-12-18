
import { useState } from "react";

import {
    View,
    Text,
    TextInput,
    Pressable,
    StyleSheet
} from "react-native";

import { useAuth } from "../../../context/AuthContext";

export default function Profil() {

    // Get the connected user and logout function
    const { user, logout } = useAuth();

    // User information
    const [nom, setNom] = useState(user?.nom);
    const [email, setEmail] = useState(user?.login + "@emsi.ma");

    return (
        <View style={styles.container}>

            <Text style={styles.titre}>Mon Profil</Text>

            <Text style={styles.label}>
                Connecté en tant que : {user?.login}
            </Text>

            <Text style={styles.label}>Nom</Text>

            <TextInput
                style={styles.input}
                value={nom}
                onChangeText={setNom}
            />

            <Text style={styles.label}>Email</Text>

            <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
            />

            <Pressable style={styles.bouton}>
                <Text style={styles.texteBouton}>
                    Enregistrer
                </Text>
            </Pressable>

            <Pressable
                style={[styles.bouton, styles.boutonDeconnexion]}
                onPress={logout}
            >
                <Text style={styles.texteBouton}>
                    Se déconnecter
                </Text>
            </Pressable>

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        padding: 20,
        backgroundColor: "#F3F6FA"
    },

    titre: {
        fontSize: 25,
        fontWeight: "bold",
        marginBottom: 20
    },

    label: {
        fontSize: 16,
        marginBottom: 8
    },

    input: {
        backgroundColor: "white",
        borderWidth: 1,
        borderColor: "#DDD",
        borderRadius: 8,
        padding: 12,
        marginBottom: 15
    },

    bouton: {
        backgroundColor: "#1D4ED8",
        padding: 15,
        borderRadius: 8,
        alignItems: "center"
    },

    boutonDeconnexion: {
        backgroundColor: "#DC2626",
        marginTop: 12
    },

    texteBouton: {
        color: "white",
        fontWeight: "bold"
    }

});
