import { requireOptionalNativeModule } from "expo";
import type { ExpoFlashlightModule } from "expo-flashlight";
import { useEffect, useState } from "react";
import { Pressable, StatusBar, Text, View } from "react-native";

// Vaut null dans Expo Go, qui ne contient pas ce module natif.
// La page s'affiche alors en mode aperçu, sans allumer la vraie lampe.
const lampe =
  requireOptionalNativeModule<typeof ExpoFlashlightModule>("ExpoFlashlight");

export default function HomeScreen() {
  const [disponible] = useState(() => lampe?.isAvailable() ?? true);
  const [allumee, setAllumee] = useState(() => lampe?.isEnabled() ?? false);
  const [erreur, setErreur] = useState<string | null>(null);

  // Garde l'écran synchronisé si la lampe est changée ailleurs
  // (par exemple depuis les réglages rapides d'Android).
  useEffect(() => {
    const abonnement = lampe?.addListener(
      "onTorchStateChanged",
      ({ enabled }) => setAllumee(enabled),
    );
    return () => abonnement?.remove();
  }, []);

  const basculer = () => {
    const suivant = !allumee;
    try {
      lampe?.setEnabled(suivant);
      setAllumee(suivant);
      setErreur(null);
    } catch {
      // Android refuse l'accès si une autre application utilise l'appareil photo.
      setErreur("Lampe indisponible. Fermez l'appareil photo, puis réessayez.");
    }
  };

  const message = !disponible
    ? "Cet appareil n'a pas de lampe torche."
    : (erreur ?? (allumee ? "Appuyez pour éteindre" : "Appuyez pour allumer"));

  return (
    <View className={`flex-1 items-center justify-center px-8 bg-slate-950`}>
      <StatusBar barStyle={allumee ? "dark-content" : "light-content"} />

      <Text className={`mb-16 text-4xl font-bold text-white`}>
        {allumee ? "Lampe allumée" : "Lampe éteinte"}
      </Text>

      <Pressable
        onPress={basculer}
        disabled={!disponible}
        accessibilityRole="switch"
        accessibilityLabel="Lampe torche"
        accessibilityState={{ checked: allumee, disabled: !disponible }}
        className={`h-56 w-56 items-center justify-center rounded-full border-4 active:opacity-70 ${
          allumee
            ? "border-amber-200 bg-amber-400"
            : "border-slate-700 bg-slate-800"
        } ${disponible ? "" : "opacity-40"}`}
      >
        {/* Icône marche/arrêt */}
        <View className="h-20 w-20 items-center">
          <View
            className={`h-20 w-20 rounded-full border-8 ${allumee ? "border-slate-900" : "border-slate-300"}`}
          />
          <View
            className={`absolute -top-3 h-12 w-6 items-center ${allumee ? "bg-amber-400" : "bg-slate-800"}`}
          >
            <View
              className={`h-11 w-2 rounded-full ${allumee ? "bg-slate-900" : "bg-slate-300"}`}
            />
          </View>
        </View>
      </Pressable>

      <Text
        accessibilityLiveRegion="polite"
        className={`mt-16 text-center text-base text-slate-300`}
      >
        {message}
      </Text>

      {lampe === null && (
        <Text className={`mt-4 text-center text-sm text-slate-400`}>
          Pas de lampe disponible.
        </Text>
      )}
    </View>
  );
}
