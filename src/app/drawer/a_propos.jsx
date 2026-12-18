
import { View, Text, StyleSheet } from "react-native";

export default function APropos() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>À propos</Text>

            <Text style={styles.text}>
                Catalogue EMSI
            </Text>

            <Text style={styles.text}>
                Cette application permet de consulter les articles
                et les informations des clients.
            </Text>

            <Text style={styles.text}>
                Version 1.0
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
