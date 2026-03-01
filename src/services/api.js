// src/services/api.js - Centralized API calls
import axios from 'axios';

const BASE_URL = 'http://localhost:5001/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

// ── HOME ──────────────────────────────────────────────────
export const getHomeSummary = () => api.get('/home/summary');

// ── EQUITY ───────────────────────────────────────────────
export const getEquity     = () => api.get('/equity');
export const addEquity     = (data) => api.post('/equity', data);
export const updateEquity  = (id, data) => api.put(`/equity/${id}`, data);
export const deleteEquity  = (id) => api.delete(`/equity/${id}`);

// ── MUTUAL FUNDS - SIP ────────────────────────────────────
export const getMFSummary  = () => api.get('/mutual-funds/summary');
export const getSIP        = () => api.get('/mutual-funds/sip');
export const addSIP        = (data) => api.post('/mutual-funds/sip', data);
export const updateSIP     = (id, data) => api.put(`/mutual-funds/sip/${id}`, data);
export const deleteSIP     = (id) => api.delete(`/mutual-funds/sip/${id}`);

// ── MUTUAL FUNDS - LUMPSUM ────────────────────────────────
export const getLumpsum    = () => api.get('/mutual-funds/lumpsum');
export const addLumpsum    = (data) => api.post('/mutual-funds/lumpsum', data);
export const updateLumpsum = (id, data) => api.put(`/mutual-funds/lumpsum/${id}`, data);
export const deleteLumpsum = (id) => api.delete(`/mutual-funds/lumpsum/${id}`);

// ── FIXED DEPOSITS ────────────────────────────────────────
export const getFD         = () => api.get('/fixed-deposits');
export const addFD         = (data) => api.post('/fixed-deposits', data);
export const updateFD      = (id, data) => api.put(`/fixed-deposits/${id}`, data);
export const deleteFD      = (id) => api.delete(`/fixed-deposits/${id}`);
