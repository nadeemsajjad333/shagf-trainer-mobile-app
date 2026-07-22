// utils/location/ensureLocationPermissions.js
import { Platform, Alert, Linking } from "react-native";
import * as Location from "expo-location";

export const ensureLocationPermissions = async (language, translations) => {
  try {
    /* 1. FOREGROUND */
    let fg = await Location.getForegroundPermissionsAsync();

    if (fg.status !== "granted") {
      if (fg.canAskAgain) {
        fg = await Location.requestForegroundPermissionsAsync();
      }
      if (fg.status !== "granted") {
        Alert.alert(
          translations[language]?.page32?.translations?.alert2 ||
            "Location Permission Required",
          translations[language]?.page32?.translations?.alert21 ||
            "Please allow location access to continue.",
          fg.canAskAgain
            ? [
                {
                  text:
                    translations[language]?.page32?.translations?.ok || "OK",
                },
              ]
            : [
                {
                  text:
                    translations[language]?.page32?.translations?.alert22 ||
                    "Open Settings",
                  onPress: () => Linking.openSettings(),
                },
                {
                  text:
                    translations[language]?.page32?.translations?.alert23 ||
                    "Cancel",
                  style: "cancel",
                },
              ],
        );
        return false;
      }
    }

    /* 2. BACKGROUND */
    let bg = await Location.getBackgroundPermissionsAsync();

    if (bg.status !== "granted") {
      if (Platform.OS === "android") {
        bg = await Location.requestBackgroundPermissionsAsync();
        if (bg.status !== "granted") {
          Alert.alert(
            translations[language]?.page32?.translations?.alert3 ||
              "Background Location Required",
            translations[language]?.page32?.translations?.alert31 ||
              "Please allow background location to track your session.",
            [
              {
                text:
                  translations[language]?.page32?.translations?.alert22 ||
                  "Open Settings",
                onPress: () => Linking.openSettings(),
              },
            ],
          );
          return false;
        }
      } else {
        Alert.alert(
          translations[language]?.page32?.translations?.alert4 ||
            "Allow Location “Always”",
          translations[language]?.page32?.translations?.alert41 ||
            "Please set location access to “Always” for this app.",
          [
            {
              text:
                translations[language]?.page32?.translations?.alert22 ||
                "Open Settings",
              onPress: () => Linking.openSettings(),
            },
            {
              text:
                translations[language]?.page32?.translations?.alert23 ||
                "Cancel",
              style: "cancel",
            },
          ],
        );
        return false;
      }
    }

    /* 3. GPS */
    const gpsEnabled = await Location.hasServicesEnabledAsync();
    if (!gpsEnabled) {
      if (Platform.OS === "android") {
        Alert.alert(
          translations[language]?.page32?.translations?.alert5 ||
            "Location Services Off",
          translations[language]?.page32?.translations?.alert51 ||
            "Please enable location services (GPS).",
          [
            {
              text:
                translations[language]?.page32?.translations?.alert22 ||
                "Open Settings",
              onPress: () =>
                Linking.sendIntent?.(
                  "android.settings.LOCATION_SOURCE_SETTINGS",
                ),
            },
            {
              text:
                translations[language]?.page32?.translations?.alert23 ||
                "Cancel",
              style: "cancel",
            },
          ],
        );
      } else {
        Alert.alert(
          translations[language]?.page32?.translations?.alert5 ||
            "Location Services Off",
          `${translations[language]?.page32?.translations?.alert52 || ""}:\n${translations[language]?.page32?.translations?.alert53 || "Enable Location Services from:\nSettings → Privacy & Security → Location Services"}`,
          [
            {
              text:
                translations[language]?.page32?.translations?.alert24 || "OK",
            },
          ],
        );
      }
      return false;
    }

    return true;
  } catch (err) {
    console.error("[ensureLocationPermissions] Error:", err);
    return false;
  }
};
