import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    countryCodeId: null,
    mobileno: null,
    password: null,
}

export const navSlice = createSlice({
    name: 'login',
    initialState,
    reducer: {
        setCountryCodeId: (state, action) => {
            state.countryCodeId = action.payload;
        },
        setMobileno: (state, action) => {
            state.mobileno = action.payload;
        },
        setPassword: (state, action) => {
            state.password = action.payload;
        },
    },
});

export const { setCountryCodeId, setMobileno, setPassword } = navSlice.actions;

export const selectCountryCodeId = (state) => state.login.countryCodeId;
export const selectMobileno = (state) => state.login.mobileno;
export const selectPassword = (state) => state.login.password;

export default navSlice.reducer;
