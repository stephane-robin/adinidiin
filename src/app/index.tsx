import { requireOptionalNativeModule } from "expo";
import type { ExpoFlashlightModule } from "expo-flashlight";
import { useEffect, useState } from "react";
import { Pressable, StatusBar, Text, View } from "react-native";

// vaut null dans expo Go qui ne contient pas le module natif flashlight.
// La page s'affiche alors en mode aperçu sans s'allumer.
const lampe =
  requireOptionalNativeModule<typeof ExpoFlashlightModule>("ExpoFlashlight");

export default function HomeScreen() {
  const [disponible] = useState(() => lampe?.isAvailable() ?? true);
  const [allumee, setAllumee] = useState(() => lampe?.isEnabled() ?? false);
  const [erreur, setErreur] = useState<string | null>(null);

  // garde l'ecran synchronise si la fonctionnalite lampe est changée ailleurs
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
      // android refuse l'acces a la lampe si une autre app utilise l'appareil photo
      setErreur(
        "Lampe indisponible. Ferme l'appareil photo avant de réessayer.",
      );
    }
  };

  const message = !disponible
    ? "Cet appareil n'a pas de lampe torche."
    : (erreur ?? (allumee ? "Appuie pour éteindre" : "Appuie pour allumer"));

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
        {/* icone marche arret */}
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

      <Text className={`mt-28 mb-4 text-center text-sm text-slate-400`}>
        mon-cairn S. Robin
      </Text>
    </View>
  );
}
