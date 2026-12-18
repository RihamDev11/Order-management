
import { router } from "expo-router";

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  articles,
  calculerTTC,
} from "../../../data/articles";

// Redux imports
import { useDispatch } from "react-redux";
import { ajouterArticle } from "../../../redux/panierSlice";

export default function Accueil() {

  // Get dispatch
  const dispatch = useDispatch();

  return (
    <ScrollView style={styles.container}>

      <Text style={styles.titre}>
        Catalogue EMSI
      </Text>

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

          {/* Add product using Redux */}
          <Pressable
            style={styles.boutonAjouter}
            onPress={() =>
              dispatch(
                ajouterArticle({
                  id: a.code,
                  nom: a.nom,
                  prix: calculerTTC(a),
                })
              )
            }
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
