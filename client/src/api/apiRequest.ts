import type { AxiosResponse } from "axios"
import api from "./axiosInstance"
import { clearStoredToken, getStoredToken } from "../utils/authStorage"

const apiRequest = async<T>(
    url: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
    data?: unknown
): Promise<T> => {
    const res: AxiosResponse<T> = await api({
        method,
        url,
        data
    })
    return res.data
}
export default apiRequest

api.interceptors.request.use(
    (config) => {
        // You can add headers or tokens here if needed
        const token = getStoredToken()
        if (token) {
            config.headers = config.headers ?? {}
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

api.interceptors.response.use(
    (res) => res,
    (error) => {
        if (error.response?.status === 401) {
            const token = getStoredToken() ?? ''
            clearStoredToken()
            const isAdmin = token.startsWith('admin-')
            const redirect = isAdmin ? '/admin/login' : '/auth/login'
            window.location.href = redirect
        }
        return Promise.reject(error)
    }
)
