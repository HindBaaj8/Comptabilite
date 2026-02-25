import { createSlice } from '@reduxjs/toolkit';
import api from '../services/api';

const initialState = {
  factures: [],
  compteurFacture: 1,
  tauxTVA: 20,
};

const facturesSlice = createSlice({
  name: 'factures',
  initialState,
  reducers: {
    setFactures: (state, action) => {
      state.factures = action.payload;
    },
    addFacture: (state, action) => {
      state.factures.push(action.payload);
    },
    updateFacture: (state, action) => {
      const { id, ...updates } = action.payload;
      const index = state.factures.findIndex(f => f.id === id);
      if (index !== -1) {
        state.factures[index] = { ...state.factures[index], ...updates };
      }
    },
    deleteFacture: (state, action) => {
      state.factures = state.factures.filter(f => f.id !== action.payload);
    },
    marquerCommePaye: (state, action) => {
      const { id, datePaiement } = action.payload;
      const facture = state.factures.find(f => f.id === id);
      if (facture) {
        facture.statut = 'payee';
        facture.datePaiement = datePaiement;
      }
    },
    envoyerFacture: (state, action) => {
      const facture = state.factures.find(f => f.id === action.payload);
      if (facture && facture.statut === 'brouillon') {
        facture.statut = 'envoyee';
      }
    },
    annulerFacture: (state, action) => {
      const { id, motif } = action.payload;
      const facture = state.factures.find(f => f.id === id);
      if (facture) {
        facture.statut = 'annulee';
        facture.motifAnnulation = motif || '';
      }
    },
    dupliquerFacture: (state, action) => {
      const facture = state.factures.find(f => f.id === action.payload);
      if (facture) {
        const nouvelleFacture = {
          ...facture,
          id: Date.now(),
          statut: 'brouillon',
          dateFacture: new Date().toISOString().split('T')[0],
        };
        state.factures.push(nouvelleFacture);
      }
    },
  },
});

export const {
  setFactures, addFacture, updateFacture, deleteFacture,
  marquerCommePaye, envoyerFacture, annulerFacture, dupliquerFacture
} = facturesSlice.actions;
export default facturesSlice.reducer;

// Thunks
export const fetchFactures = () => async (dispatch) => {
  try {
    const res = await api.get('/factures');
    dispatch(setFactures(res.data));
  } catch (err) {
    console.error('Erreur fetchFactures:', err);
  }
};

export const createFacture = (data) => async (dispatch) => {
  try {
    const res = await api.post('/factures', {
      type: data.type,
      client: data.client,
      fournisseur: data.fournisseur,
      articles: data.articles,
      date_facture: data.dateFacture,
      date_echeance: data.dateEcheance,
      statut: data.statut,
      total_ht: data.totalHT,
      total_tva: data.totalTVA,
      total_ttc: data.totalTTC,
      notes: data.notes,
      conditions: data.conditions,
    });
    dispatch(addFacture(res.data));
    return true;
  } catch (err) {
    console.error('Erreur createFacture:', err);
    return false;
  }
};

export const editFacture = (id, data) => async (dispatch) => {
  try {
    const res = await api.put(`/factures/${id}`, data);
    dispatch(updateFacture(res.data));
    return true;
  } catch (err) {
    console.error('Erreur editFacture:', err);
    return false;
  }
};

export const removeFacture = (id) => async (dispatch) => {
  try {
    await api.delete(`/factures/${id}`);
    dispatch(deleteFacture(id));
    return true;
  } catch (err) {
    console.error('Erreur removeFacture:', err);
    return false;
  }
};