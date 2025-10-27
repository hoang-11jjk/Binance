import type { AxiosResponse } from "axios"
import api from "./axiosInstance"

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
        const token = localStorage.getItem('token')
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

api.interceptors.response.use((res) => res, 
    (error) => {
        if (error.response?.status === 401) {
            window.location.href = '/admin/login'
        }
        return Promise.reject(error);
    }
)
