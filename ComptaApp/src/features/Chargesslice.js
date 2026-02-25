import { createSlice } from '@reduxjs/toolkit';
import api from '../services/api';

const initialState = {
  items: [],
  categories: ['Loyer', 'Salaire', 'Eau', 'Électricité', 'Transport', 'Achats', 'Autre'],
};

const chargesSlice = createSlice({
  name: 'charges',
  initialState,
  reducers: {
    setCharges: (state, action) => {
      state.items = action.payload;
    },
    addCharge: (state, action) => {
      state.items.push(action.payload);
    },
    updateCharge: (state, action) => {
      const { id, ...updates } = action.payload;
      const index = state.items.findIndex(item => item.id === id);
      if (index !== -1) {
        state.items[index] = { ...state.items[index], ...updates };
      }
    },
    deleteCharge: (state, action) => {
      state.items = state.items.filter(item => item.id !== action.payload);
    },
  },
});

export const { setCharges, addCharge, updateCharge, deleteCharge } = chargesSlice.actions;
export default chargesSlice.reducer;

// Thunks
export const fetchCharges = () => async (dispatch) => {
  try {
    const res = await api.get('/charges');
    dispatch(setCharges(res.data));
  } catch (err) {
    console.error('Erreur fetchCharges:', err);
  }
};

export const createCharge = (data) => async (dispatch) => {
  try {
    const res = await api.post('/charges', {
      categorie: data.categorie,
      montant: data.montant,
      description: data.description,
      date: data.date,
      compte_paye: data.comptePaye,
    });
    dispatch(addCharge(res.data));
    return true;
  } catch (err) {
    console.error('Erreur createCharge:', err);
    return false;
  }
};

export const editCharge = (id, data) => async (dispatch) => {
  try {
    const res = await api.put(`/charges/${id}`, {
      categorie: data.categorie,
      montant: data.montant,
      description: data.description,
      date: data.date,
      compte_paye: data.comptePaye,
    });
    dispatch(updateCharge(res.data));
    return true;
  } catch (err) {
    console.error('Erreur editCharge:', err);
    return false;
  }
};

export const removeCharge = (id) => async (dispatch) => {
  try {
    await api.delete(`/charges/${id}`);
    dispatch(deleteCharge(id));
    return true;
  } catch (err) {
    console.error('Erreur removeCharge:', err);
    return false;
  }
};