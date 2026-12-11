import { setError, setLoading, setUser } from "../state/auth.slice";
import {
  register,
  login,
  adminLogin,
  logout,
  getMe,
  updateProfile,
} from "../service/auth.api";

import { useDispatch } from "react-redux";

export const useAuth = () => {
  const dispatch = useDispatch();

  async function handleRegister({
    email,
    contact,
    password,
    fullname,
    isSeller = false,
  }) {
    const data = await register({
      email,
      contact,
      password,
      fullname,
      isSeller,
    });

    dispatch(setUser(data.user));
    return data.user;
  }

  async function handleLogin({ email, password }) {
    const data = await login({ email, password });
    dispatch(setUser(data.user));
    return data.user;
  }

  async function handleAdminLogin({ email, password }) {
    const data = await adminLogin({ email, password });
    dispatch(setUser(data.user));
    return data.user;
  }

  async function handleLogout() {
    try {
      await logout();
    } finally {
      dispatch(setUser(null));
    }
  }

  async function handleGetMe() {
    try {
      dispatch(setLoading(true));
      const data = await getMe();
      dispatch(setUser(data.user));
    } catch (err) {
      console.log(err);
    } finally {
      dispatch(setLoading(false));
    }
  }

  async function handleUpdateProfile(profileData) {
    const data = await updateProfile(profileData);
    dispatch(setUser(data.user));
    return data.user;
  }

  return {
    handleRegister,
    handleLogin,
    handleAdminLogin,
    handleLogout,
    handleGetMe,
    handleUpdateProfile,
  };
};
