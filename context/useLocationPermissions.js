// import { useCallback, useContext, useEffect, useRef, useState } from "react";
// import { AppState, Platform, Alert, Linking } from "react-native";
// import * as Location from "expo-location";
// import { LanguageContext } from "./LanguageContext";

// export const useLocationPermissions = () => {
//   const [location, setLocation] = useState(null);
//   const [canProceed, setCanProceed] = useState(false);
//   const [errorMsg, setErrorMsg] = useState(null);
//   const isMounted = useRef(true);
//   const isRunning = useRef(false);
//   const { language, translations } = useContext(LanguageContext);
//   const runLocationGate = useCallback(async (isStrict = false) => {
//     console.log(
//       `[useLocationPermissions] Running location gate (strict: ${isStrict})`,
//     );
//     // Prevent concurrent runs (avoids multiple location requests stacking)
//     if (isRunning.current) return;
//     isRunning.current = true;

//     try {
//       /* --------------------------------
//        * 1. FOREGROUND PERMISSION
//        * -------------------------------- */
//       let fg = await Location.getForegroundPermissionsAsync();
//       console.log("[useLocationPermissions] Foreground permission status:", fg);
//       if (fg.status !== "granted") {
//         if (fg.canAskAgain) {
//           fg = await Location.requestForegroundPermissionsAsync();
//         }

//         if (fg.status !== "granted") {
//           Alert.alert(
//             translations[language]?.page32?.translations?.alert2 ||
//               "Location Permission Required",
//             translations[language]?.page32?.translations?.alert21 ||
//               "Please allow location access to continue.",
//             fg.canAskAgain
//               ? [
//                   {
//                     text:
//                       translations[language]?.page32?.translations?.ok || "OK",
//                   },
//                 ]
//               : [
//                   {
//                     text:
//                       translations[language]?.page32?.translations?.alert22 ||
//                       "Open Settings",
//                     onPress: () => Linking.openSettings(),
//                   },
//                   {
//                     text:
//                       translations[language]?.page32?.translations?.alert23 ||
//                       "Cancel",
//                     style: "cancel",
//                   },
//                 ],
//           );

//           if (isMounted.current) setCanProceed(false);
//           return;
//         }
//       }

//       /* --------------------------------
//        * 2. BACKGROUND PERMISSION
//        * -------------------------------- */
//       if (isStrict) {
//         let bg = await Location.getBackgroundPermissionsAsync();

//         if (bg.status !== "granted") {
//           if (Platform.OS === "android") {
//             bg = await Location.requestBackgroundPermissionsAsync();

//             if (bg.status !== "granted") {
//               Alert.alert(
//                 translations[language]?.page32?.translations?.alert3 ||
//                   "Background Location Required",
//                 translations[language]?.page32?.translations?.alert31 ||
//                   "Please allow background location to track your session.",
//                 [
//                   {
//                     text:
//                       translations[language]?.page32?.translations?.alert23 ||
//                       "Cancel",
//                     style: "cancel",
//                   },
//                   {
//                     text:
//                       translations[language]?.page32?.translations?.alert22 ||
//                       "Open Settings",
//                     onPress: () => Linking.openSettings(),
//                   },
//                 ],
//               );
//               if (isMounted.current) setCanProceed(false);
//               return;
//             }
//           } else {
//             // iOS → must go to app settings
//             Alert.alert(
//               translations[language]?.page32?.translations?.alert4 ||
//                 "Allow Location “Always”",
//               translations[language]?.page32?.translations?.alert41 ||
//                 "Please set location access to “Always” for this app.",
//               [
//                 {
//                   text:
//                     translations[language]?.page32?.translations?.alert22 ||
//                     "Open Settings",
//                   onPress: () => Linking.openSettings(),
//                 },
//                 {
//                   text:
//                     translations[language]?.page32?.translations?.alert23 ||
//                     "Cancel",
//                   style: "cancel",
//                 },
//               ],
//             );
//             if (isMounted.current) setCanProceed(false);
//             return;
//           }
//         }
//       }

