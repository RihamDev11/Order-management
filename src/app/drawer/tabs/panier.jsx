
import { useCallback, useState } from "react";

import {
    Alert,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "expo-router";

import * as Haptics from "expo-haptics";
import * as Speech from "expo-speech";

import { useSecousse } from "../../../utilitaires/secousse";
import { lirePosition } from "../../../utilitaires/position";

import {
    ajouterArticle,
    diminuerQuantite,
    retirerArticle,
    viderPanier,
} from "../../../redux/panierSlice";

import { sauvegarderCommande } from "../../../db/database";
import { creerCommande } from "../../../services/api";

export default function Panier() {
    const articles = useSelector(
        (state) => state.panier.articles
    );

    const dispatch = useDispatch();
    const router = useRouter();

    const [enregistrement, setEnregistrement] = useState(false);
    const [demandeVider, setDemandeVider] = useState(false);

    // SHAKE DETECTION
    const demander = useCallback(() => {
        setDemandeVider(true);
    }, []);

    useSecousse(demander);

    // EMPTY CART
    const vider = useCallback(() => {
        dispatch(viderPanier());
        setDemandeVider(false);
    }, [dispatch]);

    // ORDER TOTAL
    const total = articles.reduce(
        (somme, a) => somme + a.prix * a.quantite,
        0
    );

    // CREATE ORDER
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

            // Keep a copy of the cart before sending the order
            const commande = articles.map((a) => ({ ...a }));

            // 1. Get optional GPS location
            const localisation = await lirePosition();

            // 2. Send order to backend
            const commandeServeur = await creerCommande({
                items: commande,
                total,
                localisation,
            });

            // 3. Save a local SQLite backup
            await sauvegarderCommande(
                commande,
                total,
                localisation
            );

            // 4. Success haptic feedback
            try {
                await Haptics.notificationAsync(
                    Haptics.NotificationFeedbackType.Success
                );
            } catch (error) {
                console.log("Haptic feedback unavailable:", error);
            }

            // 5. French voice announcement
            try {
                Speech.speak(
                    `Commande numéro ${commandeServeur.id} enregistrée. Total : ${commandeServeur.total ?? total} dirhams.`,
                    {
                        language: "fr-FR",
                        pitch: 1.0,
                        rate: 0.9,
                    }
                );
            } catch (error) {
                console.log("Speech unavailable:", error);
            }

            // 6. Clear cart only after successful saving
            dispatch(viderPanier());
            setDemandeVider(false);

            const message = localisation
                ? `Commande N° ${commandeServeur.id} enregistrée avec succès.\nVille : ${localisation.ville || "Non disponible"}`
                : `Commande N° ${commandeServeur.id} enregistrée sans localisation.`;

            Alert.alert(
                "Commande enregistrée",
                message,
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
            console.error("Erreur commande:", error);

            Alert.alert(
                "Erreur",
                error.message || "Impossible d'enregistrer la commande."
            );

        } finally {
            setEnregistrement(false);
        }
    }

    // EMPTY CART SCREEN
    if (articles.length === 0) {
        return (
            <View style={styles.vide}>
                <Text style={styles.titre}>
                    Votre panier est vide
                </Text>
            </View>
        );
    }

    // CART SCREEN
    return (
        <View style={styles.container}>

            {/* SHAKE CONFIRMATION BANNER */}
            {demandeVider && (
                <View style={styles.bandeau}>
                    <Text style={styles.texteBandeau}>
                        Vous avez secoué le téléphone. Vider le panier ?
                    </Text>

                    <View style={styles.actionsBandeau}>
                        <Pressable onPress={vider}>
                            <Text style={styles.oui}>
                                Oui, vider
                            </Text>
                        </Pressable>

                        <Pressable
                            onPress={() => setDemandeVider(false)}
                        >
                            <Text style={styles.non}>
                                Non
                            </Text>
                        </Pressable>
                    </View>
                </View>
            )}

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

                        <Pressable
                            style={styles.petitBouton}
                            onPress={() =>
                                dispatch(ajouterArticle(item))
                            }
                        >
                            <Text style={styles.texteBouton}>+</Text>
                        </Pressable>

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

            <Text style={styles.total}>
                Total : {total} DH
            </Text>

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

            <Pressable
                style={[styles.bouton, styles.boutonVider]}
                onPress={vider}
                disabled={enregistrement}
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

    bandeau: {
        backgroundColor: "#FEF3C7",
        padding: 15,
        borderRadius: 10,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: "#F59E0B",
    },

    texteBandeau: {
        color: "#92400E",
        fontWeight: "600",
        fontSize: 14,
        marginBottom: 12,
    },

    actionsBandeau: {
        flexDirection: "row",
        gap: 25,
    },

    oui: {
        color: "#DC2626",
        fontWeight: "bold",
        fontSize: 15,
    },

    non: {
        color: "#1D4ED8",
        fontWeight: "bold",
        fontSize: 15,
    },
});
