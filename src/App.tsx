import React,

{useState, useEffect, useRef}
from

'react';
import

{
    Wallet,
    TrendingUp,
    LogOut,
    RefreshCcw,
    Lock,
    Activity,
    Briefcase,
    ArrowUpRight,
    ArrowDownRight,
    BarChart3,
    AlertCircle,
    Loader2,
    LayoutDashboard,
    Users,
    RotateCcw,
    Play,
    Pause,
    DollarSign,
    Edit2,
    X,
    Save,
    Trash2
}
from

'lucide-react';

// --- FIREBASE
IMPORTS - --
import

{initializeApp}
from

'firebase/app';
import

{
    getAuth,
    signInAnonymously,
    onAuthStateChanged,
    signInWithCustomToken
}
from

'firebase/auth';
import

{
    getFirestore,
    doc,
    setDoc,
    updateDoc,
    onSnapshot,
    runTransaction,
    getDoc
}
from

'firebase/firestore';

// --- CONSTANTS & CONFIG - --

const
INITIAL_CASH = 100000;
const
UPDATE_INTERVAL = 2000; // 2
seconds
tick

// 15
Popular
Indian
Stocks - Source
of
Truth
for Base Prices
    const
    BASE_STOCKS = [
        {symbol: 'RELIANCE', name: 'Reliance Industries', basePrice: 2450.00, volatility: 0.005},
        {symbol: 'TCS', name: 'Tata Consultancy Svcs', basePrice: 3340.00, volatility: 0.004},
        {symbol: 'HDFCBANK', name: 'HDFC Bank', basePrice: 1650.00, volatility: 0.006},
        {symbol: 'INFY', name: 'Infosys', basePrice: 1420.00, volatility: 0.007},
        {symbol: 'ICICIBANK', name: 'ICICI Bank', basePrice: 950.00, volatility: 0.005},
        {symbol: 'HINDUNILVR', name: 'Hindustan Unilever', basePrice: 2500.00, volatility: 0.003},
        {symbol: 'ITC', name: 'ITC Limited', basePrice: 440.00, volatility: 0.003},
        {symbol: 'SBIN', name: 'State Bank of India', basePrice: 580.00, volatility: 0.008},
        {symbol: 'BHARTIARTL', name: 'Bharti Airtel', basePrice: 870.00, volatility: 0.005},
        {symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', basePrice: 1780.00, volatility: 0.006},
        {symbol: 'LT', name: 'Larsen & Toubro', basePrice: 2900.00, volatility: 0.004},
        {symbol: 'AXISBANK', name: 'Axis Bank', basePrice: 980.00, volatility: 0.007},
        {symbol: 'ASIANPAINT', name: 'Asian Paints', basePrice: 3100.00, volatility: 0.004},
        {symbol: 'MARUTI', name: 'Maruti Suzuki', basePrice: 10400.00, volatility: 0.004},
        {symbol: 'TITAN', name: 'Titan Company', basePrice: 3050.00, volatility: 0.005},
    ];

// Initialize
clean
state
const
INITIAL_STOCK_STATE = BASE_STOCKS.map(s= > ({
    ...s,
price: s.basePrice,
prevPrice: s.basePrice,
change: 0,
changePercent: 0,
tickPercent: 0 // Instant change
}));

// --- FIREBASE
INIT - --
const firebaseConfig = {
  apiKey: "AIzaSyCCg3EChtwr1If9JDaJt0GvcTmWxlfDYyw",
  authDomain: "stockmarketsimulation.firebaseapp.com",
  projectId: "stockmarketsimulation",
  storageBucket: "stockmarketsimulation.firebasestorage.app",
  messagingSenderId: "236673258016",
  appId: "1:236673258016:web:158cee77ed1b6ed87fe245"
};
const
app = initializeApp(firebaseConfig);
const
auth = getAuth(app);
const
db = getFirestore(app);
const
appId = typeof
__app_id != = 'undefined' ? __app_id: 'default-app-id';

// --- HELPER
FUNCTIONS - --

const
formatINR = (num) = > {
if (num === undefined | | num == = null | | isNaN(num)) return "₹0.00";
const
isNegative = num < 0;
const
absoluteVal = Math.abs(num);
const
formatted = new
Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
}).format(absoluteVal);
return isNegative ? `-${formatted}
`: formatted;
};

// --- COMPONENTS - --

const
Card = ({children, className = ""}) = > (
< div
className = {`bg - white
dark: bg - slate - 800
rounded - xl
border
border - slate - 200
dark: border - slate - 700
shadow - sm ${className}
`} >
{children}
< / div >
);

const
Button = ({onClick, children, variant = "primary", disabled = false, className = ""}) = > {
const
variants = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200 dark:shadow-none",
    danger: "bg-rose-600 hover:bg-rose-700 text-white shadow-rose-200 dark:shadow-none",
    success: "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200 dark:shadow-none",
    outline: "border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200",
    ghost: "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
};
return (
    < button
    onClick={onClick}
    disabled={disabled}
    className={`px-4 py-2 rounded-lg font-medium transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor- not -allowed disabled:active:scale-100 shadow-sm ${variants[variant]} ${className}`}
    >
    {children}
    < / button >
);
};

