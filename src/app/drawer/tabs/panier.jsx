
import { useState } from "react";

import {
    Alert,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { useDispatch, useSelector } from "react-redux";

import {
    ajouterArticle,
    diminuerQuantite,
    retirerArticle,
    viderPanier,
} from "../../../redux/panierSlice";

import { useRouter } from "expo-router";

import { sauvegarderCommande } from "../../../db/database";

export default function Panier() {

    // Get articles from Redux
    const articles = useSelector(
        (state) => state.panier.articles
    );

    const dispatch = useDispatch();
    const router = useRouter();

    const [enregistrement, setEnregistrement] = useState(false);

    // Calculate total
    const total = articles.reduce(
        (somme, a) => somme + a.prix * a.quantite,
        0
    );

    // Save order in SQLite
    async function commander() {

        if (articles.length === 0) {
            Alert.alert(
                "Panier vide",
                "Ajoutez des articles avant de commander."
            );
            return;
        }

        try {
            setEnregistrement(true);

            // Copy articles before saving
            const commande = articles.map((a) => ({ ...a }));

            // Save in SQLite
            await sauvegarderCommande(commande, total);

            // Empty Redux cart after successful saving
            dispatch(viderPanier());

            // Confirmation and navigation
            Alert.alert(
                "Commande enregistrée",
                "Votre commande a été sauvegardée avec succès.",
                [
                    {
                        text: "OK",
                        onPress: () => {
                            router.push("/drawer/commandes-sauvegardees");
                        },
                    },
                ]
            );

        } catch (error) {
            console.error("Erreur sauvegarde:", error);

            Alert.alert(
                "Erreur",
                "Impossible d'enregistrer la commande."
            );

        } finally {
            setEnregistrement(false);
        }
    }

    // Empty cart
    if (articles.length === 0) {
        return (
            <View style={styles.vide}>
                <Text style={styles.titre}>
                    Votre panier est vide
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>

            <FlatList
                data={articles}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => (

                    <View style={styles.ligne}>

                        <View style={{ flex: 1 }}>
                            <Text style={styles.nom}>
                                {item.nom}
                            </Text>

                            <Text>
                                {item.prix} DH x {item.quantite}
                                {" = "}
                                {item.prix * item.quantite} DH
                            </Text>
                        </View>

                        {/* Decrease quantity */}
                        <Pressable
                            style={styles.petitBouton}
                            onPress={() =>
                                dispatch(diminuerQuantite(item.id))
                            }
                        >
                            <Text style={styles.texteBouton}>-</Text>
                        </Pressable>

                        <Text style={styles.quantite}>
                            {item.quantite}
                        </Text>

                        {/* Increase quantity */}
                        <Pressable
                            style={styles.petitBouton}
                            onPress={() =>
                                dispatch(ajouterArticle(item))
                            }
                        >
                            <Text style={styles.texteBouton}>+</Text>
                        </Pressable>

                        {/* Remove product */}
                        <Pressable
                            onPress={() =>
                                dispatch(retirerArticle(item.id))
                            }
                        >
                            <Text style={styles.supprimer}>
                                Supprimer
                            </Text>
                        </Pressable>

                    </View>
                )}
            />

            {/* Total */}
            <Text style={styles.total}>
                Total : {total} DH
            </Text>

            {/* Save order in SQLite */}
            <Pressable
                style={styles.bouton}
                onPress={commander}
                disabled={enregistrement}
            >
                <Text style={styles.texteBouton}>
                    {enregistrement
                        ? "Enregistrement..."
                        : "Enregistrer la commande"}
                </Text>
            </Pressable>

            {/* Empty cart */}
            <Pressable
                style={[styles.bouton, styles.boutonVider]}
                onPress={() => dispatch(viderPanier())}
            >
                <Text style={styles.texteBouton}>
                    Vider le panier
                </Text>
            </Pressable>

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        padding: 15,
        backgroundColor: "#F3F6FA",
    },

    vide: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 25,
    },

    titre: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#172B4D",
    },

    ligne: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "white",
        padding: 12,
        borderRadius: 8,
        marginBottom: 10,
        gap: 8,
    },

    nom: {
        fontWeight: "bold",
        fontSize: 16,
        color: "#172B4D",
    },

    petitBouton: {
        backgroundColor: "#1D4ED8",
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: "center",
        justifyContent: "center",
    },

    quantite: {
        fontSize: 16,
        fontWeight: "bold",
        minWidth: 20,
        textAlign: "center",
    },

    supprimer: {
        color: "#DC2626",
        marginLeft: 6,
    },

    total: {
        fontSize: 20,
        fontWeight: "bold",
        textAlign: "right",
        marginVertical: 15,
        color: "#172B4D",
    },

    bouton: {
        backgroundColor: "#1D4ED8",
        padding: 15,
        borderRadius: 8,
        alignItems: "center",
    },

    boutonVider: {
        backgroundColor: "#DC2626",
        marginTop: 10,
    },

    texteBouton: {
        color: "white",
        fontWeight: "bold",
        fontSize: 16,
    },

});
