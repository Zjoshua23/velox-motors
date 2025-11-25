import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, useParams, Navigate, Outlet } from 'react-router-dom';
import { ShoppingCart, User as UserIcon, Menu, X, Plus, Trash2, Box, BarChart3, MessageSquare, LogOut, Check, Search, ArrowRight, Upload, Eye, XCircle, Loader2 } from 'lucide-react';
import { MOCK_VEHICLES, MOCK_ORDERS } from './constants';
import { Vehicle, CartItem, User, Order, VehicleType, ChatMessage } from './types';
import { sendMessageToAssistant, generateMarketingCopy } from './services/geminiService';

// --- Context ---

interface AppContextType {
  user: User | null;
  vehicles: Vehicle[];
  cart: CartItem[];
  orders: Order[];
  comparisonList: Vehicle[];
  isLoading: boolean;
  login: (role: 'admin' | 'customer') => void;
  signup: (name: string, email: string) => void;
  logout: () => void;
  addToCart: (vehicle: Vehicle) => void;
  removeFromCart: (vehicleId: string) => void;
  updateCartQuantity: (vehicleId: string, delta: number) => void;
  clearCart: () => void;
  placeOrder: () => void;
  addVehicle: (vehicle: Vehicle) => void;
  removeVehicle: (id: string) => void;
  addToCompare: (vehicle: Vehicle) => void;
  removeFromCompare: (vehicleId: string) => void;
  isInCompare: (vehicleId: string) => boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within an AppProvider');
  return context;
};

const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  // Initialize as empty to simulate waiting for fetch
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [comparisonList, setComparisonList] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Simulate initial data fetching
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      setVehicles(MOCK_VEHICLES);
      setOrders(MOCK_ORDERS);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  const login = (role: 'admin' | 'customer') => {
    setUser({
      id: role === 'admin' ? 'admin1' : 'user1',
      name: role === 'admin' ? 'Admin User' : 'John Doe',
      email: role === 'admin' ? 'admin@velox.com' : 'john@example.com',
      role: role
    });
  };

  const signup = (name: string, email: string) => {
    setUser({
      id: `u${Date.now()}`,
      name,
      email,
      role: 'customer'
    });
  };

  const logout = () => {
    setUser(null);
    setCart([]);
    setComparisonList([]);
  };

  const addToCart = (vehicle: Vehicle) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === vehicle.id);
      if (existing) {
        return prev.map(item => item.id === vehicle.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...vehicle, quantity: 1 }];
    });
  };

  const removeFromCart = (vehicleId: string) => {
    setCart(prev => prev.filter(item => item.id !== vehicleId));
  };

  const updateCartQuantity = (vehicleId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === vehicleId) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }));
  };

  const clearCart = () => setCart([]);

  const placeOrder = () => {
    if (!user) return;
    const newOrder: Order = {
      id: `o${Date.now()}`,
      userId: user.id,
      date: new Date().toISOString().split('T')[0],
      items: [...cart],
      total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
      status: 'pending'
    };
    setOrders(prev => [newOrder, ...prev]);
    clearCart();
  };

  const addVehicle = (vehicle: Vehicle) => {
    setVehicles(prev => [...prev, vehicle]);
  };

  const removeVehicle = (id: string) => {
    setVehicles(prev => prev.filter(v => v.id !== id));
  };

  const addToCompare = (vehicle: Vehicle) => {
    if (comparisonList.length >= 3) {
      alert("You can compare up to 3 vehicles.");
      return;
    }
    if (!comparisonList.find(v => v.id === vehicle.id)) {
      setComparisonList(prev => [...prev, vehicle]);
    }
  };

  const removeFromCompare = (vehicleId: string) => {
    setComparisonList(prev => prev.filter(v => v.id !== vehicleId));
  };

  const isInCompare = (vehicleId: string) => {
    return comparisonList.some(v => v.id === vehicleId);
  };

  return (
    <AppContext.Provider value={{ 
      user, vehicles, cart, orders, comparisonList, isLoading,
      login, signup, logout, addToCart, removeFromCart, updateCartQuantity, clearCart, placeOrder, addVehicle, removeVehicle,
      addToCompare, removeFromCompare, isInCompare
    }}>
      {children}
    </AppContext.Provider>
  );
};

// --- Components ---

// Loading Skeletons
const Skeleton = ({ className }: { className?: string }) => (
  <div className={`animate-pulse bg-slate-200 rounded ${className}`} />
);

const VehicleCardSkeleton = () => (
  <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 h-full">
    <div className="h-64 bg-slate-200 animate-pulse" />
    <div className="p-6 space-y-4">
      <div className="flex justify-between items-start">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-8 w-24" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Skeleton className="h-14 w-full rounded-lg" />
        <Skeleton className="h-14 w-full rounded-lg" />
      </div>
      <div className="flex space-x-3 pt-2">
        <Skeleton className="h-12 flex-1 rounded-xl" />
        <Skeleton className="h-12 w-16 rounded-xl" />
      </div>
    </div>
  </div>
);

