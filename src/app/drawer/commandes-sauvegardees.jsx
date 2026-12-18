
import { useState, useCallback } from "react";

import {
    Alert,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { useFocusEffect } from "expo-router";

import {
    getCommandes,
    supprimerCommande,
} from "../../db/database";

export default function CommandesSauvegardees() {

    const [commandes, setCommandes] = useState([]);
    const [chargement, setChargement] = useState(true);

    // Load orders from SQLite
    async function chargerCommandes() {
        try {
            setChargement(true);

            const resultat = await getCommandes();

            setCommandes(resultat);

        } catch (error) {
            console.error("Erreur chargement commandes:", error);

            Alert.alert(
                "Erreur",
                "Impossible de charger les commandes."
            );

        } finally {
            setChargement(false);
        }
    }

    // Refresh whenever the screen receives focus
    useFocusEffect(
        useCallback(() => {
            chargerCommandes();
        }, [])
    );

    // Delete an order
    function confirmerSuppression(id) {

        Alert.alert(
            "Supprimer la commande",
            "Voulez-vous vraiment supprimer cette commande ?",
            [
                {
                    text: "Annuler",
                    style: "cancel",
                },
                {
                    text: "Supprimer",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await supprimerCommande(id);

                            await chargerCommandes();

                            Alert.alert(
                                "Succès",
                                "Commande supprimée."
                            );

                        } catch (error) {
                            console.error(
                                "Erreur suppression:",
                                error
                            );

                            Alert.alert(
                                "Erreur",
                                "Impossible de supprimer cette commande."
                            );
                        }
                    },
                },
            ]
        );
    }

    // Format date
    function formaterDate(date) {
        return new Date(date).toLocaleString("fr-FR");
    }

    // Display one saved order
    function renderCommande({ item }) {

        return (
            <View style={styles.carte}>

                <Text style={styles.titre}>
                    Commande #{item.id}
                </Text>

                <Text style={styles.date}>
                    Date : {formaterDate(item.date)}
                </Text>

                <Text style={styles.sousTitre}>
                    Articles :
                </Text>

                {item.contenu.map((article, index) => (
                    <Text
                        key={`${item.id}-${article.id}-${index}`}
                        style={styles.article}
                    >
                        • {article.nom} x {article.quantite}
                    </Text>
                ))}

                <Text style={styles.total}>
                    Total : {item.total} DH
                </Text>

                <Pressable
                    style={styles.boutonSupprimer}
                    onPress={() => confirmerSuppression(item.id)}
                >
                    <Text style={styles.texteBouton}>
                        Supprimer
                    </Text>
                </Pressable>

            </View>
        );
    }

    return (
        <View style={styles.container}>

            <Text style={styles.titrePage}>
                Mes commandes sauvegardées
            </Text>

            {chargement ? (

                <Text style={styles.message}>
                    Chargement...
                </Text>

            ) : commandes.length === 0 ? (

                <Text style={styles.message}>
                    Aucune commande sauvegardée
                </Text>

            ) : (

                <FlatList
                    data={commandes}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={renderCommande}
                    contentContainerStyle={styles.liste}
                />

            )}

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#F3F6FA",
        padding: 15,
    },

    titrePage: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#172B4D",
        marginBottom: 15,
    },

    liste: {
        paddingBottom: 20,
    },

    carte: {
        backgroundColor: "white",
        padding: 15,
        borderRadius: 10,
        marginBottom: 15,
        elevation: 2,
    },

    titre: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#1D4ED8",
        marginBottom: 8,
    },

    date: {
        color: "#64748B",
        marginBottom: 12,
    },

    sousTitre: {
        fontSize: 16,
        fontWeight: "bold",
        marginBottom: 5,
        color: "#172B4D",
    },

    article: {
        fontSize: 15,
        marginBottom: 5,
        color: "#334155",
    },

    total: {
        fontSize: 17,
        fontWeight: "bold",
        color: "#172B4D",
        textAlign: "right",
        marginTop: 12,
        marginBottom: 12,
    },

    boutonSupprimer: {
        backgroundColor: "#DC2626",
        padding: 12,
        borderRadius: 8,
        alignItems: "center",
    },

    texteBouton: {
        color: "white",
        fontWeight: "bold",
    },

    message: {
        fontSize: 17,
        color: "#64748B",
        textAlign: "center",
        marginTop: 40,
    },

});
