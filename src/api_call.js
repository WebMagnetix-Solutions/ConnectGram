import axios from "axios"
import { getAuth, removeAuth } from "./Auth"

export const api = axios.create({
    baseURL: import.meta.env.VITE_SERVER
})

api.interceptors.request.use((config) => {
    const access_token = getAuth()
    config.headers.Authorization = `Barear ${access_token}`
    return config
})

api.interceptors.response.use((response) => {
    return response
}, ({response}) => {
    if (response.status === 500) {
        setTimeout(() => {
            removeAuth()
            window.location.href = "/login"
        }, 1000);
    } else if(response.status === 401){
        setTimeout(() => {
            removeAuth()
            window.location.href = "/login"
        }, 1000);
    } else {
        return response
    }
})