//       /* --------------------------------
//        * 3. LOCATION SERVICES (GPS)
//        * -------------------------------- */
//       const gpsEnabled = await Location.hasServicesEnabledAsync();
//       console.log("[useLocationPermissions] GPS enabled:", gpsEnabled);

// if (!gpsEnabled) {
//   if (Platform.OS === "android") {
//     Alert.alert(
//       translations[language]?.page32?.translations?.alert5 ||
//         "Location Services Off",
//       translations[language]?.page32?.translations?.alert51 ||
//         "Please enable location services (GPS).",
//       [
//         {
//           text:
//             translations[language]?.page32?.translations?.alert22 ||
//             "Open Settings",
//           onPress: () =>
//             Linking.sendIntent?.(
//               "android.settings.LOCATION_SOURCE_SETTINGS",
//             ),
//         },
//         {
//           text:
//             translations[language]?.page32?.translations?.alert23 ||
//             "Cancel",
//           style: "cancel",
//         },
//       ],
//     );
//   } else {
//     // iOS limitation
//     Alert.alert(
//       translations[language]?.page32?.translations?.alert5 ||
//         "Location Services Off",
//       `${translations[language]?.page32?.translations?.alert52 || ""}:\n${translations[language]?.page32?.translations?.alert53 || "Enable Location Services from:\nSettings → Privacy & Security → Location Services"}`,
//       [
//         {
//           text:
//             translations[language]?.page32?.translations?.alert24 || "OK",
//         },
//       ],
//     );
//   }

//   if (isMounted.current) setCanProceed(false);
//   return;
// }

//       /* --------------------------------
//        * 4. GET CURRENT LOCATION
//        * -------------------------------- */
//       console.log("[useLocationPermissions] Fetching location...");
//       const loc = await Location.getCurrentPositionAsync({
//         accuracy: Location.Accuracy.Highest,
//       });

//       console.log("[useLocationPermissions] Location:", loc);
//       if (isMounted.current) {
//         setLocation(loc);
//         setCanProceed(true);
//         setErrorMsg(null);
//       }
//     } catch (err) {
//       console.error("[useLocationPermissions] Error:", err);
//       if (isMounted.current) {
//         setErrorMsg("Location check failed");
//         setCanProceed(false);
//       }
//     } finally {
//       isRunning.current = false;
//     }
//   });

//   useEffect(() => {
//     isMounted.current = true;
//     runLocationGate(false);

//     const subscription = AppState.addEventListener("change", (nextState) => {
//       if (nextState === "active") {
//         console.log(
//           "App returned to foreground → rechecking permissions (light)",
//         );
//         runLocationGate(false);
//       }
//     });

//     return () => {
//       isMounted.current = false;
//       subscription.remove();
//     };
//   }, [runLocationGate]);

//   return { location, canProceed, errorMsg, runLocationGate };
// };

// import { useCallback, useContext, useEffect, useRef, useState } from "react";
// import { AppState, Platform, Alert, Linking } from "react-native";
// import * as Location from "expo-location";
// import { LanguageContext } from "./LanguageContext";

// export const useLocationPermissions = () => {
//   const [location, setLocation] = useState(null);
//   const [canProceed, setCanProceed] = useState(false);
//   const [errorMsg, setErrorMsg] = useState(null);

//   const isMounted = useRef(true);
//   const isRunning = useRef(false);

//   const { language, translations } = useContext(LanguageContext);

//   const runLocationGate = useCallback(
//     async (isStrict = false) => {
//       console.log(
//         `[useLocationPermissions] Running gate (strict: ${isStrict})`,
//       );

//       if (isRunning.current) {
//         console.log("[useLocationPermissions] Already running, skipping");
//         return { success: false, location: null };
//       }

//       isRunning.current = true;

