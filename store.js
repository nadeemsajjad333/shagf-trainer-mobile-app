import { configureStore } from "@reduxjs/toolkit";
import loginReducer from "./slices/navSlice";

export const store = configureStore({
    reducer: {
        login: loginReducer,
    }
});
