import { createSlice } from '@reduxjs/toolkit';
import api from '../services/api';

const initialState = {
  items: [],
  categories: ['Vente', 'Services', 'Autre'],
};

const produitsSlice = createSlice({
  name: 'produits',
  initialState,
  reducers: {
    setProduits: (state, action) => {
      state.items = action.payload;
    },
    addProduit: (state, action) => {
      state.items.push(action.payload);
    },
    updateProduit: (state, action) => {
      const { id, ...updates } = action.payload;
      const index = state.items.findIndex(item => item.id === id);
      if (index !== -1) {
        state.items[index] = { ...state.items[index], ...updates };
      }
    },
    deleteProduit: (state, action) => {
      state.items = state.items.filter(item => item.id !== action.payload);
    },
  },
});

export const { setProduits, addProduit, updateProduit, deleteProduit } = produitsSlice.actions;
export default produitsSlice.reducer;

// Thunks
export const fetchProduits = () => async (dispatch) => {
  try {
    const res = await api.get('/produits');
    dispatch(setProduits(res.data));
  } catch (err) {
    console.error('Erreur fetchProduits:', err);
  }
};

export const createProduit = (data) => async (dispatch) => {
  try {
    const res = await api.post('/produits', {
      categorie: data.categorie,
      montant: data.montant,
      description: data.description,
      date: data.date,
      compte_recu: data.compteRecu,
    });
    dispatch(addProduit(res.data));
    return true;
  } catch (err) {
    console.error('Erreur createProduit:', err);
    return false;
  }
};

export const editProduit = (id, data) => async (dispatch) => {
  try {
    const res = await api.put(`/produits/${id}`, {
      categorie: data.categorie,
      montant: data.montant,
      description: data.description,
      date: data.date,
      compte_recu: data.compteRecu,
    });
    dispatch(updateProduit(res.data));
    return true;
  } catch (err) {
    console.error('Erreur editProduit:', err);
    return false;
  }
};

export const removeProduit = (id) => async (dispatch) => {
  try {
    await api.delete(`/produits/${id}`);
    dispatch(deleteProduit(id));
    return true;
  } catch (err) {
    console.error('Erreur removeProduit:', err);
    return false;
  }
};