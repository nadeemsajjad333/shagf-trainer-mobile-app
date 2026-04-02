import { useContext, useEffect, useRef, useState } from "react";
import { AppState, Platform, Alert, Linking } from "react-native";
import * as Location from "expo-location";
import { LanguageContext } from "./LanguageContext";

export const useLocationPermissions = () => {
  const [location, setLocation] = useState(null);
  const [canProceed, setCanProceed] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const isMounted = useRef(true);
  const isRunning = useRef(false);
  const { language, translations } = useContext(LanguageContext);
  const runLocationGate = async () => {
    // Prevent concurrent runs (avoids multiple location requests stacking)
    if (isRunning.current) return;
    isRunning.current = true;

    try {
      /* --------------------------------
       * 1. FOREGROUND PERMISSION
       * -------------------------------- */
      let fg = await Location.getForegroundPermissionsAsync();
      console.log("[useLocationPermissions] Foreground permission status:", fg);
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
                  // {
                  //   text:
                  //     translations[language]?.page32?.translations?.alert23 ||
                  //     "Cancel",
                  //   style: "cancel",
                  // },
                ],
          );

          if (isMounted.current) setCanProceed(false);
          return;
        }
      }

      /* --------------------------------
       * 2. BACKGROUND PERMISSION
       * -------------------------------- */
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
            if (isMounted.current) setCanProceed(false);
            return;
          }
        } else {
          // iOS → must go to app settings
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
              // {
              //   text:
              //     translations[language]?.page32?.translations?.alert23 ||
              //     "Cancel",
              //   style: "cancel",
              // },
            ],
          );
          if (isMounted.current) setCanProceed(false);
          return;
        }
      }

      /* --------------------------------
       * 3. LOCATION SERVICES (GPS)
       * -------------------------------- */
      const gpsEnabled = await Location.hasServicesEnabledAsync();
      console.log("[useLocationPermissions] GPS enabled:", gpsEnabled);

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
              // {
              //   text:
              //     translations[language]?.page32?.translations?.alert23 ||
              //     "Cancel",
              //   style: "cancel",
              // },
            ],
          );
        } else {
          // iOS limitation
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

        if (isMounted.current) setCanProceed(false);
        return;
      }

      /* --------------------------------
       * 4. GET CURRENT LOCATION
       * -------------------------------- */
      console.log("[useLocationPermissions] Fetching location...");
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });

      console.log("[useLocationPermissions] Location:", loc);
      if (isMounted.current) {
        setLocation(loc);
        setCanProceed(true);
        setErrorMsg(null);
      }
    } catch (err) {
      console.error("[useLocationPermissions] Error:", err);
      if (isMounted.current) {
        setErrorMsg("Location check failed");
        setCanProceed(false);
      }
    } finally {
      isRunning.current = false;
    }
  };

  useEffect(() => {
    isMounted.current = true;
    runLocationGate();

    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        console.log("App returned to foreground → rechecking permissions");
        runLocationGate();
      }
    });

    return () => {
      isMounted.current = false;
      subscription.remove();
    };
  }, []);

  return { location, canProceed, errorMsg };
};
