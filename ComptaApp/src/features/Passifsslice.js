import { createSlice } from '@reduxjs/toolkit';
import api from '../services/api';

const initialState = {
  fournisseurs: 0,
  dettes: 0,
  tvaAPayer: 0,
  items: [],
};

const passifsSlice = createSlice({
  name: 'passifs',
  initialState,
  reducers: {
    setPassifs: (state, action) => {
      const items = action.payload;
      state.items = items;

      // Recalculer soldes
      state.fournisseurs = 0;
      state.dettes = 0;
      state.tvaAPayer = 0;

      items.forEach(item => {
        state[item.type] += parseFloat(item.montant);
      });
    },
    addPassif: (state, action) => {
      const item = action.payload;
      state.items.push(item);
      state[item.type] += parseFloat(item.montant);
    },
    deletePassif: (state, action) => {
      const item = state.items.find(i => i.id === action.payload);
      if (item) {
        state[item.type] -= item.montant;
        state.items = state.items.filter(i => i.id !== action.payload);
      }
    },
    payPassif: (state, action) => {
      const { id, montant } = action.payload;
      const item = state.items.find(i => i.id === id);
      if (item) {
        const payment = Math.min(parseFloat(montant), item.montant);
        item.montant -= payment;
        state[item.type] -= payment;
        if (item.montant <= 0) {
          state.items = state.items.filter(i => i.id !== id);
        }
      }
    },
  },
});

export const { setPassifs, addPassif, deletePassif, payPassif } = passifsSlice.actions;
export default passifsSlice.reducer;

// Thunks
export const fetchPassifs = () => async (dispatch) => {
  try {
    const res = await api.get('/passifs');
    dispatch(setPassifs(res.data));
  } catch (err) {
    console.error('Erreur fetchPassifs:', err);
  }
};

export const createPassif = (data) => async (dispatch) => {
  try {
    const res = await api.post('/passifs', data);
    dispatch(addPassif(res.data));
    return true;
  } catch (err) {
    console.error('Erreur createPassif:', err);
    return false;
  }
};

export const removePassif = (id) => async (dispatch) => {
  try {
    await api.delete(`/passifs/${id}`);
    dispatch(deletePassif(id));
    return true;
  } catch (err) {
    console.error('Erreur removePassif:', err);
    return false;
  }
};