//       try {
//         // 1. Foreground
//         let fg = await Location.getForegroundPermissionsAsync();
//         if (fg.status !== "granted") {
//           if (fg.canAskAgain)
//             fg = await Location.requestForegroundPermissionsAsync();
//           if (fg.status !== "granted") {
//             Alert.alert(
//               translations[language]?.page32?.translations?.alert2 ||
//                 "Location Permission Required",
//               translations[language]?.page32?.translations?.alert21 ||
//                 "Please allow location access to continue.",
//               fg.canAskAgain
//                 ? [{ text: "OK" }]
//                 : [
//                     {
//                       text: "Open Settings",
//                       onPress: () => Linking.openSettings(),
//                     },
//                     { text: "Cancel", style: "cancel" },
//                   ],
//             );
//             setCanProceed(false);
//             return { success: false, location: null };
//           }
//         }

//         // 2. Background + GPS → ONLY in strict mode (enroute)
//         if (isStrict) {
//           console.log(
//             "[useLocationPermissions] → Strict mode: checking background",
//           );

//           let bg = await Location.getBackgroundPermissionsAsync();
//           if (bg.status !== "granted") {
//             if (Platform.OS === "android") {
//               bg = await Location.requestBackgroundPermissionsAsync();
//             }

//             if (bg.status !== "granted") {
//               Alert.alert(
//                 translations[language]?.page32?.translations?.alert3 ||
//                   "Background Location Required",
//                 translations[language]?.page32?.translations?.alert31 ||
//                   "Please allow background location to track your session.",
//                 [
//                   { text: "Cancel", style: "cancel" },
//                   {
//                     text: "Open Settings",
//                     onPress: () => Linking.openSettings(),
//                   },
//                 ],
//               );
//               setCanProceed(false);
//               return { success: false, location: null };
//             }
//           }

//           const gpsEnabled = await Location.hasServicesEnabledAsync();
//           if (!gpsEnabled) {
//             if (Platform.OS === "android") {
//               Alert.alert(
//                 translations[language]?.page32?.translations?.alert5 ||
//                   "Location Services Off",
//                 translations[language]?.page32?.translations?.alert51 ||
//                   "Please enable location services (GPS).",
//                 [
//                   {
//                     text:
//                       translations[language]?.page32?.translations?.alert22 ||
//                       "Open Settings",
//                     onPress: () =>
//                       Linking.sendIntent?.(
//                         "android.settings.LOCATION_SOURCE_SETTINGS",
//                       ),
//                   },
//                   {
//                     text:
//                       translations[language]?.page32?.translations?.alert23 ||
//                       "Cancel",
//                     style: "cancel",
//                   },
//                 ],
//               );
//             } else {
//               // iOS limitation
//               Alert.alert(
//                 translations[language]?.page32?.translations?.alert5 ||
//                   "Location Services Off",
//                 `${translations[language]?.page32?.translations?.alert52 || ""}:\n${translations[language]?.page32?.translations?.alert53 || "Enable Location Services from:\nSettings → Privacy & Security → Location Services"}`,
//                 [
//                   {
//                     text:
//                       translations[language]?.page32?.translations?.alert24 ||
//                       "OK",
//                   },
//                 ],
//               );
//             }

//             if (isMounted.current) setCanProceed(false);
//             return;
//           }
//         }

//         // 3. Get location
//         const loc = await Location.getCurrentPositionAsync({
//           accuracy: Location.Accuracy.Highest,
//         });

//         if (isMounted.current) {
//           setLocation(loc);
//           setCanProceed(true);
//           setErrorMsg(null);
//         }

//         return { success: true, location: loc };
//       } catch (err) {
//         console.error("[useLocationPermissions] Error:", err);
//         if (isMounted.current) {
//           setErrorMsg("Location check failed");
//           setCanProceed(false);
//         }
//         return { success: false, location: null };
//       } finally {
//         isRunning.current = false;
//       }
//     },
//     [language, translations],
//   );

