import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";

// laisse l'animation de démarrage se terminer avant d'ouvrir la modale
const DELAI_OUVERTURE = 1000;

// retenu sur le téléphone une fois la modale fermée, rien n'est envoyé
const CLE_DEJA_VUE = "info-modal-vue";

const ENGAGEMENTS = [
  "Aucun cookie",
  "Aucune collecte d'information personnelle",
  "Aucune publicité",
  "Aucune incitation à installer une autre appli",
];

export function InfoModal() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const minuteur = setTimeout(async () => {
      // si la lecture échoue, on affiche la modale par précaution
      const dejaVue = await AsyncStorage.getItem(CLE_DEJA_VUE).catch(
        () => null,
      );
      if (dejaVue === null) setVisible(true);
    }, DELAI_OUVERTURE);
    return () => clearTimeout(minuteur);
  }, []);

  const fermer = () => {
    setVisible(false);
    // si l'écriture échoue, la modale réapparaîtra au prochain lancement
    AsyncStorage.setItem(CLE_DEJA_VUE, "oui").catch(() => {});
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      // bouton ou geste retour d'Android
      onRequestClose={fermer}
    >
      <View className="flex-1 items-center justify-center bg-black/70 px-6 py-12">
        <View className="max-h-full w-full max-w-sm rounded-3xl border border-slate-700 bg-slate-900 p-6">
          <ScrollView className="shrink grow-0">
            <Text
              accessibilityRole="header"
              className="mb-5 text-2xl font-bold text-white"
            >
              Ta vie privée est respectée
            </Text>

            {ENGAGEMENTS.map((engagement) => (
              <View key={engagement} className="mb-3 flex-row">
                <Text
                  accessible={false}
                  importantForAccessibility="no"
                  className="mr-3 text-base font-bold text-amber-400"
                >
                  ✓
                </Text>
                <Text className="flex-1 text-base text-slate-200">
                  {engagement}
                </Text>
              </View>
            ))}
          </ScrollView>

          <Pressable
            onPress={fermer}
            accessibilityRole="button"
            className="mt-4 items-center rounded-full bg-amber-400 px-6 py-4 active:opacity-70"
          >
            <Text className="text-base font-bold text-slate-900">
              J'ai compris
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
