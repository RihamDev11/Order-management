
import {
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { useDispatch, useSelector } from "react-redux";

import {
    supprimerCommande,
    viderHistorique,
} from "../../redux/commandesSlice";

import { useAuth } from "../../context/AuthContext";

export default function Commandes() {

    // Get all orders from Redux
    const toutes = useSelector(
        (state) => state.commandes.liste
    );

    // Get dispatch
    const dispatch = useDispatch();

    // Get connected user
    const { user } = useAuth();

    // Filter orders belonging to the connected user
    const mesCommandes = toutes.filter(
        (c) => c.login === user?.login
    );

    // Empty history screen
    if (mesCommandes.length === 0) {
        return (
            <View style={styles.vide}>

                <Text style={styles.titre}>
                    Aucune commande pour le moment
                </Text>

                <Text style={styles.description}>
                    Passez une commande depuis votre panier.
                </Text>

            </View>
        );
    }

    return (
        <View style={styles.container}>

            <FlatList
                data={mesCommandes}

                keyExtractor={(item) => String(item.id)}

                renderItem={({ item }) => (

                    <View style={styles.carte}>

                        <Text style={styles.titre}>
                            Commande du {item.date}
                        </Text>

                        {item.articles.map((a) => (

                            <Text key={a.id} style={styles.article}>
                                • {a.nom} x {a.quantite}
                                {" = "}
                                {a.prix * a.quantite} DH
                            </Text>

                        ))}

                        <Text style={styles.total}>
                            Total : {item.total} DH
                        </Text>

                        {/* Delete one order */}
                        <Pressable
                            onPress={() =>
                                dispatch(
                                    supprimerCommande(item.id)
                                )
                            }
                        >
                            <Text style={styles.supprimer}>
                                Supprimer cette commande
                            </Text>
                        </Pressable>

                    </View>

                )}

            />

            {/* Delete all orders of connected user */}
            <Pressable
                style={styles.bouton}
                onPress={() =>
                    dispatch(
                        viderHistorique(user?.login)
                    )
                }
            >
                <Text style={styles.texteBouton}>
                    Vider mon historique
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
        fontSize: 18,
        fontWeight: "bold",
        color: "#172B4D",
        marginBottom: 8,
    },

    description: {
        color: "#64748B",
        textAlign: "center",
    },

    carte: {
        backgroundColor: "white",
        padding: 15,
        borderRadius: 8,
        marginBottom: 12,
    },

    article: {
        fontSize: 14,
        marginTop: 5,
        color: "#334155",
    },

    total: {
        fontSize: 17,
        fontWeight: "bold",
        color: "#1D4ED8",
        marginTop: 10,
    },

    supprimer: {
        color: "#DC2626",
        marginTop: 12,
    },

    bouton: {
        backgroundColor: "#DC2626",
        padding: 15,
        borderRadius: 8,
        alignItems: "center",
        marginTop: 10,
    },

    texteBouton: {
        color: "white",
        fontWeight: "bold",
        fontSize: 16,
    },

});
