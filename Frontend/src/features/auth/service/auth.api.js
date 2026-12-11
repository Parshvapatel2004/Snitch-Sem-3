import axios from "axios";

const authApiInstance = axios.create({
  baseURL: "/api/auth",
  withCredentials: true,
});

export async function register({
  email,
  contact,
  password,
  fullname,
  isSeller,
}) {
  const response = await authApiInstance.post("/register", {
    email,
    contact,
    password,
    fullname,
    isSeller,
  });
  return response.data;
}

export async function login({ email, password }) {
  const response = await authApiInstance.post("/login", {
    email,
    password,
  });

  return response.data;
}

export async function adminLogin({ email, password }) {
  const response = await authApiInstance.post("/admin/login", {
    email,
    password,
  });

  return response.data;
}

export async function logout() {
  const response = await authApiInstance.post("/logout");

  return response.data;
}

export async function forgotPassword({ email, fullname, newPassword }) {
  const response = await authApiInstance.post("/forgot-password", {
    email,
    fullname,
    newPassword,
  });

  return response.data;
}

export async function getMe() {
  const response = await authApiInstance.get("/me");

  return response.data;
}

export async function updateProfile(profileData) {
  const response = await authApiInstance.put("/profile", profileData);

  return response.data;
}
