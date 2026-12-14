
import axios from "axios";

const API = axios.create({
    baseURL: "https://shopease-backend-zd7f.onrender.com/api/",
    headers: {
        "Content-Type": "application/json",
    },
});

API.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Token ${token}`;
    }

    return config;
});

export default API;
