import { configureStore } from "@reduxjs/toolkit";
import loginReducer from "./slices/navSlice";
import sessionReducer from "./slices/sessionsSlice";

export const store = configureStore({
    reducer: {
        login: loginReducer,
        sessions: sessionReducer,
    }
});
