
import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useDispatch } from "react-redux";

import { ajouterArticle } from "../redux/panierSlice";
import { getProduit } from "../services/api";

export default function ScannerScreen() {
  const dispatch = useDispatch();

  const [permission, requestPermission] = useCameraPermissions();

  const [torchActive, setTorchActive] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(
    "Placez le QR code devant la caméra."
  );

  const scanLock = useRef(false);

  const handleBarcodeScanned = async ({ data }) => {
    if (scanLock.current || loading) return;

    scanLock.current = true;
    setScanned(true);
    setLoading(true);

    try {
      if (!data.startsWith("EMSI-PRODUIT:")) {
        throw new Error("Ce QR code n'est pas un produit EMSI.");
      }

      const code = data.replace("EMSI-PRODUIT:", "").trim();

      if (!code) {
        throw new Error("Code produit invalide.");
      }

      const produit = await getProduit(code);

      const prixTTC = Number(
        (produit.prixHT * (1 + produit.tva / 100)).toFixed(2)
      );

      dispatch(
        ajouterArticle({
          id: produit.code,
          nom: produit.nom,
          prix: prixTTC,
        })
      );

      await Haptics.impactAsync(
        Haptics.ImpactFeedbackStyle.Light
      );

      setMessage(`${produit.nom} ajouté au panier !`);
    } catch (error) {
      setMessage(error.message || "Erreur lors du scan.");
    } finally {
      setLoading(false);
    }
  };

  const scanAgain = () => {
    scanLock.current = false;
    setScanned(false);
    setMessage("Placez le QR code devant la caméra.");
  };

  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6C4CF1" />
        <Text style={styles.info}>Chargement de la caméra...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Accès à la caméra</Text>

        <Text style={styles.info}>
          L'autorisation de la caméra est nécessaire pour scanner
          les QR codes des produits.
        </Text>

        <Pressable
          style={styles.primaryButton}
          onPress={requestPermission}
        >
          <Text style={styles.buttonText}>
            Autoriser la caméra
          </Text>
        </Pressable>

        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>Retour</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>‹ Retour</Text>
        </Pressable>

        <Text style={styles.headerTitle}>Scanner un produit</Text>

        <View style={{ width: 55 }} />
      </View>

      <View style={styles.cameraContainer}>
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          enableTorch={torchActive}
          barcodeScannerSettings={{
            barcodeTypes: ["qr"],
          }}
          onBarcodeScanned={
            scanned ? undefined : handleBarcodeScanned
          }
        />

        <View style={styles.scanFrame} />

        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#FFFFFF" />
            <Text style={styles.loadingText}>
              Recherche du produit...
            </Text>
          </View>
        )}
      </View>

      <Text style={styles.message}>{message}</Text>

      <View style={styles.actions}>
        <Pressable
          style={styles.secondaryButton}
          onPress={() => setTorchActive((previous) => !previous)}
        >
          <Text style={styles.buttonText}>
            {torchActive ? "Éteindre le flash" : "Activer le flash"}
          </Text>
        </Pressable>

        {scanned && !loading && (
          <Pressable
            style={styles.primaryButton}
            onPress={scanAgain}
          >
            <Text style={styles.buttonText}>
              Scanner un autre produit
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5FA",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
    backgroundColor: "#F5F5FA",
  },
  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#202033",
  },
  backText: {
    color: "#6C4CF1",
    fontSize: 16,
    fontWeight: "600",
    marginTop: 15,
  },
  cameraContainer: {
    flex: 1,
    margin: 18,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  scanFrame: {
    width: 240,
    height: 240,
    borderWidth: 3,
    borderColor: "#FFFFFF",
    borderRadius: 20,
    backgroundColor: "transparent",
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#FFFFFF",
    marginTop: 12,
    fontSize: 16,
  },
  message: {
    textAlign: "center",
    fontSize: 15,
    color: "#333344",
    marginHorizontal: 20,
    marginVertical: 15,
  },
  actions: {
    padding: 18,
    gap: 12,
  },
  primaryButton: {
    backgroundColor: "#6C4CF1",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 15,
  },
  secondaryButton: {
    backgroundColor: "#333344",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 15,
  },
  info: {
    textAlign: "center",
    fontSize: 15,
    color: "#666",
    marginTop: 15,
  },
});
