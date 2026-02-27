import axios from 'axios';
import toast from 'react-hot-toast';

const API = axios.create({ baseURL: '' });

// ── REQUEST: attach JWT ───────────────────────────────────────────────────────
API.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── RESPONSE: global error handler ───────────────────────────────────────────
API.interceptors.response.use(
  res => res,
  err => {
    const status = err.response?.status;
    const url = err.config?.url || '';

    // Don't show global toast for auth endpoints — those handle their own errors
    const isAuthCall = url.includes('/auth/');

    if (!isAuthCall) {
      if (status === 401) {
        toast.error('Session expired. Please sign in again.');
        localStorage.clear();
        window.location.href = '/login';
      } else if (status === 403) {
        toast.error("You don't have permission to perform this action.");
      } else if (status === 404) {
        // Suppress 404 on search — caller handles it
      } else if (status === 409) {
        toast.error('A record with this information already exists.');
      } else if (status >= 500) {
        toast.error('Server error. Please try again in a moment.');
      } else if (!status) {
        toast.error('Cannot connect to server. Is Spring Boot running?');
      }
    }
    return Promise.reject(err);
  }
);

// ── AUTH ──────────────────────────────────────────────────────────────────────
export const login = (data) => API.post('/auth/login', data);
export const register = (data) => API.post('/auth/register', data);
export const forgotPassword = (email) => API.post('/auth/forgot-password', { email });
export const resetPassword = (token, newPassword) => API.post('/auth/reset-password', { token, newPassword });

// ── CUSTOMERS ─────────────────────────────────────────────────────────────────
export const getCustomers = () => API.get('/customers');
export const getCustomerById = (id) => API.get(`/customers/${id}`);
export const createCustomer = (data) => API.post('/customers', data);
export const updateCustomer = (id, data) => API.put(`/customers/${id}`, data);
export const searchCustomerByName = (name) => API.get(`/customers/search?name=${encodeURIComponent(name)}`);
export const getCustomerByMobile = (mobile) => API.get(`/customers/mobile/${encodeURIComponent(mobile)}`);

// ── VEHICLES ──────────────────────────────────────────────────────────────────
export const getVehicles = () => API.get('/vehicles');
export const getVehicleById = (id) => API.get(`/vehicles/${id}`);
export const addVehicle = (customerId, data) => API.post(`/vehicles/${customerId}`, data);
export const updateVehicle = (id, data) => API.put(`/vehicles/${id}`, data);
export const deleteVehicle = (id) => API.delete(`/vehicles/${id}`);
export const getVehiclesByCustomer = (customerId) => API.get(`/vehicles/customer/${customerId}`);
export const getVehicleByNumber = (number) => API.get(`/vehicles/number/${encodeURIComponent(number)}`);

// ── JOB CARDS ─────────────────────────────────────────────────────────────────
export const getJobCards = () => API.get('/jobcards');
export const getJobCardById = (id) => API.get(`/jobcards/${id}`);
export const getJobCardByNumber = (num) => API.get(`/jobcards/number/${num}`);
export const createJobCard = (vehicleId, data) => API.post(`/jobcards/${vehicleId}`, data);
export const updateJobCard = (id, data) => API.put(`/jobcards/${id}`, data);
export const updateJobCardStatus = (id, status) => API.put(`/jobcards/${id}/status?status=${status}`);
export const getJobCardsByVehicle = (vehicleId) => API.get(`/jobcards/vehicle/${vehicleId}`);
export const searchJobCardsByVehicleNum = (number) => API.get(`/jobcards/search/vehicle?number=${encodeURIComponent(number)}`);
export const searchJobCardsByCustomer = (name) => API.get(`/jobcards/search/customer?name=${encodeURIComponent(name)}`);
export const filterJobCardsByStatus = (status) => API.get(`/jobcards/status/${status}`);
export const filterJobCardsByType = (type) => API.get(`/jobcards/filter/type?type=${type}`);
export const filterJobCardsByMechanic = (mechanic) => API.get(`/jobcards/filter/mechanic?mechanic=${encodeURIComponent(mechanic)}`);
export const filterJobCardsByDateRange = (start, end) => API.get(`/jobcards/date-range?start=${start}&end=${end}`);

// ── SERVICE TASKS ─────────────────────────────────────────────────────────────
export const getServiceTasks = (jobCardId) => API.get(`/tasks/jobcard/${jobCardId}`);
export const getTasksByJobCard = (jobCardId) => API.get(`/tasks/jobcard/${jobCardId}`);
export const addServiceTask = (jobCardId, data) => API.post(`/tasks/${jobCardId}`, data);
export const addTask = (jobCardId, data) => API.post(`/tasks/${jobCardId}`, data);
export const updateServiceTaskStatus = (id, status) => API.put(`/tasks/${id}/status?status=${encodeURIComponent(status)}`);
export const updateTaskStatus = (id, status) => API.put(`/tasks/${id}/status?status=${encodeURIComponent(status)}`);
export const deleteServiceTask = (id) => API.delete(`/tasks/${id}`);
export const deleteTask = (id) => API.delete(`/tasks/${id}`);

// ── REPORTS ───────────────────────────────────────────────────────────────────
export const getPendingJobs = () => API.get('/jobcards/reports/pending');
export const getCompletedJobs = () => API.get('/jobcards/reports/completed');
export const getJobsByDate = (date) => API.get(`/jobcards/reports/daily?date=${date}`);
export const getDailyReport = (date) => API.get(`/jobcards/reports/daily?date=${date}`);
export const getJobsByDateRange = (start, end) => API.get(`/jobcards/reports/monthly?start=${start}&end=${end}`);
export const getMonthlyReport = (start, end) => API.get(`/jobcards/reports/monthly?start=${start}&end=${end}`);
export const getJobsByMechanic = (mechanic) => API.get(`/jobcards/reports/mechanic?mechanic=${encodeURIComponent(mechanic)}`);
export const getMechanicReport = (mechanic) => API.get(`/jobcards/reports/mechanic?mechanic=${encodeURIComponent(mechanic)}`);
