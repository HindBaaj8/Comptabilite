import { createSlice } from '@reduxjs/toolkit';

const USERS_KEY = 'comptaApp_users';
const CURRENT_USER_KEY = 'comptaApp_currentUser';

const loadUsers = () => {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  } catch (e) {
    return [];
  }
};

const saveUsers = (users) => {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch (e) {
    console.error('Erreur sauvegarde users:', e);
  }
};

const loadCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY) || 'null');
  } catch (e) {
    return null;
  }
};

const saveCurrentUser = (user) => {
  try {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  } catch (e) {
    console.error('Erreur sauvegarde session:', e);
  }
};

const initialState = {
  users: loadUsers(),
  currentUser: loadCurrentUser(),
  isAuthenticated: !!loadCurrentUser(),
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    register: (state, action) => {
      const user = action.payload;

      const exists = state.users.find(u => u.username === user.username);
      if (exists) {
        state.error = 'Username déjà utilisé';
        return;
      }

      const newUser = {
        id: Date.now(),
        username: user.username,
        password: user.password,
        nom: user.nom,
        email: user.email,
        role: 'user',
      };

      state.users.push(newUser);
      saveUsers(state.users);
      state.error = null;
    },

    login: (state, action) => {
    const { user, token } = action.payload;
    state.currentUser = user;
    state.isAuthenticated = true;
    state.error = null;
    localStorage.setItem('token', token);
    localStorage.setItem('comptaApp_currentUser', JSON.stringify(user));
},

logout: (state) => {
    state.currentUser = null;
    state.isAuthenticated = false;
    state.error = null;
    localStorage.removeItem('token');
    localStorage.removeItem('comptaApp_currentUser');
},
  },
});

export const { login, register, logout } = authSlice.actions;
export default authSlice.reducer;