import { useCallback, useContext, useRef, useState } from "react";
import { Platform, Alert, Linking } from "react-native";
import * as Location from "expo-location";
import { LanguageContext } from "./LanguageContext";

// Module-level shared promise + strictness flag
let currentPromise = null;
let currentStrict = false;

/**
 * Shows a prominent, in-app disclosure BEFORE the OS permission popup.
 * Uses the native Alert — reliable, no mounting order or touch-capture
 * issues. Resolves true if the user taps the confirm button, false if
 * they cancel. This satisfies Google Play's "Prominent Disclosure"
 * requirement:
 * https://support.google.com/googleplay/android-developer/answer/10144311#prominent-disclosure
 */
const showDisclosureDialog = (
  title,
  message,
  confirmText = "Continue",
  cancelText = "Not now",
) =>
  new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        {
          text: cancelText,
          style: "cancel",
          onPress: () => resolve(false),
        },
        {
          text: confirmText,
          onPress: () => resolve(true),
        },
      ],
      { cancelable: false },
    );
  });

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
        if (currentStrict) {
          console.log(
            "[useLocationPermissions] Reusing existing strict promise",
          );
          return await currentPromise;
        } else {
          console.log(
            "[useLocationPermissions] Waiting for light check, then running strict",
          );
          await currentPromise; // light finishes, currentPromise becomes null
        }
      }

      const promise = (async () => {
        try {
          // 1. FOREGROUND PERMISSION
          let fg = await Location.getForegroundPermissionsAsync();
          if (fg.status !== "granted") {
            if (fg.canAskAgain) {
              // 🔔 PROMINENT DISCLOSURE — shown BEFORE the OS popup
              const userAgreed = await showDisclosureDialog(
                translations[language]?.page32?.translations
                  ?.disclosureTitleFg || "We use your location",
                translations[language]?.page32?.translations?.disclosureMsgFg ||
                  "To keep your customers updated, we'll use your location while you're Enroute or Arrived at a session — so they know exactly when to expect you. It's only collected while a session is active.",
                translations[language]?.page32?.translations?.continueBtn ||
                  "Allow Location",
                translations[language]?.page32?.translations?.cancelBtnFg ||
                  "Not Now",
              );

              if (!userAgreed) {
                setCanProceed(false);
                return { success: false, location: null };
              }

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

          // 2. BACKGROUND + GPS (only when strict, e.g. going "Enroute")
          if (isStrict) {
            console.log(
              "[useLocationPermissions] Strict mode: checking background",
            );
            let bg = await Location.getBackgroundPermissionsAsync();
            if (bg.status !== "granted") {
              // 🔔 PROMINENT DISCLOSURE for BACKGROUND location — Google is
              // especially strict about this one. Be explicit that tracking
              // continues even when the app is backgrounded/closed.
              const userAgreedBg = await showDisclosureDialog(
                translations[language]?.page32?.translations
                  ?.disclosureTitleBg ||
                  "Keep tracking while you're on the way",
                translations[language]?.page32?.translations?.disclosureMsgBg ||
                  "So your customer can see live, accurate tracking even if you switch apps or lock your phone, we need location access in the background — only during an active session (Enroute/Arrived).",
                translations[language]?.page32?.translations?.continueBtnBg ||
                  "Allow Background Location",
                translations[language]?.page32?.translations?.cancelBtnBg ||
                  "Not Now",
              );

              if (!userAgreedBg) {
                setCanProceed(false);
                return { success: false, location: null };
              }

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
      if (currentPromise === promise) {
        currentPromise = null;
        currentStrict = false;
      }
      return result;
    },
    [language, translations],
  );

  // NOTE: No mount-time auto-check anymore. runLocationGate now only runs
  // when explicitly called — e.g. from a button press — never on its own
  // just because a component (like UpdateStatusModal) happens to mount.

  return { location, canProceed, errorMsg, runLocationGate };
};