//   // Initial light check only
//   useEffect(() => {
//     isMounted.current = true;
//     runLocationGate(false);

//     });

//     return () => {
//       isMounted.current = false;
//       subscription.remove();
//     };
//   }, [runLocationGate]);

//   return { location, canProceed, errorMsg, runLocationGate };
// };

import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Platform, Alert, Linking } from "react-native";
import * as Location from "expo-location";
import { LanguageContext } from "./LanguageContext";

// Module-level shared promise + strictness flag
let currentPromise = null;
let currentStrict = false;

export const useLocationPermissions = () => {
  const [location, setLocation] = useState(null);
  const [canProceed, setCanProceed] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const isMounted = useRef(true);
  const { language, translations } = useContext(LanguageContext);

  const runLocationGate = useCallback(
    async (isStrict = false) => {
      // If there's already an ongoing check
      if (currentPromise) {
        // If the current one is already strict, just reuse it
        if (currentStrict) {
          console.log(
            "[useLocationPermissions] Reusing existing strict promise",
          );
          return await currentPromise;
        } else {
          // Current is light, but we need strict → wait for light to finish
          console.log(
            "[useLocationPermissions] Waiting for light check, then running strict",
          );
          await currentPromise; // light finishes, currentPromise becomes null
          // Proceed to start a new strict check below
        }
      }

      // Create a new promise for this check
      const promise = (async () => {
        try {
          // 1. Foreground permission (always required)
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
                  ? [{ text: "OK" }]
                  : [
                      {
                        text: "Open Settings",
                        onPress: () => Linking.openSettings(),
                      },
                      { text: "Cancel", style: "cancel" },
                    ],
              );
              setCanProceed(false);
              return { success: false, location: null };
            }
          }

          // 2. Background + GPS (only when strict)
          if (isStrict) {
            console.log(
              "[useLocationPermissions] Strict mode: checking background",
            );
            let bg = await Location.getBackgroundPermissionsAsync();
            if (bg.status !== "granted") {
              if (Platform.OS === "android") {
                bg = await Location.requestBackgroundPermissionsAsync();
              }
              if (bg.status !== "granted") {
                Alert.alert(
                  translations[language]?.page32?.translations?.alert3 ||
                    "Background Location Required",
                  translations[language]?.page32?.translations?.alert31 ||
                    "Please allow background location to track your session.",
                  [
                    { text: "Cancel", style: "cancel" },
                    {
                      text: "Open Settings",
                      onPress: () => Linking.openSettings(),
                    },
                  ],
                );
                setCanProceed(false);
                return { success: false, location: null };
              }
            }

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
                );
              }
              setCanProceed(false);
              return { success: false, location: null };
            }
          }

          // 3. Get current location
          const loc = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Highest,
          });

          if (isMounted.current) {
            setLocation(loc);
            setCanProceed(true);
            setErrorMsg(null);
          }
          return { success: true, location: loc };
        } catch (err) {
          console.error("[useLocationPermissions] Error:", err);
          Alert.alert(
            translations[language]?.page32?.translations
              ?.alertLocationServicesRequired || "Location Services Required",
            translations[language]?.page32?.translations
              ?.alertLocationServicesRequiredMessage ||
              "Please enable location services in your device settings.",
            [{ text: "Cancel", style: "cancel" }],
          );
          if (isMounted.current) setCanProceed(false);
          return { success: false, location: null };
        }
      })();

      currentPromise = promise;
      currentStrict = isStrict;
      const result = await promise;
      // Clear the shared promise only if it's still the same one
      if (currentPromise === promise) {
        currentPromise = null;
        currentStrict = false;
      }
      return result;
    },
    [language, translations],
  );

  // Light check on mount
  useEffect(() => {
    isMounted.current = true;
    runLocationGate(false);

    return () => {
      isMounted.current = false;
    };
  }, [runLocationGate]);

  return { location, canProceed, errorMsg, runLocationGate };
};
