import { useContext, useEffect, useRef } from "react";
import { AppState } from "react-native";
import { useSelector } from "react-redux";
import { startTracking, stopTracking } from "./TrackingService";
import { ensureLocationPermissions } from "./ensureLocationPermissions";
import { LanguageContext } from "../../context/LanguageContext";

const Tracker = () => {
  const session = useSelector((s) => s.sessions.currentSession);
  const { language, translations } = useContext(LanguageContext);

  const sessionRef = useRef(session);
  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  const isStartingRef = useRef(false);

  useEffect(() => {
    if (!session || session.status !== "enroute") {
      stopTracking().catch(console.error);
      isStartingRef.current = false;
      return;
    }

    if (isStartingRef.current) return;
    isStartingRef.current = true;

    (async () => {
      try {
        const ok = await ensureLocationPermissions(language, translations);
        if (!ok) return;
        await startTracking();
      } catch (err) {
        console.error("[Tracker] Failed to start tracking:", err);
      } finally {
        isStartingRef.current = false;
      }
    })();
  }, [session?.id, session?.status]);

  useEffect(() => {
    const sub = AppState.addEventListener("change", async (state) => {
      const current = sessionRef.current;
      if (!current || current.status !== "enroute") return;

      if (state === "active") {
        const ok = await ensureLocationPermissions(language, translations);
        if (ok) {
          startTracking().catch(console.error);
        } else {
          stopTracking().catch(console.error);
        }
      } else if (state === "background") {
        startTracking().catch(console.error);
      }
    });

    return () => sub.remove();
  }, [language, translations]);

  return null;
};

export default Tracker;
