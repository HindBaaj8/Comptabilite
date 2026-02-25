import { createSlice } from '@reduxjs/toolkit';
import api from '../services/api';

const initialState = {
  caisse: 0,
  banque: 0,
  clients: 0,
  transactions: [],
};

const actifsSlice = createSlice({
  name: 'actifs',
  initialState,
  reducers: {
    setTransactions: (state, action) => {
      const transactions = action.payload;
      state.transactions = transactions;

      // Recalculer soldes
      state.caisse = 0;
      state.banque = 0;
      state.clients = 0;

      transactions.forEach(t => {
        if (t.type === 'entree') {
          state[t.compte] += parseFloat(t.montant);
        } else {
          state[t.compte] -= parseFloat(t.montant);
        }
      });
    },
    addTransaction: (state, action) => {
      const t = action.payload;
      state.transactions.push(t);
      if (t.type === 'entree') {
        state[t.compte] += parseFloat(t.montant);
      } else {
        state[t.compte] -= parseFloat(t.montant);
      }
    },
    deleteTransaction: (state, action) => {
      const transaction = state.transactions.find(t => t.id === action.payload);
      if (transaction) {
        if (transaction.type === 'entree') {
          state[transaction.compte] -= transaction.montant;
        } else {
          state[transaction.compte] += transaction.montant;
        }
        state.transactions = state.transactions.filter(t => t.id !== action.payload);
      }
    },
  },
});

export const { setTransactions, addTransaction, deleteTransaction } = actifsSlice.actions;
export default actifsSlice.reducer;

// Thunks
export const fetchTransactions = () => async (dispatch) => {
  try {
    const res = await api.get('/transactions');
    dispatch(setTransactions(res.data));
  } catch (err) {
    console.error('Erreur fetchTransactions:', err);
  }
};

export const createTransaction = (data) => async (dispatch) => {
  try {
    const res = await api.post('/transactions', data);
    dispatch(addTransaction(res.data));
    return true;
  } catch (err) {
    console.error('Erreur createTransaction:', err);
    return false;
  }
};

export const removeTransaction = (id) => async (dispatch) => {
  try {
    await api.delete(`/transactions/${id}`);
    dispatch(deleteTransaction(id));
    return true;
  } catch (err) {
    console.error('Erreur removeTransaction:', err);
    return false;
  }
};