const TableRowSkeleton: React.FC<{ cols?: number }> = ({ cols = 5 }) => (
  <tr>
    {Array.from({ length: cols }).map((_, i) => (
      <td key={i} className="p-4">
        <Skeleton className="h-6 w-full max-w-[150px]" />
      </td>
    ))}
  </tr>
);

const OrderCardSkeleton = () => (
  <div className="border border-gray-200 rounded-xl p-6 space-y-6">
    <div className="flex justify-between">
      <div className="space-y-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-24" />
      </div>
      <Skeleton className="h-6 w-20 rounded-full" />
    </div>
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <Skeleton className="h-10 w-16 rounded" />
          <div className="space-y-1">
             <Skeleton className="h-4 w-40" />
             <Skeleton className="h-3 w-12" />
          </div>
        </div>
        <Skeleton className="h-4 w-20" />
      </div>
    </div>
    <div className="flex justify-between pt-4 border-t border-gray-100">
      <Skeleton className="h-5 w-16" />
      <Skeleton className="h-7 w-24" />
    </div>
  </div>
);

const Layout = () => {
  const { user, cart, logout, comparisonList } = useAppContext();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-800">
      <nav className="bg-primary text-white sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="text-2xl font-bold tracking-tighter italic bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">VELOX</Link>
            
            <div className="hidden md:flex items-center space-x-8">
              <Link to="/catalog" className="hover:text-blue-300 transition">Vehicles</Link>
              <Link to="/compare" className="hover:text-blue-300 transition relative">
                Compare
                {comparisonList.length > 0 && (
                  <span className="absolute -top-2 -right-3 bg-blue-500 text-xs rounded-full h-5 w-5 flex items-center justify-center">{comparisonList.length}</span>
                )}
              </Link>
              {user?.role === 'admin' && <Link to="/admin" className="hover:text-blue-300 transition">Dashboard</Link>}
              {user?.role === 'customer' && <Link to="/customer" className="hover:text-blue-300 transition">My Orders</Link>}
            </div>

            <div className="hidden md:flex items-center space-x-6">
              <Link to="/cart" className="relative hover:text-blue-300 transition">
                <ShoppingCart className="w-6 h-6" />
                {cart.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-danger text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {cart.reduce((a, b) => a + b.quantity, 0)}
                  </span>
                )}
              </Link>
              {user ? (
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-slate-300">Hi, {user.name.split(' ')[0]}</span>
                  <button onClick={() => { logout(); navigate('/'); }} className="p-2 hover:bg-slate-800 rounded-full transition">
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <Link to="/login" className="flex items-center space-x-1 hover:text-blue-300 transition">
                  <UserIcon className="w-5 h-5" />
                  <span>Login</span>
                </Link>
              )}
            </div>

            <div className="md:hidden">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2">
                {isMenuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-secondary px-4 pt-2 pb-4 space-y-2 border-t border-slate-700">
            <Link to="/catalog" className="block py-2 hover:text-blue-300">Vehicles</Link>
            <Link to="/compare" className="block py-2 hover:text-blue-300">Compare ({comparisonList.length})</Link>
            <Link to="/cart" className="block py-2 hover:text-blue-300">Cart ({cart.length})</Link>
            {user ? (
              <>
                 {user.role === 'admin' && <Link to="/admin" className="block py-2 hover:text-blue-300">Admin Dashboard</Link>}
                 {user.role === 'customer' && <Link to="/customer" className="block py-2 hover:text-blue-300">My Orders</Link>}
                 <button onClick={() => { logout(); navigate('/'); }} className="block w-full text-left py-2 hover:text-danger">Logout</button>
              </>
            ) : (
              <Link to="/login" className="block py-2 hover:text-blue-300">Login</Link>
            )}
          </div>
        )}
      </nav>
      
      <main className="flex-grow bg-gray-50">
        <Outlet />
      </main>

      <footer className="bg-primary text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-white text-xl font-bold mb-4">VELOX</h3>
            <p className="text-sm">Redefining electric mobility with performance, luxury, and sustainability.</p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Vehicles</h4>
            <ul className="space-y-2 text-sm">
              <li>Model S</li>
              <li>Terra SUV</li>
              <li>Cyber Truck</li>
              <li>GT Sports</li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              <li>About Us</li>
              <li>Careers</li>
              <li>Investors</li>
              <li>Contact</li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Connect</h4>
            <div className="flex space-x-4">
              {/* Social placeholders */}
              <div className="w-8 h-8 bg-slate-700 rounded-full"></div>
              <div className="w-8 h-8 bg-slate-700 rounded-full"></div>
              <div className="w-8 h-8 bg-slate-700 rounded-full"></div>
            </div>
          </div>
        </div>
      </footer>
      <ChatWidget />
    </div>
  );
};

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Hello! I am the Velox AI assistant. How can I help you find your dream car today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const response = await sendMessageToAssistant(userMsg);
      setMessages(prev => [...prev, { role: 'model', text: response }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: "I'm having trouble connecting right now." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-40">
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="bg-accent hover:bg-blue-600 text-white p-4 rounded-full shadow-xl transition-transform hover:scale-105 flex items-center justify-center"
        >
          <MessageSquare className="w-6 h-6" />
        </button>
      )}

      {isOpen && (
        <div className="bg-white rounded-2xl shadow-2xl w-80 md:w-96 flex flex-col overflow-hidden border border-gray-200" style={{ height: '500px' }}>
          <div className="bg-primary p-4 flex justify-between items-center text-white">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="font-semibold">Velox AI Assistant</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:text-gray-300">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl p-3 text-sm ${
                  msg.role === 'user' 
                    ? 'bg-accent text-white rounded-br-none' 
                    : 'bg-white text-slate-800 border border-gray-200 rounded-bl-none shadow-sm'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-none p-3 shadow-sm">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 bg-white border-t border-gray-100">
            <div className="flex space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask about range, speed..."
                className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <button 
                onClick={handleSend}
                disabled={isLoading}
                className="bg-primary hover:bg-slate-700 text-white p-2 rounded-full transition disabled:opacity-50"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Pages ---

const HomePage = () => {
  return (
    <div className="animate-in fade-in duration-700">
      {/* Hero Section */}
      <div className="relative h-[80vh] w-full overflow-hidden">
        <div className="absolute inset-0 bg-black/40 z-10" />
        <img 
          src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80&w=1920" 
          alt="Hero" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center text-white px-4">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">The Future is Electric</h1>
          <p className="text-xl md:text-2xl mb-8 max-w-2xl font-light text-gray-200">Experience unmatched performance, zero emissions, and cutting-edge technology.</p>
          <div className="flex space-x-4">
            <Link to="/catalog" className="bg-accent hover:bg-blue-600 text-white px-8 py-3 rounded-full font-semibold transition transform hover:scale-105">
              View Models
            </Link>
            <Link to="/compare" className="bg-transparent border-2 border-white hover:bg-white/10 text-white px-8 py-3 rounded-full font-semibold transition">
              Compare
            </Link>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-7xl mx-auto px-4 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-primary mb-4">Why Velox?</h2>
          <p className="text-slate-600">Engineering that pushes the boundaries of physics.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-12">
          <div className="text-center p-6 rounded-2xl hover:bg-white hover:shadow-xl transition duration-300">
            <div className="w-16 h-16 bg-blue-100 text-accent rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Box className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Longest Range</h3>
            <p className="text-slate-500">Go further than ever before with our next-gen battery technology offering up to 500 miles.</p>
          </div>
          <div className="text-center p-6 rounded-2xl hover:bg-white hover:shadow-xl transition duration-300">
            <div className="w-16 h-16 bg-blue-100 text-accent rounded-2xl flex items-center justify-center mx-auto mb-6">
              <BarChart3 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Autopilot</h3>
            <p className="text-slate-500">Advanced AI-driven safety and convenience features that make driving safer and easier.</p>
          </div>
          <div className="text-center p-6 rounded-2xl hover:bg-white hover:shadow-xl transition duration-300">
            <div className="w-16 h-16 bg-blue-100 text-accent rounded-2xl flex items-center justify-center mx-auto mb-6">
              <UserIcon className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Premium Comfort</h3>
            <p className="text-slate-500">Immersive interiors designed around the driver, featuring sustainable luxury materials.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const CatalogPage = () => {
  const { vehicles, addToCart, addToCompare, isInCompare, comparisonList, isLoading } = useAppContext();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<VehicleType | 'All'>('All');

  const filteredVehicles = filter === 'All' 
    ? vehicles 
    : vehicles.filter(v => v.type === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-center mb-12">
        <h1 className="text-4xl font-bold text-primary mb-4 md:mb-0">Our Fleet</h1>
        <div className="flex space-x-2 overflow-x-auto pb-2">
          {['All', ...Object.values(VehicleType)].map(type => (
            <button
              key={type}
              onClick={() => setFilter(type as VehicleType | 'All')}
              className={`px-6 py-2 rounded-full whitespace-nowrap transition ${
                filter === type 
                  ? 'bg-primary text-white' 
                  : 'bg-white text-slate-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {isLoading ? (
          // Render 6 skeletons while loading
          Array.from({ length: 6 }).map((_, i) => <VehicleCardSkeleton key={i} />)
        ) : (
          filteredVehicles.map(vehicle => (
            <div key={vehicle.id} className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition duration-300 group">
              <div className="relative h-64 overflow-hidden">
                <img 
                  src={vehicle.imageUrl} 
                  alt={vehicle.name} 
                  className="w-full h-full object-cover transition duration-700 group-hover:scale-110"
                />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-primary">
                  {vehicle.type}
                </div>
              </div>
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-2xl font-bold text-primary">{vehicle.name}</h3>
                  <span className="text-xl font-semibold text-accent">${vehicle.price.toLocaleString()}</span>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-6 text-sm text-slate-500">
                  <div className="bg-slate-50 p-2 rounded-lg text-center">
                    <span className="block font-bold text-slate-900">{vehicle.range} mi</span>
                    <span>Range</span>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-lg text-center">
                    <span className="block font-bold text-slate-900">{vehicle.acceleration}s</span>
                    <span>0-60 mph</span>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <button 
                    onClick={() => addToCart(vehicle)}
                    className="flex-1 bg-primary hover:bg-slate-800 text-white py-3 rounded-xl font-semibold transition flex items-center justify-center space-x-2"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    <span>Add to Order</span>
                  </button>
                  <button 
                    onClick={() => addToCompare(vehicle)}
                    disabled={isInCompare(vehicle.id)}
                    className={`px-4 py-3 rounded-xl font-semibold transition border ${
                      isInCompare(vehicle.id)
                        ? 'bg-green-50 border-green-200 text-green-600 cursor-default'
                        : 'border-gray-200 hover:border-accent hover:text-accent text-slate-600'
                    }`}
                  >
                    {isInCompare(vehicle.id) ? <Check className="w-5 h-5" /> : <BarChart3 className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Compare Floating Bar */}
      {comparisonList.length > 0 && (
        <div className="fixed bottom-24 left-1/2 transform -translate-x-1/2 bg-white shadow-2xl rounded-full px-6 py-3 z-30 flex items-center space-x-6 border border-gray-200 animate-in slide-in-from-bottom-10">
          <span className="text-sm font-semibold text-slate-600">{comparisonList.length} vehicles selected</span>
          <button 
            onClick={() => navigate('/compare')}
            className="bg-accent text-white px-4 py-2 rounded-full text-sm font-bold hover:bg-blue-600 transition"
          >
            Compare Now
          </button>
        </div>
      )}
    </div>
  );
};

const ComparisonPage = () => {
  const { comparisonList, removeFromCompare, addToCart } = useAppContext();

  if (comparisonList.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <BarChart3 className="w-16 h-16 text-slate-300 mb-6" />
        <h2 className="text-2xl font-bold text-primary mb-2">No Vehicles to Compare</h2>
        <p className="text-slate-500 mb-8">Select vehicles from the catalog to see how they stack up.</p>
        <Link to="/catalog" className="bg-primary text-white px-6 py-3 rounded-full hover:bg-slate-800 transition">
          Go to Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-primary mb-8">Vehicle Comparison</h1>
      <div className="overflow-x-auto pb-6">
        <table className="w-full min-w-[800px] border-collapse">
          <thead>
            <tr>
              <th className="p-4 text-left w-48 bg-gray-50 rounded-tl-xl"></th>
              {comparisonList.map(vehicle => (
                <th key={vehicle.id} className="p-4 w-64">
                  <div className="relative">
                    <button 
                      onClick={() => removeFromCompare(vehicle.id)}
                      className="absolute -top-2 -right-2 bg-gray-200 hover:bg-danger hover:text-white rounded-full p-1 transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <img src={vehicle.imageUrl} alt={vehicle.name} className="w-full h-32 object-cover rounded-xl mb-4 shadow-sm" />
                    <h3 className="text-xl font-bold text-primary">{vehicle.name}</h3>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            <tr>
              <td className="p-4 font-semibold text-slate-500 bg-gray-50">Price</td>
              {comparisonList.map(v => (
                <td key={v.id} className="p-4 text-center font-bold text-lg text-slate-800">${v.price.toLocaleString()}</td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-semibold text-slate-500 bg-gray-50">Type</td>
              {comparisonList.map(v => (
                <td key={v.id} className="p-4 text-center">{v.type}</td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-semibold text-slate-500 bg-gray-50">Range</td>
              {comparisonList.map(v => (
                <td key={v.id} className="p-4 text-center">{v.range} miles</td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-semibold text-slate-500 bg-gray-50">Acceleration (0-60)</td>
              {comparisonList.map(v => (
                <td key={v.id} className="p-4 text-center">{v.acceleration}s</td>
              ))}
            </tr>
             <tr>
              <td className="p-4 font-semibold text-slate-500 bg-gray-50 align-top">Features</td>
              {comparisonList.map(v => (
                <td key={v.id} className="p-4 text-center align-top">
                  <ul className="text-sm text-slate-600 space-y-1">
                    {v.features.map(f => <li key={f}>{f}</li>)}
                  </ul>
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 bg-gray-50 rounded-bl-xl"></td>
              {comparisonList.map(v => (
                <td key={v.id} className="p-4 text-center">
                  <button 
                    onClick={() => addToCart(v)}
                    className="w-full bg-primary text-white py-2 rounded-lg hover:bg-slate-800 transition text-sm font-semibold"
                  >
                    Add to Cart
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

const CartPage = () => {
  const { cart, removeFromCart, updateCartQuantity, clearCart } = useAppContext();
  const navigate = useNavigate();

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  if (cart.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <ShoppingCart className="w-16 h-16 text-slate-300 mb-6" />
        <h2 className="text-2xl font-bold text-primary mb-2">Your cart is empty</h2>
        <p className="text-slate-500 mb-8">Looks like you haven't made your choice yet.</p>
        <Link to="/catalog" className="bg-primary text-white px-6 py-3 rounded-full hover:bg-slate-800 transition">
          Browse Vehicles
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-primary mb-8">Your Order</h1>
      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-6">
          {cart.map(item => (
            <div key={item.id} className="flex flex-col sm:flex-row bg-white rounded-2xl p-6 shadow-sm border border-gray-100 items-center gap-6">
              <img src={item.imageUrl} alt={item.name} className="w-full sm:w-48 h-32 object-cover rounded-xl" />
              <div className="flex-1 text-center sm:text-left">
                <h3 className="text-xl font-bold text-primary">{item.name}</h3>
                <p className="text-slate-500 text-sm mb-2">{item.type} | {item.range} mi Range</p>
                <div className="font-semibold text-lg text-accent">${item.price.toLocaleString()}</div>
              </div>
              <div className="flex items-center space-x-4">
                 <div className="flex items-center bg-gray-100 rounded-lg">
                    <button 
                      onClick={() => updateCartQuantity(item.id, -1)}
                      className="p-2 hover:bg-gray-200 rounded-l-lg transition"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-medium">{item.quantity}</span>
                    <button 
                      onClick={() => updateCartQuantity(item.id, 1)}
                      className="p-2 hover:bg-gray-200 rounded-r-lg transition"
                    >
                      +
                    </button>
                 </div>
                <button 
                  onClick={() => removeFromCart(item.id)}
                  className="p-2 text-gray-400 hover:text-danger transition"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
          <button onClick={clearCart} className="text-sm text-danger hover:underline">Clear Cart</button>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 h-fit">
          <h3 className="text-xl font-bold text-primary mb-6">Order Summary</h3>
          <div className="space-y-4 mb-8">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>${subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Estimated Tax</span>
              <span>${(subtotal * 0.08).toLocaleString()}</span>
            </div>
             <div className="flex justify-between text-slate-600">
              <span>Destination Fee</span>
              <span>$1,200</span>
            </div>
            <div className="border-t border-gray-100 pt-4 flex justify-between font-bold text-xl text-primary">
              <span>Total</span>
              <span>${(subtotal * 1.08 + 1200).toLocaleString()}</span>
            </div>
          </div>
          <button 
            onClick={() => navigate('/checkout')}
            className="w-full bg-accent hover:bg-blue-600 text-white py-4 rounded-xl font-bold transition shadow-lg shadow-blue-200"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

const CheckoutPage = () => {
  const { placeOrder, cart } = useAppContext();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      placeOrder();
      setLoading(false);
      navigate('/customer');
    }, 2000);
  };

  if (cart.length === 0) return <Navigate to="/cart" />;

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">
        <h2 className="text-3xl font-bold text-primary mb-8 text-center">Secure Checkout</h2>
        <form onSubmit={handleCheckout} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">First Name</label>
              <input required type="text" className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-accent focus:outline-none" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Last Name</label>
              <input required type="text" className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-accent focus:outline-none" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Email Address</label>
            <input required type="email" className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-accent focus:outline-none" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Shipping Address</label>
            <input required type="text" className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-accent focus:outline-none" />
          </div>
          <div className="pt-6">
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-primary hover:bg-slate-800 text-white py-4 rounded-xl font-bold transition flex items-center justify-center space-x-2 disabled:opacity-70"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Processing...</span>
                </>
              ) : (
                <span>Confirm Order</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const LoginPage = () => {
  const { login } = useAppContext();
  const navigate = useNavigate();

  const handleLogin = (role: 'admin' | 'customer') => {
    login(role);
    navigate(role === 'admin' ? '/admin' : '/catalog');
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 md:p-12 max-w-md w-full text-center">
        <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <UserIcon className="w-10 h-10 text-accent" />
        </div>
        <h2 className="text-3xl font-bold text-primary mb-2">Welcome Back</h2>
        <p className="text-slate-500 mb-8">Select a role to simulate login</p>
        
        <div className="space-y-4">
          <button 
            onClick={() => handleLogin('customer')}
            className="w-full bg-white border-2 border-gray-200 hover:border-accent hover:text-accent text-slate-700 py-4 rounded-xl font-semibold transition flex items-center justify-center"
          >
            Customer Login
          </button>
          <button 
            onClick={() => handleLogin('admin')}
            className="w-full bg-primary text-white hover:bg-slate-800 py-4 rounded-xl font-semibold transition flex items-center justify-center"
          >
            Admin Portal
          </button>
        </div>
        
        <div className="mt-8 text-sm text-slate-500">
          Don't have an account? <Link to="/signup" className="text-accent hover:underline font-semibold">Sign up</Link>
        </div>
      </div>
    </div>
  );
};

const SignupPage = () => {
  const { signup } = useAppContext();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    setLoading(true);
    // Simulate API delay
    setTimeout(() => {
      signup(formData.name, formData.email);
      setLoading(false);
      navigate('/catalog');
    }, 1500);
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 md:p-12 max-w-md w-full">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-primary mb-2">Create Account</h2>
          <p className="text-slate-500">Join Velox and experience the future.</p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Full Name</label>
            <input 
              required 
              type="text" 
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-accent focus:outline-none"
              placeholder="John Doe"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Email Address</label>
            <input 
              required 
              type="email" 
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-accent focus:outline-none"
              placeholder="john@example.com"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Password</label>
            <input 
              required 
              type="password" 
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-accent focus:outline-none"
              placeholder="••••••••"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Confirm Password</label>
            <input 
              required 
              type="password" 
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-accent focus:outline-none"
              placeholder="••••••••"
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-primary hover:bg-slate-800 text-white py-4 rounded-xl font-bold transition flex items-center justify-center mt-6 disabled:opacity-70"
          >
             {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                  <span>Creating Account...</span>
                </>
              ) : (
                <span>Sign Up</span>
              )}
          </button>
        </form>
        
        <div className="mt-8 text-center text-sm text-slate-500">
          Already have an account? <Link to="/login" className="text-accent hover:underline font-semibold">Log in</Link>
        </div>
      </div>
    </div>
  );
};

const AdminPage = () => {
  const { vehicles, orders, addVehicle, removeVehicle, isLoading } = useAppContext();
  const [activeTab, setActiveTab] = useState<'inventory' | 'orders'>('inventory');
  
  // Inventory State
  const [newCar, setNewCar] = useState<Partial<Vehicle>>({ type: VehicleType.SEDAN, features: [] });
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Orders State
  const [orderSort, setOrderSort] = useState<'newest' | 'oldest'>('newest');
  const [orderFilter, setOrderFilter] = useState<'all' | 'pending' | 'processing' | 'delivered'>('all');

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewCar({ ...newCar, imageUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateCopy = async () => {
    if (!newCar.name) return alert('Please enter a vehicle name first');
    setIsGenerating(true);
    const copy = await generateMarketingCopy(newCar);
    setNewCar(prev => ({ ...prev, description: copy }));
    setIsGenerating(false);
  };

  const handleAddVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCar.name || !newCar.price || !newCar.imageUrl) return;
    
    addVehicle({
      id: `v${Date.now()}`,
      name: newCar.name,
      type: newCar.type || VehicleType.SEDAN,
      price: Number(newCar.price),
      range: Number(newCar.range) || 300,
      acceleration: Number(newCar.acceleration) || 4.0,
      imageUrl: newCar.imageUrl,
      description: newCar.description || '',
      features: newCar.features || []
    } as Vehicle);
    
    setNewCar({ type: VehicleType.SEDAN, features: [] });
    alert('Vehicle added successfully');
  };

  // Filtered/Sorted Orders
  const processedOrders = orders
    .filter(o => orderFilter === 'all' ? true : o.status === orderFilter)
    .sort((a, b) => {
       const dateA = new Date(a.date).getTime();
       const dateB = new Date(b.date).getTime();
       return orderSort === 'newest' ? dateB - dateA : dateA - dateB;
    });

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-primary">Admin Dashboard</h1>
        <div className="flex bg-white p-1 rounded-lg border border-gray-200">
          <button 
            onClick={() => setActiveTab('inventory')}
            className={`px-4 py-2 rounded-md transition ${activeTab === 'inventory' ? 'bg-primary text-white' : 'text-slate-600 hover:bg-gray-50'}`}
          >
            Inventory
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-md transition ${activeTab === 'orders' ? 'bg-primary text-white' : 'text-slate-600 hover:bg-gray-50'}`}
          >
            Orders
          </button>
        </div>
      </div>

      {activeTab === 'inventory' ? (
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Add Vehicle Form */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 h-fit">
            <h2 className="text-xl font-bold text-primary mb-6">Add New Vehicle</h2>
            <form onSubmit={handleAddVehicle} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Vehicle Name</label>
                <input 
                  value={newCar.name || ''}
                  onChange={e => setNewCar({...newCar, name: e.target.value})}
                  className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-accent"
                  placeholder="e.g. Velox X"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                  <select 
                    value={newCar.type}
                    onChange={e => setNewCar({...newCar, type: e.target.value as VehicleType})}
                    className="w-full border rounded-lg p-2"
                  >
                    {Object.values(VehicleType).map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Price</label>
                  <input 
                    type="number"
                    value={newCar.price || ''}
                    onChange={e => setNewCar({...newCar, price: Number(e.target.value)})}
                    className="w-full border rounded-lg p-2"
                    placeholder="$$$"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Range (mi)</label>
                  <input 
                    type="number"
                    value={newCar.range || ''}
                    onChange={e => setNewCar({...newCar, range: Number(e.target.value)})}
                    className="w-full border rounded-lg p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">0-60 (s)</label>
                  <input 
                    type="number" step="0.1"
                    value={newCar.acceleration || ''}
                    onChange={e => setNewCar({...newCar, acceleration: Number(e.target.value)})}
                    className="w-full border rounded-lg p-2"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Vehicle Image</label>
                <div className="flex items-center space-x-2">
                  <label className="flex-1 cursor-pointer bg-gray-50 hover:bg-gray-100 border border-dashed border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center transition">
                    <Upload className="w-6 h-6 text-gray-400 mb-2" />
                    <span className="text-xs text-gray-500">Click to upload image</span>
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                  </label>
                </div>
                {newCar.imageUrl && (
                  <div className="mt-4 relative group rounded-lg overflow-hidden border border-gray-200">
                    <img src={newCar.imageUrl} alt="Preview" className="w-full h-32 object-cover" />
                    <button 
                      type="button"
                      onClick={() => setNewCar({...newCar, imageUrl: undefined})}
                      className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">AI Description</label>
                <div className="flex gap-2">
                  <textarea 
                    value={newCar.description || ''}
                    onChange={e => setNewCar({...newCar, description: e.target.value})}
                    className="w-full border rounded-lg p-2 text-sm"
                    rows={3}
                  />
                  <button 
                    type="button"
                    onClick={handleGenerateCopy}
                    disabled={isGenerating}
                    className="bg-purple-100 text-purple-600 p-2 rounded-lg hover:bg-purple-200 transition"
                    title="Generate with AI"
                  >
                    {isGenerating ? <div className="animate-spin w-5 h-5 border-2 border-current border-t-transparent rounded-full" /> : <Box className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button type="submit" className="w-full bg-primary text-white py-3 rounded-lg font-bold hover:bg-slate-800 transition flex items-center justify-center gap-2">
                <Plus className="w-5 h-5" /> Add Vehicle
              </button>
            </form>
          </div>

          {/* Vehicle List */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-bold text-primary mb-6">Current Inventory</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 text-slate-600 text-sm">
                  <tr>
                    <th className="p-3 text-left rounded-l-lg">Image</th>
                    <th className="p-3 text-left">Name</th>
                    <th className="p-3 text-left">Type</th>
                    <th className="p-3 text-left">Range</th>
                    <th className="p-3 text-left">Accel</th>
                    <th className="p-3 text-right">Price</th>
                    <th className="p-3 text-center rounded-r-lg">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => <TableRowSkeleton key={i} cols={7} />)
                  ) : (
                    vehicles.map(v => (
                      <tr key={v.id} className="hover:bg-gray-50 transition">
                        <td className="p-3">
                           <button onClick={() => setPreviewImage(v.imageUrl)} className="group relative">
                            <img src={v.imageUrl} alt={v.name} className="w-12 h-12 rounded-lg object-cover" />
                            <div className="absolute inset-0 bg-black/20 rounded-lg opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                              <Eye className="w-4 h-4 text-white" />
                            </div>
                          </button>
                        </td>
                        <td className="p-3 font-medium">{v.name}</td>
                        <td className="p-3 text-sm text-slate-500">{v.type}</td>
                        <td className="p-3 text-sm text-slate-500">{v.range} mi</td>
                        <td className="p-3 text-sm text-slate-500">{v.acceleration}s</td>
                        <td className="p-3 text-right font-medium">${v.price.toLocaleString()}</td>
                        <td className="p-3 text-center">
                          <button onClick={() => removeVehicle(v.id)} className="text-red-400 hover:text-red-600 p-2">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
             <h2 className="text-xl font-bold text-primary">Order Management</h2>
             <div className="flex gap-4">
               <select 
                value={orderFilter} 
                onChange={(e) => setOrderFilter(e.target.value as any)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
               >
                 <option value="all">All Status</option>
                 <option value="pending">Pending</option>
                 <option value="processing">Processing</option>
                 <option value="delivered">Delivered</option>
               </select>
               <select 
                value={orderSort} 
                onChange={(e) => setOrderSort(e.target.value as any)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
               >
                 <option value="newest">Newest First</option>
                 <option value="oldest">Oldest First</option>
               </select>
             </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 text-slate-600 text-sm">
                <tr>
                  <th className="p-4 text-left rounded-l-lg">Order ID</th>
                  <th className="p-4 text-left">Customer</th>
                  <th className="p-4 text-left">Date</th>
                  <th className="p-4 text-left">Status</th>
                  <th className="p-4 text-left">Items</th>
                  <th className="p-4 text-right rounded-r-lg">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => <TableRowSkeleton key={i} cols={6} />)
                ) : (
                  processedOrders.map(order => (
                    <tr key={order.id} className="hover:bg-gray-50 transition">
                      <td className="p-4 font-mono text-sm">{order.id}</td>
                      <td className="p-4 text-sm">{order.userId === 'user1' ? 'John Doe' : order.userId}</td>
                      <td className="p-4 text-sm text-slate-500">{order.date}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                          ${order.status === 'delivered' ? 'bg-green-100 text-green-800' : 
                            order.status === 'processing' ? 'bg-blue-100 text-blue-800' : 
                            'bg-yellow-100 text-yellow-800'}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="p-4 text-sm">
                        {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                      </td>
                      <td className="p-4 text-right font-bold text-slate-700">${order.total.toLocaleString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            {!isLoading && processedOrders.length === 0 && (
              <div className="text-center py-12 text-slate-400">No orders found matching your filters.</div>
            )}
          </div>
        </div>
      )}

      {/* Image Preview Modal */}
      {previewImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setPreviewImage(null)}>
          <div className="relative max-w-4xl max-h-[90vh] w-full">
            <button 
              onClick={() => setPreviewImage(null)}
              className="absolute -top-12 right-0 text-white hover:text-gray-300 transition"
            >
              <XCircle className="w-8 h-8" />
            </button>
            <img src={previewImage} alt="Full Preview" className="w-full h-full object-contain rounded-lg" />
          </div>
        </div>
      )}
    </div>
  );
};

const CustomerPage = () => {
  const { user, orders, isLoading } = useAppContext();
  const myOrders = orders.filter(o => o.userId === user?.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (!user) return <Navigate to="/login" />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-primary mb-2">My Dashboard</h1>
      <p className="text-slate-500 mb-8">Welcome back, {user.name}</p>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <h2 className="text-xl font-bold text-primary mb-6">Order History</h2>
        {isLoading ? (
          <div className="space-y-6">
            {Array.from({ length: 2 }).map((_, i) => <OrderCardSkeleton key={i} />)}
          </div>
        ) : myOrders.length > 0 ? (
          <div className="space-y-6">
            {myOrders.map(order => (
              <div key={order.id} className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition">
                <div className="flex flex-col md:flex-row justify-between mb-4">
                  <div>
                    <span className="text-sm text-slate-500">Order ID: <span className="font-mono text-slate-700">{order.id}</span></span>
                    <div className="text-sm text-slate-500">Placed on {order.date}</div>
                  </div>
                  <div className="mt-2 md:mt-0">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold capitalize
                      ${order.status === 'delivered' ? 'bg-green-100 text-green-800' : 
                        order.status === 'processing' ? 'bg-blue-100 text-blue-800' : 
                        'bg-yellow-100 text-yellow-800'}`}>
                      {order.status}
                    </span>
                  </div>
                </div>
                <div className="divide-y divide-gray-100">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="py-3 flex justify-between items-center">
                      <div className="flex items-center space-x-4">
                        <img src={item.imageUrl} className="w-16 h-10 object-cover rounded" alt={item.name} />
                        <div>
                          <div className="font-semibold text-slate-800">{item.name}</div>
                          <div className="text-xs text-slate-500">Qty: {item.quantity}</div>
                        </div>
                      </div>
                      <div className="font-medium">${(item.price * item.quantity).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                  <span className="font-semibold text-slate-700">Total</span>
                  <span className="text-xl font-bold text-primary">${order.total.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Box className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 mb-4">You haven't placed any orders yet.</p>
            <Link to="/catalog" className="inline-block bg-primary text-white px-6 py-2 rounded-full hover:bg-slate-800 transition">
              Browse Vehicles
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <AppProvider>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="catalog" element={<CatalogPage />} />
            <Route path="compare" element={<ComparisonPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="signup" element={<SignupPage />} />
            <Route path="admin" element={<AdminPage />} />
            <Route path="customer" element={<CustomerPage />} />
          </Route>
        </Routes>
      </AppProvider>
    </BrowserRouter>
  );
};

export default App;