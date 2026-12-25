
import { useCallback } from "react";
import { useFocusEffect } from "expo-router";
import { Accelerometer } from "expo-sensors";

// Détecte une secousse uniquement lorsque l'écran est affiché.
export function useSecousse(quandSecoue) {

    useFocusEffect(
        useCallback(() => {

            Accelerometer.setUpdateInterval(200);

            let derniereSecousse = 0;

            const abonnement = Accelerometer.addListener(({ x, y, z }) => {

                // Force totale sur les trois axes
                const force = Math.sqrt(
                    x * x + y * y + z * z
                );

                const maintenant = Date.now();

                // Une secousse dépasse le seuil de 2.2 g
                if (
                    force > 2.2 &&
                    maintenant - derniereSecousse > 1500
                ) {
                    derniereSecousse = maintenant;
                    quandSecoue();
                }
            });

            // Désabonnement quand on quitte l'écran
            return () => abonnement.remove();

        }, [quandSecoue])
    );
}
