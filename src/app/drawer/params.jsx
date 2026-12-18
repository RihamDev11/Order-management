
import { View, Text, StyleSheet } from "react-native";
import { useAuth } from "../../context/AuthContext";

export default function Params() {
    const { user, logout } = useAuth();

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Paramètres</Text>

            <Text style={styles.text}>
                Login : {user?.login}
            </Text>

            <Text style={styles.text}>
                Nom : {user?.nom}
            </Text>

            <Text style={styles.text}>
                Bienvenue dans les paramètres de votre compte.
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: "#F3F6FA"
    },
    title: {
        fontSize: 25,
        fontWeight: "bold",
        marginBottom: 20
    },
    text: {
        fontSize: 16,
        marginBottom: 15
    }
});
