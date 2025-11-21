import React, { useState, useEffect, useRef } from 'react';
import { Wallet, TrendingUp, LogOut, RefreshCcw, Lock, Activity, Briefcase, ArrowUpRight, ArrowDownRight, BarChart3, AlertCircle, Loader2, LayoutDashboard, Users, RotateCcw, Play, Pause, DollarSign, Edit2, X, Save, Trash2 } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged, signInWithCustomToken } from 'firebase/auth';
import { getFirestore, doc, setDoc, updateDoc, onSnapshot, runTransaction, getDoc } from 'firebase/firestore';

// --- PASTE YOUR FIREBASE KEYS BELOW ---
const firebaseConfig = {
    apiKey: "AIzaSyCCg3EChtwr1If9JDaJt0GvcTmWxlfDYyw",
    authDomain: "stockmarketsimulation.firebaseapp.com",
    projectId: "stockmarketsimulation",
    storageBucket: "stockmarketsimulation.firebasestorage.app",
    messagingSenderId: "236673258016",
    appId: "1:236673258016:web:158cee77ed1b6ed87fe245"
  };
// --------------------------------------

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = "stock-market-v1";

const INITIAL_CASH = 100000;
const UPDATE_INTERVAL = 2000; 
const BASE_STOCKS = [
  { symbol: 'RELIANCE', name: 'Reliance Industries', basePrice: 2450.00, volatility: 0.005 },
  { symbol: 'TCS', name: 'Tata Consultancy Svcs', basePrice: 3340.00, volatility: 0.004 },
  { symbol: 'HDFCBANK', name: 'HDFC Bank', basePrice: 1650.00, volatility: 0.006 },
  { symbol: 'INFY', name: 'Infosys', basePrice: 1420.00, volatility: 0.007 },
  { symbol: 'ICICIBANK', name: 'ICICI Bank', basePrice: 950.00, volatility: 0.005 },
  { symbol: 'HINDUNILVR', name: 'Hindustan Unilever', basePrice: 2500.00, volatility: 0.003 },
  { symbol: 'ITC', name: 'ITC Limited', basePrice: 440.00, volatility: 0.003 },
  { symbol: 'SBIN', name: 'State Bank of India', basePrice: 580.00, volatility: 0.008 },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel', basePrice: 870.00, volatility: 0.005 },
  { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', basePrice: 1780.00, volatility: 0.006 },
  { symbol: 'LT', name: 'Larsen & Toubro', basePrice: 2900.00, volatility: 0.004 },
  { symbol: 'AXISBANK', name: 'Axis Bank', basePrice: 980.00, volatility: 0.007 },
  { symbol: 'ASIANPAINT', name: 'Asian Paints', basePrice: 3100.00, volatility: 0.004 },
  { symbol: 'MARUTI', name: 'Maruti Suzuki', basePrice: 10400.00, volatility: 0.004 },
  { symbol: 'TITAN', name: 'Titan Company', basePrice: 3050.00, volatility: 0.005 },
];
const INITIAL_STOCK_STATE = BASE_STOCKS.map(s => ({ ...s, price: s.basePrice, prevPrice: s.basePrice, change: 0, changePercent: 0, tickPercent: 0 }));

const formatINR = (num: any) => {
  if (num === undefined || num === null || isNaN(num)) return "₹0.00";
  const formatted = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Math.abs(num));
  return num < 0 ? `-${formatted}` : formatted;
};

const Card = ({ children, className = "" }: any) => <div className={`bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm ${className}`}>{children}</div>;
const Button = ({ onClick, children, variant = "primary", disabled = false, className = "" }: any) => {
  const v: any = { primary: "bg-blue-600 text-white hover:bg-blue-700", danger: "bg-rose-600 text-white hover:bg-rose-700", success: "bg-emerald-600 text-white hover:bg-emerald-700", outline: "border border-slate-300 hover:bg-slate-50", ghost: "hover:bg-slate-100" };
  return <button onClick={onClick} disabled={disabled} className