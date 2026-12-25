
import * as Location from "expo-location";

export async function lirePosition() {

    try {
        // Request GPS permission
        const { status } =
            await Location.requestForegroundPermissionsAsync();

        if (status !== "granted") {
            return null;
        }

        // Get current position
        const position = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
        });

        // Reverse geocoding
        let ville = null;

        try {
            const adresses = await Location.reverseGeocodeAsync({
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
            });

            ville =
                adresses[0]?.city ||
                adresses[0]?.district ||
                adresses[0]?.region ||
                null;

        } catch (error) {
            console.log("Géocodage indisponible:", error);
        }

        return {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            ville,
        };

    } catch (error) {
        console.log("Position indisponible:", error);
        return null;
    }
}