const
TrendBadge = ({value, type = 'percent', label = ''}) = > {
const
safeValue = Number(value) | | 0;
const
isPositive = safeValue >= 0;
const
colorClass = isPositive
? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30"
: "bg-rose-50 text-rose-700 dark:bg-rose-900/20 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30";

return (
    < span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold ${colorClass}`} >
    {label & & < span className="mr-1 opacity-70 font-medium" > {label}: < / span >}
    {isPositive ? < ArrowUpRight className="w-3 h-3 mr-1" / >: < ArrowDownRight className="w-3 h-3 mr-1" / >}
    {Math.abs(safeValue).toFixed(2)}{type == = 'percent' ? '%': ''}
< / span >
);
};

const
InteractiveChart = ({data, color = "#2563eb", stockName, basePrice}) = > {
const[hoverData, setHoverData] = useState(null);
const
containerRef = useRef(null);

if (!data | | data.length < 2) return (
< div className="h-64 flex flex-col items-center justify-center text-slate-400 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-300 dark:border-slate-700" >
< Activity className="w-8 h-8 mb-2 opacity-50" / >
< span className="text-sm font-medium" > Awaiting Market Data...< / span >
< / div >
);

const
validData = data.map(d= > Number(d) | | basePrice);
const
max = Math.max(...
validData, basePrice * 1.01);
const
min = Math.min(...
validData, basePrice * 0.99);
const
range = max - min | | 1;

const
points = validData.map((val, index) = > {
    const
x = (index / (validData.length - 1)) * 600;
const
normalizedY = (val - min) / range;
const
y = 200 - (normalizedY * 160) - 20;
return `${x},${y}
`;
}).join(' ');

const
fillPoints = `${points}
600, 200
0, 200
`;

const
handleMouseMove = (e) = > {
if (!containerRef.current)
return;
const
rect = containerRef.current.getBoundingClientRect();
const
x = e.clientX - rect.left;
const
index = Math.min(validData.length - 1, Math.max(0, Math.round((x / rect.width) * (validData.length - 1))));
const
price = validData[index];
const
percentChange = ((price - basePrice) / basePrice) * 100;
setHoverData({price, percentChange, left: (index / (validData.length - 1)) * 100});
};

return (
    < div
    ref={containerRef}
    className="w-full h-64 relative group select-none cursor-crosshair"
    onMouseMove={handleMouseMove}
    onMouseLeave={() = > setHoverData(null)}
onTouchMove = {(e) = > handleMouseMove(e.touches[0])}
onTouchEnd = {() = > setHoverData(null)}
>
< svg
viewBox = "0 0 600 200"
className = "w-full h-full overflow-visible filter drop-shadow-sm" >
            < defs >
            < linearGradient
id = {`gradient -${stockName}
`} x1 = "0"
y1 = "0"
x2 = "0"
y2 = "1" >
     < stop
offset = "0%"
stopColor = {color}
stopOpacity = "0.3" / >
              < stop
offset = "100%"
stopColor = {color}
stopOpacity = "0" / >
              < / linearGradient >
                  < / defs >
                      < line
x1 = "0"
y1 = {200 - ((basePrice - min) / range * 160) - 20}
x2 = "600"
y2 = {200 - ((basePrice - min) / range * 160) - 20}
stroke = "#94a3b8"
strokeWidth = "1"
strokeDasharray = "4"
opacity = "0.5" / >
          < path
d = {`M ${fillPoints}
Z
`} fill = {`url(  # gradient-${stockName})`} />
            < polyline
fill = "none"
stroke = {color}
strokeWidth = "2.5"
points = {points}
strokeLinecap = "round"
strokeLinejoin = "round" / >
                 < / svg >

                     {!hoverData & & (
    <>
    < div className="absolute top-2 right-2 text-xs font-mono font-bold text-slate-500 bg-white/90 dark:bg-slate-800/90 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 backdrop-blur-sm" > H: {formatINR(max)} < / div >
                                                                                                                                                                                                                                    < div
className = "absolute bottom-2 right-2 text-xs font-mono font-bold text-slate-500 bg-white/90 dark:bg-slate-800/90 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 backdrop-blur-sm" > L: {
                                                                                                                                                                                                              formatINR(
                                                                                                                                                                                                                  min)} < / div >
                                                                                                                                                                                                                            < / >
)}

{hoverData & & (
    <>
    < div className="absolute top-0 bottom-0 w-px bg-slate-400 border-r border-dashed border-slate-400 pointer-events-none" style={{left: `${hoverData.left} % `}} / >
    < div className="absolute top-0 transform -translate-x-1/2 -translate-y-full mt-[-8px] z-20 pointer-events-none" style={{left: `${hoverData.left} % `}} >
    < div className="bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs rounded-lg py-2 px-3 shadow-xl flex flex-col items-center" >
    < span className="font-mono font-bold text-sm" > {formatINR(hoverData.price)} < / span >
                                                                                      < span
className = {`${
    hoverData.percentChange >= 0 ? 'text-emerald-400 dark:text-emerald-600': 'text-rose-400 dark:text-rose-600'} font - bold
text - [10px]
`} >
{hoverData.percentChange >= 0 ? '+': ''}{hoverData.percentChange.toFixed(2)} %
                                        < / span >
                                            < / div >
                                                < / div >
                                                    < / >
)}
< / div >
);
};

// --- MAIN
APPLICATION - --

export
default
function
StockMarketApp()
{
// --- STATE - --
const[firebaseUser, setFirebaseUser] = useState(null);
const[user, setUser] = useState(null);
const[loginUser, setLoginUser] = useState('');
const[loginPass, setLoginPass] = useState('');
const[error, setError] = useState('');
const[msg, setMsg] = useState(null);

// Data
State
const[marketMeta, setMarketMeta] = useState({isOpen: true, lastUpdate: 0});
const[stocks, setStocks] = useState([]);
const[stockHistory, setStockHistory] = useState({});
const[usersData, setUsersData] = useState({});

const[isLoading, setIsLoading] = useState(true);
const[isTrading, setIsTrading] = useState(false);
const[isResetting, setIsResetting] = useState(false);

// Admin
Edit
State
const[editingUser, setEditingUser] = useState(null); // {username, cash, portfolio: {SYMBOL: qty}}

// UI
State
const[selectedStockSymbol, setSelectedStockSymbol] = useState(INITIAL_STOCK_STATE[0].symbol);
const[tradeQty, setTradeQty] = useState(1);

const
selectedStock = stocks.find(s= > s.symbol == = selectedStockSymbol) | | INITIAL_STOCK_STATE[0];

// --- AUTH & LISTENERS - --
useEffect(() = > {
    const
init = async () = > {
if (typeof __initial_auth_token != = 'undefined' & & __initial_auth_token)
{
    await signInWithCustomToken(auth, __initial_auth_token);
} else {
    await signInAnonymously(auth);
}
};
init();
return onAuthStateChanged(auth, setFirebaseUser);
}, []);

useEffect(() = > {
if (!firebaseUser) return;
const
basePath = ['artifacts', appId, 'public', 'data', 'stock_sim_v1'];

const
unsubMeta = onSnapshot(doc(db, ...
basePath, 'market_meta'), (snap) = > {
if (snap.exists())
setMarketMeta(snap.data());
else setDoc(doc(db, ...
basePath, 'market_meta'), {isOpen: true, lastUpdate: Date.now()});
});

const
unsubStocks = onSnapshot(doc(db, ...
basePath, 'market_stocks'), (snap) = > {
if (snap.exists())
{
    setStocks(snap.data().list | | []);
setIsLoading(false);
} else {
    setDoc(doc(db, ...
basePath, 'market_stocks'), {list: INITIAL_STOCK_STATE});
}
});

const
unsubHistory = onSnapshot(doc(db, ...
basePath, 'market_history'), (snap) = > {
if (snap.exists())
setStockHistory(snap.data().data | | {});
else {
    const
initialHist = {};
INITIAL_STOCK_STATE.forEach(s= > initialHist[s.symbol] = [s.basePrice]);
setDoc(doc(db, ...
basePath, 'market_history'), {data: initialHist});
}
});

const
unsubUsers = onSnapshot(doc(db, ...
basePath, 'users_registry'), (snap) = > {
if (snap.exists())
setUsersData(snap.data().users | | {});
else initializeUsersDoc();
});

return () = > {unsubMeta();
unsubStocks();
unsubHistory();
unsubUsers();};
}, [firebaseUser]);

// --- SIMULATION
ENGINE(WITH
INSTANT
TICKS) ---
useEffect(() = > {
if (!firebaseUser | | !marketMeta.isOpen | | stocks.length == = 0) return;

const
checkAndTick = async () = > {
    const
now = Date.now();
if (now - marketMeta.lastUpdate > UPDATE_INTERVAL)
{

// Check
Market
Open
Status
via
Fresh
Fetch
to
Prevent
Reset
Race
Condition
const
basePath = ['artifacts', appId, 'public', 'data', 'stock_sim_v1'];
const
metaRef = doc(db, ...
basePath, 'market_meta');
try {
const metaSnap = await getDoc(metaRef);
if (!metaSnap.exists() | | !metaSnap.data().isOpen)
return; // Stop if closed
remotely
} catch(e)
{
return;}

const
globalSentiment = (Math.random() * 0.004) - 0.001;

const
newStocks = stocks.map(stock= > {
    const
baseDef = BASE_STOCKS.find(b= > b.symbol == = stock.symbol);
const
base = baseDef ? baseDef.basePrice: 100;

// Store
Previous
Price
for Instant Tick Calculation
const prevPrice = Number(stock.price) | | base;

const volatility = baseDef ? baseDef.volatility: 0.005;
const
randomWalk = (Math.random() * (volatility * 2)) - volatility;

let
newPrice = prevPrice * (1 + globalSentiment + randomWalk);
if (newPrice < 1)
newPrice = 1;

// 1.
Day
Change(vs
Base)
const
changeValue = newPrice - base;
const
changePercent = (changeValue / base) * 100;

// 2.
Instant
Tick
Change(vs
Last
Update)
const
tickChange = newPrice - prevPrice;
const
tickPercent = (tickChange / prevPrice) * 100;

return {
    ...
stock,
basePrice: base,
price: newPrice,
prevPrice: prevPrice,
change: changeValue,
changePercent: changePercent,
tickPercent: tickPercent // NEW: Store
instant
change
};
});

// History
const
newHistory = {...
stockHistory};
newStocks.forEach(s= > {
if (!newHistory[s.symbol]) newHistory[s.symbol] =[];
let
h = [...(newHistory[s.symbol] | | [])];
h.push(s.price);
if (h.length > 60) h = h.slice(-60);
newHistory[s.symbol] = h;
});

try {
await updateDoc(doc(db, ...basePath, 'market_stocks'), {list: newStocks});
await updateDoc(doc(db, ...
basePath, 'market_history'), {data: newHistory});
await updateDoc(doc(db, ...
basePath, 'market_meta'), {lastUpdate: now});
} catch(e)
{console.warn("Tick collision", e);}
}
};

const
timer = setInterval(checkAndTick, 1000);
return () = > clearInterval(timer);
}, [firebaseUser, marketMeta, stocks, stockHistory]);

// --- ACTIONS - --

const
initializeUsersDoc = async () = > {
    const
newUsers = {};
for (let i = 1; i <= 10; i++)
newUsers[`user${i}
`] = {cash: INITIAL_CASH, portfolio: {}};
const
basePath = ['artifacts', appId, 'public', 'data', 'stock_sim_v1'];
await setDoc(doc(db, ...
basePath, 'users_registry'), {users: newUsers});
};

const
showMsg = (text, type = 'success') = > {
    setMsg({text, type});
setTimeout(() = > setMsg(null), 3000);
};

const
handleLogin = (e) = > {
    e.preventDefault();
setError('');
if (loginUser === 'admin' & & loginPass == = 'admin')
{
setUser({username: 'admin', role: 'admin'});
return;
}
const
userMatch = loginUser.match( / ^ user(\d +)$ / );
if (userMatch) {
const
num = parseInt(userMatch[1]);
if (num >= 1 & & num <= 10 & & loginPass === `pass${num}`) {
setUser({username: loginUser, role: 'user'});
return;
}
}
setError('Invalid Credentials');
};

const
handleTrade = async (type) = > {
if (isTrading)
return;
setIsTrading(true);
try {
if (!marketMeta.isOpen) throw new Error("Market is closed by Admin.");
const basePath =['artifacts', appId, 'public', 'data', 'stock_sim_v1'];
const usersRef = doc(db, ...basePath, 'users_registry');

await runTransaction(db, async (transaction) = > {
const userDoc = await transaction.get(usersRef);
if (!userDoc.exists()) throw "User Registry Offline";
const data = userDoc.data();
const currentUserData = data.users[user.username];

const price = Number(selectedStock.price);
const cost = price * tradeQty;

if (type == = 'BUY') {
if (currentUserData.cash < cost) throw "Insufficient funds!";
currentUserData.cash -= cost;
currentUserData.portfolio[selectedStock.symbol] = (currentUserData.portfolio[selectedStock.symbol] | | 0) + parseInt(tradeQty);
} else {
const currentQty = currentUserData.portfolio[selectedStock.symbol] | | 0;
if (currentQty < tradeQty) throw "Insufficient shares!";
currentUserData.cash += cost;
currentUserData.portfolio[selectedStock.symbol] -= parseInt(tradeQty);
if (currentUserData.portfolio[selectedStock.symbol] <= 0) delete currentUserData.portfolio[selectedStock.symbol];
}
data.users[user.username] = currentUserData;
transaction.update(usersRef, {users: data.users});
});
showMsg(type == = 'BUY' ? `Bought ${tradeQty} ${selectedStock.symbol}
`: `Sold ${tradeQty} ${selectedStock.symbol}
`);
} catch(e)
{showMsg(typeof
e == = 'string' ? e: e.message, "error");}
finally {setIsTrading(false);}
};

// --- ADMIN
ACTIONS - --

const
saveUserEdit = async () = > {
if (!editingUser) return;
setIsResetting(true);
try {
const basePath =['artifacts', appId, 'public', 'data', 'stock_sim_v1'];
const usersRef = doc(db, ...basePath, 'users_registry');
await runTransaction(db, async (transaction) = > {
const userDoc = await transaction.get(usersRef);
if (!userDoc.exists()) throw "Error reading DB";
const data = userDoc.data();

// Update user
data.users[editingUser.username] = {
cash: parseFloat(editingUser.cash),
portfolio: editingUser.portfolio
};
transaction.update(usersRef, {users: data.users});
});
showMsg(`Updated ${editingUser.username}
successfully
`);
setEditingUser(null);
} catch(e)
{showMsg("Edit failed: " + e.message, "error");}
finally {setIsResetting(false);}
};

const
adminResetAll = async () = > {
if (!confirm("WARNING: Global Reset wipes all user data. Proceed?")) return;
setIsResetting(true);
try {
const basePath =['artifacts', appId, 'public', 'data', 'stock_sim_v1'];
await updateDoc(doc(db, ...basePath, 'market_meta'), {isOpen: false, lastUpdate: Date.now() + 60000});
const
newUsers = {};
for (let i = 1; i <= 10; i++)
newUsers[`user${i}
`] = {cash: INITIAL_CASH, portfolio: {}};
await Promise.all([
    setDoc(doc(db, ...basePath, 'users_registry'), {users: newUsers}),
setDoc(doc(db, ...
basePath, 'market_stocks'), {list: INITIAL_STOCK_STATE}),
setDoc(doc(db, ...
basePath, 'market_history'), {data: INITIAL_STOCK_STATE.reduce((acc, s) = > ({...acc, [s.symbol]:[s.basePrice]}), {})})
]);
showMsg("System Reset Complete.");
} catch(e)
{showMsg("Reset Failed", "error");} finally {setIsResetting(false);}
};

const
adminResetPrices = async () = > {
if (!confirm("Reset prices to open?")) return;
setIsResetting(true);
try {
const basePath =['artifacts', appId, 'public', 'data', 'stock_sim_v1'];
await setDoc(doc(db, ...basePath, 'market_stocks'), {list: INITIAL_STOCK_STATE});
await setDoc(doc(db, ...
basePath, 'market_history'), {data: INITIAL_STOCK_STATE.reduce((acc, s) = > ({...acc, [s.symbol]:[s.basePrice]}), {})});
showMsg("Prices Reset.");
} catch(e)
{showMsg("Failed", "error");} finally {setIsResetting(false);}
};

const
toggleMarket = async () = > {
const
newState = !marketMeta.isOpen;
const
basePath = ['artifacts', appId, 'public', 'data', 'stock_sim_v1'];
await updateDoc(doc(db, ...
basePath, 'market_meta'), {isOpen: newState, lastUpdate: newState ? Date.now() - UPDATE_INTERVAL: Date.now()});
showMsg(newState ? "Market Opened": "Market Closed");
};

// --- UI - --
const
getPortfolioValue = (username, customPortfolio = null) = > {
const
u = customPortfolio ? {portfolio: customPortfolio}: usersData[username];
if (!u) return 0;
return Object.entries(u.portfolio).reduce((acc, [symbol, qty]) = > {
    const
stock = stocks.find(s= > s.symbol == = symbol) | | BASE_STOCKS.find(s= > s.symbol == = symbol);
return acc + ((Number(stock?.price) | | 0) * qty);
}, 0);
};

// --- EDIT
MODAL - --
const
renderEditModal = () = > {
if (!editingUser)
return null;
return (
    < div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm" >
    < Card className="w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto" >
    < div className="flex justify-between items-center mb-6" >
    < h2 className="text-xl font-bold flex items-center gap-2" >
    < Edit2 className="w-5 h-5" / > Edit User: {editingUser.username}
    < / h2 >
    < button onClick={() = > setEditingUser(null)} > < X
className = "w-6 h-6" / > < / button >
                              < / div >

                                  < div
className = "space-y-6" >
            < div >
            < label
className = "block text-sm font-bold mb-2" > Cash
Balance < / label >
            < div
className = "flex items-center gap-2" >
            < DollarSign
className = "w-5 h-5 text-slate-400" / >
            < input
type = "number"
value = {editingUser.cash}
onChange = {(e) = > setEditingUser({...
editingUser, cash: e.target.value})}
className = "w-full p-2 border rounded bg-slate-50 dark:bg-slate-900"
            / >
            < / div >
                < / div >

                    < div >
                    < label
className = "block text-sm font-bold mb-2" > Portfolio
Holdings < / label >
             < div
className = "space-y-2 max-h-60 overflow-y-auto border p-2 rounded bg-slate-50 dark:bg-slate-900" >
            {BASE_STOCKS.map(stock= > {
                const
qty = editingUser.portfolio[stock.symbol] | | 0;
return (
    < div key={stock.symbol} className="flex justify-between items-center p-2 border-b last:border-0" >
    < span className="font-medium text-sm" > {stock.symbol} < / span >
    < div className="flex items-center gap-2" >
    < button
    className="w-8 h-8 bg-slate-200 dark:bg-slate-700 rounded hover:bg-slate-300"
    onClick={() = > {
    const
newP = {...
editingUser.portfolio};
if (qty <= 1) delete newP[stock.symbol];
else newP[stock.symbol] = qty - 1;
setEditingUser({...editingUser, portfolio: newP});
}}
> - < / button >
        < span
className = "w-12 text-center font-mono" > {qty} < / span >
                                                     < button
className = "w-8 h-8 bg-slate-200 dark:bg-slate-700 rounded hover:bg-slate-300"
onClick = {() = > {
    const
newP = {...
editingUser.portfolio};
newP[stock.symbol] = qty + 1;
setEditingUser({...
editingUser, portfolio: newP});
}}
> + < / button >
        < / div >
            < / div >
)
})}
< / div >
    < / div >

        < div
className = "flex justify-end gap-3 pt-4 border-t" >
            < Button
variant = "outline"
onClick = {() = > setEditingUser(null)} > Cancel < / Button >
                                                     < Button
variant = "success"
onClick = {saveUserEdit}
disabled = {isResetting} >
           < Save
className = "w-4 h-4" / > Save
Changes
< / Button >
    < / div >
        < / div >
            < / Card >
                < / div >
);
};

if (!user)
    return (
        < div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 font-sans" >
        < Card className="w-full max-w-md p-8 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-2xl border-0" >
        < div className="text-center mb-8" > < TrendingUp className="w-12 h-12 text-blue-600 mx-auto mb-4" / > < h1 className="text-3xl font-bold text-slate-900 dark:text-white" > Market < span className="text-blue-600" > Sim < / span > < / h1 > < / div >
        < form onSubmit={handleLogin} className="space-y-4" >
        < input type="text" className="w-full px-4 py-3 border rounded-xl dark:bg-slate-800" placeholder="ID (e.g., user1)" value={loginUser} onChange={e = > setLoginUser(e.target.value)} / >
< input
type = "password"
className = "w-full px-4 py-3 border rounded-xl dark:bg-slate-800"
placeholder = "Password (e.g., pass1)"
value = {loginPass}
onChange = {e = > setLoginPass(e.target.value)} / >
{error & & < div
className = "text-rose-500 text-sm font-bold" > {error} < / div >}
< Button
type = "submit"
className = "w-full py-3"
disabled = {!firebaseUser} > {firebaseUser ? 'Access Terminal': 'Connecting...'} < / Button >
                                                                                     < / form >
                                                                                         < / Card >
                                                                                             < / div >
);

return (
    < div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans pb-20" >
    {renderEditModal()}
< header
className = "bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40" >
            < div
className = "max-w-7xl mx-auto px-4 h-16 flex justify-between items-center" >
            < div
className = "flex items-center gap-2" > < TrendingUp
className = "w-5 h-5 text-blue-600" / > < span
className = "font-bold text-xl" > Market < span
className = "text-blue-600" > Sim < / span > < / span > < / div >
                                                            < div
className = "flex items-center gap-4" >
            < div
className = {`px - 3
py - 1
rounded - full
border
text - xs
font - bold
uppercase
flex
items - center
gap - 2 ${
    marketMeta.isOpen ? 'bg-emerald-50 text-emerald-700 border-emerald-200': 'bg-rose-50 text-rose-700 border-rose-200'}`} >
< div
className = {`w - 2
h - 2
rounded - full ${marketMeta.isOpen ? 'bg-emerald-500 animate-pulse': 'bg-rose-500'}`} > < / div > {
    marketMeta.isOpen ? 'Open': 'Closed'}
< / div >
    < div
className = "text-sm font-bold" > {user.username} < / div >
                                                      < Button
variant = "ghost"
onClick = {() = > setUser(null)} className = "!p-2" > < LogOut
className = "w-5 h-5" / > < / Button >
                              < / div >
                                  < / div >
                                      < / header >

                                          {msg & & < div
className = {`fixed
top - 20
right - 4
z - 50
px - 6
py - 4
rounded - xl
shadow - xl
flex
items - center
gap - 3
animate - in slide - in -
from

-right ${msg.type == = 'error' ? 'bg-rose-600 text-white': 'bg-slate-800 text-white'}`} > {msg.text} < / div >}

< main
className = "max-w-7xl mx-auto p-4 md:p-6 space-y-6" >
            {user.role == = 'admin' ? (
    < div className="space-y-6" >
    < div className="grid md:grid-cols-3 gap-6" >
    < Card className="p-6 bg-slate-900 text-white" >
    < div className="flex justify-between items-start mb-8" >
    < div > < div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1" > Status < / div > < div className="text-2xl font-bold" > {marketMeta.isOpen ? 'Active': 'Halted'} < / div > < / div >
    < Activity className="w-6 h-6 text-slate-500" / >
    < / div >
    < Button onClick={toggleMarket} className={`w-full ${marketMeta.isOpen ? 'bg-rose-500 hover:bg-rose-600': 'bg-emerald-500 hover:bg-emerald-600'}`} > {marketMeta.isOpen ? 'Halt Market': 'Resume Market'} < / Button >
    < / Card >
    < Card className="p-6" > < div className="flex justify-between items-start mb-8" > < div > < div className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1" > Data < / div > < div className="text-2xl font-bold" > Reset System < / div > < / div > < RotateCcw className="w-6 h-6 text-slate-300" / > < / div > < Button variant="danger" onClick={adminResetAll} disabled={isResetting} className="w-full" > Factory Reset < / Button > < / Card >
    < Card className="p-6" > < div className="flex justify-between items-start mb-8" > < div > < div className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1" > Stocks < / div > < div className="text-2xl font-bold" > Reset Prices < / div > < / div > < DollarSign className="w-6 h-6 text-slate-300" / > < / div > < Button variant="outline" onClick={adminResetPrices} disabled={isResetting} className="w-full border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100" > Reset Prices < / Button > < / Card >
    < / div >
    < Card className="overflow-hidden border-0 shadow-xl" >
    < div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center" > < h3 className="font-bold text-lg flex items-center gap-2" > < Users className="w-5 h-5 text-blue-500" / > User Database < / h3 > < / div >
    < div className="overflow-x-auto" >
    < table className="w-full text-sm text-left" >
    < thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-900/50" > < tr > < th className="px-6 py-4" > User < / th > < th className="px-6 py-4 text-right" > Cash < / th > < th className="px-6 py-4 text-right" > Equity < / th > < th className="px-6 py-4 text-right" > Actions < / th > < / tr > < / thead >
    < tbody className="divide-y divide-slate-100 dark:divide-slate-800" >
    {Object.keys(usersData).sort((a, b) = > parseInt(a.slice(4)) - parseInt(b.slice(4))).map((uName) = > (
    < tr key={uName} className="bg-white dark:bg-slate-800 hover:bg-slate-50" >
    < td className="px-6 py-4 font-bold" > {uName} < / td >
    < td className="px-6 py-4 text-right font-mono" > {formatINR(usersData[uName].cash)} < / td >
                                                                                             < td
className = "px-6 py-4 text-right font-mono text-blue-600" > {formatINR(getPortfolioValue(uName))} < / td >
                                                                                                       < td
className = "px-6 py-4 text-right" >
            < Button
variant = "outline"
className = "py-1 px-3 text-xs"
onClick = {() = > setEditingUser({username: uName, ...usersData[uName]})} > Edit < / Button >
                                                                                     < / td >
                                                                                         < / tr >
))}
< / tbody >
    < / table >
        < / div >
            < / Card >
                < / div >
): (
    < div className="grid lg:grid-cols-12 gap-6" >
    < div className="lg:col-span-8 space-y-6" >
    < div className="grid grid-cols-1 sm:grid-cols-3 gap-4" >
    {[{label:'Cash', v:usersData[user.username]?.cash, i:Wallet, c:'text-blue-600', bg:'bg-blue-100'}, {label:'Equity', v:getPortfolioValue(user.username), i: Briefcase, c: 'text-purple-600', bg: 'bg-purple-100'}, {
    label: 'Net Worth', v: (usersData[user.username]?.cash | | 0) + getPortfolioValue(user.username), i: Activity,
    c: 'text-emerald-600', bg: 'bg-emerald-100'}].map((s, i) = > (
    < Card key={i} className="p-4 flex items-center gap-4" > < div className={`p-3 rounded-full ${s.bg} ${s.c}`} > < s.i className="w-6 h-6" / > < / div > < div > < div className="text-xs text-slate-500 font-bold uppercase" > {s.label} < / div > < div className="text-lg font-bold" > {formatINR(s.v)} < / div > < / div > < / Card >
))}
< / div >
    < Card
className = "overflow-hidden border-t-4 border-t-blue-500" >
            < div
className = "p-6 border-b border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4" >
            < div > < h2
className = "text-2xl font-bold flex items-center gap-2" > {selectedStock.symbol} < TrendBadge
value = {selectedStock.changePercent}
type = "percent" / > < / h2 > < p
className = "text-slate-500" > {selectedStock.name} < / p > < / div >
                                                                < div
className = "text-right" >
            < div
className = "text-2xl font-mono font-bold" > {formatINR(selectedStock.price)} < / div >
                                                                                  < div
className = "flex gap-2 justify-end mt-1" >
            < TrendBadge
value = {selectedStock.changePercent}
label = "Day" / >
        < TrendBadge
value = {selectedStock.tickPercent}
label = "Tick" / >
        < / div >
            < / div >
                < / div >
                    < div
className = "p-6 bg-slate-50/50 dark:bg-slate-900/50" > < InteractiveChart
data = {stockHistory[selectedStock.symbol]}
color = {selectedStock.change >= 0 ? '#10b981': '#e11d48'} stockName = {selectedStock.symbol}
basePrice = {selectedStock.basePrice} / > < / div >
                                              < div
className = "p-6 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700" > < div
className = "flex items-end gap-4" > < div
className = "w-32" > < label
className = "text-xs font-bold text-slate-500 uppercase mb-2 block" > Quantity < / label > < input
type = "number"
value = {tradeQty}
onChange = {e = > setTradeQty(Math.max(1, parseInt(
    e.target.value) | | 1))} className = "w-full p-3 rounded-lg border bg-slate-50 dark:bg-slate-900 font-mono font-bold text-center text-lg" / > < / div > < Button
onClick = {() = > handleTrade('BUY')} variant = "success"
className = "flex-1 h-12 text-lg"
disabled = {!marketMeta.isOpen} > BUY < / Button > < Button
onClick = {() = > handleTrade('SELL')} variant = "danger"
className = "flex-1 h-12 text-lg"
disabled = {!marketMeta.isOpen} > SELL < / Button > < / div > < / div >
                                                                  < / Card >
                                                                      < Card
className = "overflow-hidden" >
            < div
className = "p-4 bg-slate-50 dark:bg-slate-900 border-b dark:border-slate-800 font-bold text-sm text-slate-500 uppercase" > Market
Watch < / div >
          < div
className = "max-h-80 overflow-y-auto" >
            < table
className = "w-full text-sm text-left" >
            < thead
className = "text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-900 sticky top-0 z-10" > < tr > < th
className = "px-6 py-3" > Stock < / th > < th
className = "px-6 py-3 text-right" > Price < / th > < th
className = "px-6 py-3 text-right" > Tick
Change < / th > < th
className = "px-6 py-3 text-right" > Day
Change < / th > < / tr > < / thead >
                             < tbody
className = "divide-y divide-slate-100 dark:divide-slate-800" > {stocks.map(s= > (
    < tr key={s.symbol} onClick={() = > setSelectedStockSymbol(s.symbol)} className = {`cursor - pointer
hover: bg - slate - 50
dark: hover:bg - slate - 800
transition - colors ${selectedStockSymbol == = s.symbol ? 'bg-blue-50 dark:bg-blue-900/20': ''}`} >
< td
className = "px-6 py-3 font-bold" > {s.symbol} < / td > < td
className = "px-6 py-3 text-right font-mono" > {formatINR(s.price)} < / td >
                                                                        < td
className = "px-6 py-3 text-right" > < TrendBadge
value = {s.tickPercent} / > < / td >
                                < td
className = "px-6 py-3 text-right" > < TrendBadge
value = {s.changePercent} / > < / td >
                                  < / tr >
))} < / tbody >
        < / table >
            < / div >
                < / Card >
                    < / div >
                        < div
className = "lg:col-span-4" >
            < Card
className = "h-full flex flex-col" >
            < div
className = "p-4 border-b font-bold bg-slate-50 dark:bg-slate-900" > Your
Portfolio < / div >
              < div
className = "flex-1 overflow-y-auto p-2 space-y-2" >
            {!usersData[user.username] | | Object.keys(usersData[user.username].portfolio).length == = 0 ? (
    < div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60" > < LayoutDashboard className="w-12 h-12 mb-2" / > < p > No positions open < / p > < / div >): (
                                                                                                                                                                                                    Object.entries(
                                                                                                                                                                                                        usersData[
                                                                                                                                                                                                            user.username].portfolio).map(
                                                                                                                                                                                                        (
                                                                                                                                                                                                        [
                                                                                                                                                                                                            symbol,
                                                                                                                                                                                                            qty])
                                                                                                                                                                                                    = > {
                                                                                                                                                                                                    const stock = stocks.find(s = > s.symbol == = symbol) | | BASE_STOCKS.find(
    s= > s.symbol == = symbol);
const
val = (Number(stock.price) | | 0) * qty;
return (< div key={symbol} onClick={() = > setSelectedStockSymbol(
    symbol)} className = "p-4 rounded-lg border bg-slate-50 dark:bg-slate-900 cursor-pointer hover:border-blue-400 transition-colors" > < div
className = "flex justify-between mb-2" > < div > < div
className = "font-bold" > {symbol} < / div > < div
className = "text-xs text-slate-500" > {qty}
Shares < / div > < / div > < div
className = "text-right" > < div
className = "font-bold font-mono" > {formatINR(val)} < / div > < TrendBadge
value = {stock.changePercent} / > < / div > < / div > < div
className = "flex gap-2" > < button
className = "flex-1 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded hover:bg-blue-200"
onClick = {(e) = > {e.stopPropagation();
setSelectedStockSymbol(symbol);
setTradeQty(1);}} > ADD < / button > < button
className = "flex-1 py-1 bg-rose-100 text-rose-700 text-xs font-bold rounded hover:bg-rose-200"
onClick = {(e) = > {e.stopPropagation();
setSelectedStockSymbol(symbol);
setTradeQty(qty);}} > CLOSE < / button > < / div > < / div >)
}))}
< / div >
    < / Card >
        < / div >
            < / div >
)}
< / main >
    < / div >
);
}