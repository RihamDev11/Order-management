
import { router } from "expo-router";

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import * as Haptics from "expo-haptics";

import {
  articles,
  calculerTTC,
} from "../../../data/articles";

import { useDispatch } from "react-redux";
import { ajouterArticle } from "../../../redux/panierSlice";

export default function Accueil() {
  const dispatch = useDispatch();

  const ajouterAuPanier = async (article) => {
    dispatch(
      ajouterArticle({
        id: article.code,
        nom: article.nom,
        prix: calculerTTC(article),
      })
    );

    try {
      await Haptics.impactAsync(
        Haptics.ImpactFeedbackStyle.Light
      );
    } catch (error) {
      console.log("Haptic feedback unavailable:", error);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.titre}>
        Catalogue EMSI
      </Text>

      <Pressable
        style={styles.boutonScanner}
        onPress={() => router.push("/scanner")}
      >
        <Text style={styles.texteBoutonScanner}>
          Scanner un produit QR
        </Text>
      </Pressable>

      {articles.map((a) => (
        <View key={a.code} style={styles.carte}>
          <Text style={styles.nom}>
            {a.nom}
          </Text>

          <Text style={styles.info}>
            {a.famille} — {a.gamme}
          </Text>

          <Text style={styles.info}>
            Marque : {a.marque}
          </Text>

          <Text style={styles.prix}>
            Prix TTC : {calculerTTC(a)} DH
          </Text>

          <Text style={styles.stock}>
            Stock : {a.stock}
          </Text>

          <Pressable
            style={styles.bouton}
            onPress={() =>
              router.push({
                pathname: "/details",
                params: { code: a.code },
              })
            }
          >
            <Text style={styles.texteBouton}>
              Voir détails
            </Text>
          </Pressable>

          <Pressable
            style={styles.boutonAjouter}
            onPress={() => ajouterAuPanier(a)}
          >
            <Text style={styles.texteBouton}>
              Ajouter au panier
            </Text>
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F6FA",
    padding: 15,
  },

  titre: {
    fontSize: 25,
    fontWeight: "bold",
    marginBottom: 20,
  },

  boutonScanner: {
    backgroundColor: "#7C3AED",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 20,
  },

  texteBoutonScanner: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },

  carte: {
    backgroundColor: "white",
    padding: 15,
    marginBottom: 12,
    borderRadius: 10,
  },

  nom: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
  },

  info: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 4,
  },

  prix: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1D4ED8",
    marginTop: 8,
  },

  stock: {
    fontSize: 14,
    color: "#16A34A",
    marginTop: 5,
  },

  bouton: {
    backgroundColor: "#64748B",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },

  boutonAjouter: {
    backgroundColor: "#1D4ED8",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },

  texteBouton: {
    color: "white",
    fontWeight: "bold",
  },
});
