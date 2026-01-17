import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:5050/api/auth/'
});

export const register = (data) => API.post('register', data);
export const verifyRegisterOTP = (data) => API.post('verify-register-otp', data);
export const login = (data) => API.post('login', data);
export const verifyLoginOTP = (data) => API.post('verify-login-otp', data);
export const verifyWidget = (data) => API.post('verify-widget', data);
export const checkMobile = (data) => API.post('check-mobile', data);

export default API;
