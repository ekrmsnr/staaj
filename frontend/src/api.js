import axios from 'axios'
const api = axios.create({ baseURL: 'http://localhost:8000/api' })
export const getApplications = (params) => api.get('/applications/', { params })
export const createApplication = (data) => api.post('/applications/', data)
export const updateApplication = (id, data) => api.put(`/applications/${id}`, data)
export const deleteApplication = (id) => api.delete(`/applications/${id}`)
export const getStats = () => api.get('/applications/stats/summary')
