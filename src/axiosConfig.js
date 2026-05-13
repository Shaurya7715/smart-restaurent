import axios from "axios";

/* =====================================================
   AXIOS INSTANCE
===================================================== */

const axiosInstance = axios.create({
    baseURL: "http://localhost:5000",
    headers: {
        "Content-Type": "application/json",
    },
});

/* =====================================================
   REQUEST INTERCEPTOR
===================================================== */

axiosInstance.interceptors.request.use(
    (config) => {

        const token =
            localStorage.getItem("token");

        if (token) {

            config.headers.Authorization =
                `Bearer ${token}`;
        }

        return config;
    },

    (error) => {
        return Promise.reject(error);
    }
);

/* =====================================================
   RESPONSE INTERCEPTOR
===================================================== */

axiosInstance.interceptors.response.use(

    (response) => {
        return response;
    },

    (error) => {

        // Unauthorized
        if (error.response?.status === 401) {

            localStorage.removeItem("token");
            localStorage.removeItem("user");

            window.location.href = "/login";
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;