import JWT from "expo-jwt";
import { SUPABASE_JWT_SECRET } from "../env.json";

export const generateTrainerToken = async (sessionId) => {
  const nowInSeconds = Math.floor(Date.now() / 1000);
  const expInSeconds = nowInSeconds + 3600 * 24;

  const payload = {
    sub: sessionId,
    role: "authenticated",
    aud: "authenticated",
    user_role: "trainer",
    session_id: sessionId,
    iat: nowInSeconds,
    exp: expInSeconds,
  };

  const token = JWT.encode(payload, SUPABASE_JWT_SECRET);
  console.log(
    "[Trainer] JWT generated, expires at:",
    new Date(expInSeconds * 1000).toISOString(),
  );
  return token;
};
