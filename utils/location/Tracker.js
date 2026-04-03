import { useContext, useEffect, useRef } from "react";
import { AppState, Platform, Alert, Linking } from "react-native";
import { useSelector } from "react-redux";
import * as Location from "expo-location";
import { startTracking, stopTracking } from "./TrackingService";
import { LanguageContext } from "../../context/LanguageContext";

const Tracker = () => {
  const session = useSelector((s) => s.sessions.currentSession);
  const watchRef = useRef(null);
  const { language, translations } = useContext(LanguageContext);
  const ensurePermissions = async () => {
    try {
      /* --------------------------------
       * 1. FOREGROUND PERMISSION
       * -------------------------------- */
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
                  // {
                  //   text:
                  //     translations[language]?.page32?.translations?.alert23 ||
                  //     "Cancel",
                  //   style: "cancel",
                  // },
                ],
          );
          return false;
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
              // {
              //   text:
              //     translations[language]?.page32?.translations?.alert23 ||
              //     "Cancel",
              //   style: "cancel",
              // },
            ],
          );
          return false;
        }
      }

      /* --------------------------------
       * 3. LOCATION SERVICES (GPS)
       * -------------------------------- */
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
              // {
              //   text:
              //     translations[language]?.page32?.translations?.alert23 ||
              //     "Cancel",
              //   style: "cancel",
              // },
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

      return true; // ✅ ALL GOOD
    } catch (err) {
      console.error("[ensureLocationPermissions] Error:", err);
      return false;
    }
  };

  // Tracker.js
  useEffect(() => {
    console.log(
      "[Tracker] ▶ Effect triggered, session:",
      session?.id,
      session?.status,
    );
    if (!session || session.status !== "enroute") {
      stopTracking();
      if (watchRef.current) {
        watchRef.current.remove();
        watchRef.current = null;
      }
      return;
    }

    (async () => {
      const ok = await ensurePermissions();
      if (!ok) return;

      console.log("[Tracker] ▶ Starting background tracking");
      startTracking(); // only starts background updates

      // Foreground GPS watcher — only for logging or UI
      // if (!watchRef.current) {
      //     console.log('[Tracker] 👁️ Starting foreground GPS watcher');
      //     watchRef.current = await Location.watchPositionAsync(
      //         {
      //             accuracy: Location.Accuracy.Highest,
      //             timeInterval: 2000,
      //             distanceInterval: 1,
      //         },
      //         loc => {
      //             if (!loc) return;
      //             console.log(`[Tracker] 📍 Live GPS: ${loc.coords.latitude}, ${loc.coords.longitude}`,
      //                 'speed:', loc.coords.speed);
      //         }
      //     );
      // }
    })();

    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        console.log("[Tracker] App foreground → ensure tracking");
        startTracking(); // ensures background task is active
      } else if (state === "background") {
        console.log("[Tracker] App background");
      }
    });

    return () => {
      sub.remove();
      // stopTracking();
      if (watchRef.current) {
        watchRef.current.remove();
        watchRef.current = null;
      }
    };
  }, [session?.id, session?.status]);

  return null;
};

export default Tracker;
