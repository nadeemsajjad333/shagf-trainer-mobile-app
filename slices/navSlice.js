import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  countryCodeId: null,
  mobileno: null,
  password: null,
  isModalVisible: false,
  apiCall: "",
  modalTextOnAppStartup: false,
};

export const navSlice = createSlice({
  name: "login",
  initialState,
  reducers: {
    setCountryCodeId: (state, action) => {
      state.countryCodeId = action.payload;
    },
    setMobileno: (state, action) => {
      state.mobileno = action.payload;
    },
    setPassword: (state, action) => {
      state.password = action.payload;
    },
    setIsModalVisible: (state, action) => {
      state.isModalVisible = action.payload; // Action to set the modal visibility
    },
    setmodalTextOnAppStartup: (state, action) => {
      state.modalTextOnAppStartup = action.payload; // Action to update text of Add notes modal on AppStartUp
    },
    setApiCall: (state, action) => {
      state.apiCall = action.payload; // Action to call api for getting updated details
    },
    setIsModalVisible: (state, action) => {
      state.isModalVisible = action.payload;
    },

    toggleModalVisibility: (state) => {
      state.isModalVisible = !state.isModalVisible;
    },
  },
});

export const {
  setCountryCodeId,
  setMobileno,
  setPassword,
  setIsModalVisible,
  setApiCall,
  toggleModalVisibility,
  setmodalTextOnAppStartup,
} = navSlice.actions;

// Selectors
export const selectCountryCodeId = (state) => state.login.countryCodeId;
export const selectMobileno = (state) => state.login.mobileno;
export const selectPassword = (state) => state.login.password;
export const selectIsModalVisible = (state) => state.login.isModalVisible; // Selector for isModalVisible

export default navSlice.reducer;
