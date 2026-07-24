import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, Plus, MapPin, ArrowLeft, Camera, Tag, DollarSign, 
  Home, Heart, User, Bell, X, CheckCircle, ChevronRight, Car, 
  Smartphone, Armchair, Shirt, Briefcase, Monitor, LogOut, Lock, 
  Mail, Phone, Shield, Trash2, Filter
} from 'lucide-react';

// --- 1. CONSTANTS & MOCK DATA ---

const CATEGORIES = [
  { name: 'Vehicles', icon: Car, color: 'bg-blue-100 text-blue-600' },
  { name: 'Electronics', icon: Smartphone, color: 'bg-green-100 text-green-600' },
  { name: 'Property', icon: Armchair, color: 'bg-orange-100 text-orange-600' },
  { name: 'Fashion', icon: Shirt, color: 'bg-pink-100 text-pink-600' },
  { name: 'Services', icon: Briefcase, color: 'bg-purple-100 text-purple-600' },
  { name: 'Computers', icon: Monitor, color: 'bg-gray-100 text-gray-600' },
];

const INITIAL_DATA = [
  { id: 1, sellerId: 'admin@hulum.com', title: 'Toyota Vitz 2018', price: 1200000, category: 'Vehicles', location: 'Addis Ababa', description: 'Clean title, automatic transmission, 45k km.', image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=500&q=60', date: Date.now() },
  { id: 2, sellerId: 'other@user.com', title: 'iPhone 13 Pro', price: 65000, category: 'Electronics', location: 'Bole', description: 'Battery health 90%, barely used.', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=500&q=60', date: Date.now() - 10000 },
  { id: 3, sellerId: 'other@user.com', title: 'Furnished Apartment', price: 45000, category: 'Property', location: 'Kazanchis', description: '2 Bedroom, fully furnished, generator available.', image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=500&q=60', date: Date.now() - 20000 },
];

// --- 2. SHARED UI COMPONENTS ---

const Toast = ({ message, type, onClose }) => (
  <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-xl animate-slide-in ${type === 'success' ? 'bg-green-600 text-white' : 'bg-red-500 text-white'}`}>
    <CheckCircle size={18} />
    <span className="font-medium">{message}</span>
    <button onClick={onClose} className="ml-2 opacity-80 hover:opacity-100"><X size={16} /></button>
  </div>
);

const BottomNav = ({ activeTab, setTab, user }) => (
  <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-2 flex justify-between items-center z-40 pb-safe">
    <button onClick={() => setTab('home')} className={`flex flex-col items-center gap-1 ${activeTab === 'home' ? 'text-blue-700' : 'text-gray-400'}`}>
      <Home size={24} />
      <span className="text-[10px] font-medium">Home</span>
    </button>
    <button onClick={() => setTab('favorites')} className={`flex flex-col items-center gap-1 ${activeTab === 'favorites' ? 'text-blue-700' : 'text-gray-400'}`}>
      <Heart size={24} />
      <span className="text-[10px] font-medium">Saved</span>
    </button>
    <button onClick={() => setTab('post')} className="relative -top-5 bg-amber-500 text-white p-4 rounded-full shadow-lg border-4 border-slate-50 transform transition active:scale-95">
      <Plus size={24} strokeWidth={3} />
    </button>
    <button onClick={() => setTab('profile')} className={`flex flex-col items-center gap-1 ${activeTab === 'profile' ? 'text-blue-700' : 'text-gray-400'}`}>
      <User size={24} />
      <span className="text-[10px] font-medium">{user ? 'Profile' : 'Login'}</span>
    </button>
  </div>
);

const ProductCard = ({ item, onClick, isFavorite, onToggleFavorite }) => (
  <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer border border-gray-100 flex flex-col h-full overflow-hidden group relative">
    <div onClick={() => onClick(item)} className="h-40 md:h-48 bg-gray-100 w-full relative overflow-hidden">
      {item.image ? (
        <img src={item.image} alt={item.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
      )}
      <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/60 to-transparent p-2 pt-6">
        <span className="flex items-center gap-1 text-white text-xs font-medium">
          <MapPin size={12} /> {item.location}
        </span>
      </div>
    </div>
    <button 
      onClick={(e) => { e.stopPropagation(); onToggleFavorite(item.id); }}
      className="absolute top-2 right-2 p-2 rounded-full bg-white/90 shadow-sm hover:bg-white transition active:scale-90 z-10"
    >
      <Heart size={18} className={isFavorite ? "fill-red-500 text-red-500" : "text-gray-500"} />
    </button>
    <div onClick={() => onClick(item)} className="p-3 flex flex-col flex-1">
      <div className="flex justify-between items-start mb-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
          {item.category}
        </span>
      </div>
      <h3 className="font-semibold text-gray-800 line-clamp-2 mb-2 text-sm leading-snug">{item.title}</h3>
      <div className="mt-auto pt-2 border-t border-gray-50">
        <p className="text-blue-700 font-extrabold text-lg">{Number(item.price).toLocaleString()} <span className="text-xs text-gray-500 font-normal">ETB</span></p>
      </div>
    </div>
  </div>
);

// --- 3. AUTH COMPONENTS ---

const AuthLayout = ({ title, children, onBack }) => (
  <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 animate-fade-in">
    <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
      <button onClick={onBack} className="mb-6 flex items-center text-gray-500 hover:text-blue-700 transition">
        <ArrowLeft size={18} className="mr-2" /> Back
      </button>
      <div className="flex flex-col items-center mb-6">
        <div className="w-12 h-12 bg-blue-900 rounded-xl flex items-center justify-center text-white text-xl font-bold mb-4 shadow-lg transform -rotate-3">H</div>
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
      </div>
      {children}
    </div>
  </div>
);

const LoginForm = ({ onLogin, onSwitchToSignup, onForgotPassword, onBack }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    // Basic mock validation
    if(email && password) {
      onLogin({ name: 'User', email: email });
    }
  };

  return (
    <AuthLayout title="Welcome Back" onBack={onBack}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
            <input type="email" required className="w-full pl-10 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" placeholder="user@example.com" value={email} onChange={e=>setEmail(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
            <input type="password" required className="w-full pl-10 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" placeholder="••••••••" value={password} onChange={e=>setPassword(e.target.value)} />
          </div>
        </div>
        <button type="submit" className="w-full py-3 bg-blue-900 text-white font-bold rounded-xl shadow-lg hover:bg-blue-800 transition transform active:scale-95">Sign In</button>
      </form>
      <div className="mt-6 text-center text-sm text-gray-600">
        New here? <button onClick={onSwitchToSignup} className="text-amber-600 font-bold hover:underline">Create Account</button>
      </div>
    </AuthLayout>
  );
};

// --- 4. MARKETPLACE COMPONENTS ---

const PostAdForm = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({ title: '', price: '', category: 'Vehicles', location: '', description: '' });
  const [imagePreview, setImagePreview] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setImagePreview(url);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.price) return;
    onSubmit({
      ...formData,
      id: Date.now(),
      date: Date.now(),
      image: imagePreview || 'https://via.placeholder.com/400x300?text=No+Image'
    });
  };

  return (
    <div className="max-w-xl mx-auto bg-white md:rounded-2xl md:shadow-xl overflow-hidden min-h-screen md:min-h-fit md:my-8 animate-fade-in">
      <div className="bg-blue-900 text-white p-4 flex items-center gap-4 sticky top-0 z-10">
        <button onClick={onCancel}><ArrowLeft /></button>
        <h2 className="text-lg font-bold">Sell an Item</h2>
      </div>
      <form onSubmit={handleSubmit} className="p-5 space-y-6 pb-24">
        <div className="flex justify-center">
          <label className="w-full h-48 rounded-xl border-2 border-dashed border-blue-200 bg-blue-50 flex flex-col items-center justify-center cursor-pointer hover:bg-blue-100 transition relative overflow-hidden group">
            {imagePreview ? (
              <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <>
                <div className="p-4 bg-white rounded-full shadow-sm mb-3 group-hover:scale-110 transition">
                  <Camera className="text-blue-600" size={28} />
                </div>
                <span className="text-sm text-blue-800 font-medium">Tap to add photos</span>
              </>
            )}
            <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
          </label>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Title</label>
            <input required className="block w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition bg-gray-50 focus:bg-white" placeholder="What are you selling?" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Price (ETB)</label>
              <input required type="number" className="block w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 focus:bg-white" placeholder="0.00" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Category</label>
              <select className="block w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 focus:bg-white" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                {CATEGORIES.map(cat => <option key={cat.name} value={cat.name}>{cat.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Location</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3.5 text-gray-400" size={16} />
              <input className="block w-full pl-9 p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 focus:bg-white" placeholder="Addis Ababa, Bole..." value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Description</label>
            <textarea className="block w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 focus:bg-white" rows="4" placeholder="Describe condition, features..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
          </div>
        </div>
        <div className="pt-4">
          <button type="submit" className="w-full py-4 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-black font-bold rounded-xl shadow-lg shadow-amber-500/20 transition transform active:scale-[0.98]">Post Ad Now</button>
        </div>
      </form>
    </div>
  );
};

// --- 5. MAIN APPLICATION ---

function App() {
  // --- STATE ---
  const [user, setUser] = useState(null);
  const [items, setItems] = useState(INITIAL_DATA);
  const [view, setView] = useState('home'); // home, post, detail, favorites, profile, login
  const [selectedItem, setSelectedItem] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [favorites, setFavorites] = useState(new Set());
  const [toast, setToast] = useState(null);
  const [sortBy, setSortBy] = useState('newest'); // 'newest', 'price_asc', 'price_desc'

  // --- EFFECTS ---
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // --- ACTIONS ---
  const showToast = (msg, type = 'success') => setToast({ message: msg, type });

  const requireAuth = (targetView) => {
    if (!user) {
      showToast('Please log in first', 'error');
      setView('login');
    } else {
      setView(targetView);
    }
  };

  const toggleFavorite = (id) => {
    if (!user) {
      showToast('Log in to save items', 'error');
      setView('login');
      return;
    }
    setFavorites(prev => {
      const newFavs = new Set(prev);
      if (newFavs.has(id)) newFavs.delete(id);
      else newFavs.add(id);
      return newFavs;
    });
  };

  const handleAddItem = (newItem) => {
    // Attach Seller ID to the item
    const itemWithSeller = { ...newItem, sellerId: user.email };
    setItems([itemWithSeller, ...items]);
    setView('home');
    setActiveCategory('All');
    showToast('Your ad is live!');
  };

  const handleDeleteAd = (id) => {
    if(window.confirm("Are you sure you want to delete this ad?")) {
      setItems(items.filter(i => i.id !== id));
      showToast('Ad deleted', 'success');
    }
  };

  // --- COMPUTED DATA ---
  const filteredItems = useMemo(() => {
    let data = items;
    
    // 1. Filter by View (Favorites)
    if (view === 'favorites') {
      data = data.filter(item => favorites.has(item.id));
    }
    
    // 2. Filter by Search & Category
    data = data.filter(item => {
      const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.location.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      return matchesSearch && matchesCategory;
    });

    // 3. Sort
    return data.sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      return b.date - a.date; // newest default
    });
  }, [items, searchQuery, activeCategory, view, favorites, sortBy]);

  const activeTab = ['login', 'profile'].includes(view) ? 'profile' : (['post', 'detail'].includes(view) ? 'home' : view);

  // --- RENDER HELPERS ---
  
  const renderProfile = () => (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg overflow-hidden mt-4">
      <div className="bg-blue-900 h-32 relative">
        <div className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 w-24 h-24 bg-white rounded-full p-1 shadow-lg">
          <div className="w-full h-full bg-gray-200 rounded-full flex items-center justify-center text-gray-500 font-bold text-2xl">
            {user.name.charAt(0)}
          </div>
        </div>
      </div>
      <div className="pt-12 pb-8 px-6 text-center">
        <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
        <p className="text-gray-500 mb-6">{user.email}</p>
        
        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-blue-50 p-4 rounded-xl">
            <div className="text-2xl font-bold text-blue-700">{favorites.size}</div>
            <div className="text-xs text-gray-500 uppercase font-bold">Saved</div>
          </div>
          <div className="bg-amber-50 p-4 rounded-xl">
            <div className="text-2xl font-bold text-amber-700">{items.filter(i => i.sellerId === user.email).length}</div>
            <div className="text-xs text-gray-500 uppercase font-bold">My Ads</div>
          </div>
        </div>

        {/* My Ads List */}
        <div className="text-left mb-8">
          <h3 className="font-bold text-gray-800 mb-4">Manage My Listings</h3>
          {items.filter(i => i.sellerId === user.email).length > 0 ? (
            <div className="space-y-3">
              {items.filter(i => i.sellerId === user.email).map(ad => (
                <div key={ad.id} className="flex items-center justify-between bg-white border border-gray-100 p-3 rounded-lg shadow-sm">
                  <div className="flex items-center gap-3">
                    <img src={ad.image} className="w-12 h-12 rounded object-cover bg-gray-200"/>
                    <div>
                      <div className="font-bold text-sm">{ad.title}</div>
                      <div className="text-xs text-green-600 font-bold">{Number(ad.price).toLocaleString()} ETB</div>
                    </div>
                  </div>
                  <button onClick={() => handleDeleteAd(ad.id)} className="text-red-500 hover:bg-red-50 p-2 rounded transition">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 bg-gray-50 rounded-lg text-gray-500 text-sm">
              You haven't posted anything yet.
            </div>
          )}
        </div>

        <button onClick={() => { setUser(null); setView('home'); showToast('Logged out'); }} className="w-full py-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl font-bold flex items-center justify-center gap-2">
          <LogOut size={18} /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-gray-800 pb-24 md:pb-10">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* --- DESKTOP HEADER --- */}
      <header className="sticky top-0 z-30 bg-blue-900 text-white shadow-lg hidden md:block">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="text-2xl font-bold cursor-pointer flex items-center gap-2" onClick={() => setView('home')}>
            <div className="w-8 h-8 bg-white rounded flex items-center justify-center text-blue-900 text-sm">H</div>
            <span>Hulum</span>
          </div>
          <div className="flex items-center gap-6">
            <button onClick={() => requireAuth('favorites')} className="flex items-center gap-2 hover:text-blue-200 transition">
              <Heart size={20} className={view === 'favorites' ? 'fill-white' : ''} /> Saved
            </button>
            {user ? (
              <div className="flex items-center gap-4 cursor-pointer" onClick={() => setView('profile')}>
                 <div className="flex items-center gap-2 hover:text-blue-200">
                   <User size={20} /> <span className="font-medium">{user.name}</span>
                 </div>
              </div>
            ) : (
              <button onClick={() => setView('login')} className="font-bold hover:text-blue-200 transition">Sign In</button>
            )}
            <button onClick={() => requireAuth('post')} className="bg-amber-500 hover:bg-amber-600 text-black font-bold py-2 px-6 rounded-full flex items-center gap-2 text-sm transition shadow-lg shadow-amber-500/20">
              <Plus size={18} /> SELL
            </button>
          </div>
        </div>
      </header>

      {/* --- MOBILE HEADER --- */}
      {['home', 'favorites'].includes(view) && (
        <div className="sticky top-0 z-30 bg-blue-900 p-4 md:bg-blue-800 shadow-md">
           <div className="md:hidden flex items-center justify-between mb-3">
              <h1 className="text-white font-bold text-xl flex items-center gap-2">
                <div className="w-6 h-6 bg-white rounded text-blue-900 flex items-center justify-center text-xs font-bold">H</div>
                Hulum
              </h1>
              {user ? (
                 <div className="bg-blue-800 p-1.5 px-3 rounded-full text-white text-xs font-bold flex items-center gap-2" onClick={() => setView('profile')}>
                   <User size={16} /> {user.name.split(' ')[0]}
                 </div>
              ) : (
                 <button onClick={() => setView('login')} className="text-white text-sm font-bold">Sign In</button>
              )}
           </div>
           <div className="max-w-3xl mx-auto relative">
            <input type="text" placeholder="Search..." className="w-full h-12 pl-12 pr-4 rounded-xl text-gray-900 focus:outline-none shadow-lg border-none" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            <Search className="absolute left-4 top-3.5 text-gray-400" size={20} />
          </div>
        </div>
      )}

      {/* --- MAIN CONTENT AREA --- */}
      <main className="max-w-7xl mx-auto px-4 py-4 md:py-8">
        
        {/* AUTH VIEWS */}
        {view === 'login' && <LoginForm onLogin={(u) => { setUser(u); setView('home'); showToast('Welcome!'); }} onSwitchToSignup={() => {}} onForgotPassword={() => {}} onBack={() => setView('home')} />}
        {view === 'profile' && user && renderProfile()}

        {/* MARKETPLACE LISTINGS */}
        {['home', 'favorites'].includes(view) && (
          <div className="flex flex-col md:flex-row gap-8">
            {/* Sidebar Filters */}
            <aside className="w-full md:w-64 flex-shrink-0 space-y-6">
              {view === 'favorites' ? (
                <div><h2 className="text-2xl font-bold text-gray-800">Saved Items ({favorites.size})</h2></div>
              ) : (
                <>
                  {/* Categories */}
                  <div className="overflow-x-auto pb-2 md:pb-0 no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
                    <div className="flex md:flex-col gap-3">
                      <button onClick={() => setActiveCategory('All')} className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all ${activeCategory === 'All' ? 'bg-blue-900 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>All</button>
                      {CATEGORIES.map(cat => (
                        <button key={cat.name} onClick={() => setActiveCategory(cat.name)} className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full transition-all ${activeCategory === cat.name ? 'bg-blue-900 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>
                          <cat.icon size={14} /> {cat.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  {/* Sorting (New Feature) */}
                  <div className="hidden md:block bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-sm text-gray-700 mb-3 flex items-center gap-2"><Filter size={16}/> Sort By</h3>
                    <select className="w-full p-2 border rounded-lg text-sm bg-gray-50" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                      <option value="newest">Newest First</option>
                      <option value="price_asc">Price: Low to High</option>
                      <option value="price_desc">Price: High to Low</option>
                    </select>
                  </div>
                </>
              )}
            </aside>

            {/* Product Grid */}
            <div className="flex-1">
              {/* Mobile Sort Dropdown */}
              {view !== 'favorites' && (
                <div className="md:hidden mb-4 flex justify-end">
                  <select className="bg-white border border-gray-200 text-gray-700 text-sm py-2 px-4 rounded-lg" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                    <option value="newest">Newest</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                  </select>
                </div>
              )}

              {filteredItems.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-3 md:gap-6">
                  {filteredItems.map(item => (
                    <ProductCard 
                      key={item.id} 
                      item={item} 
                      isFavorite={favorites.has(item.id)} 
                      onToggleFavorite={toggleFavorite} 
                      onClick={(i) => { setSelectedItem(i); setView('detail'); }} 
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 opacity-60">
                  <Search size={48} className="mx-auto mb-4 text-gray-300"/>
                  <p className="text-gray-500">No items found.</p>
                  <button onClick={() => {setSearchQuery(''); setActiveCategory('All');}} className="mt-2 text-blue-600 font-bold text-sm">Clear Filters</button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* POST AD */}
        {view === 'post' && <PostAdForm onSubmit={handleAddItem} onCancel={() => setView('home')} />}

        {/* PRODUCT DETAIL */}
        {view === 'detail' && selectedItem && (
          <div className="bg-white md:rounded-2xl shadow-sm overflow-hidden min-h-screen md:min-h-fit absolute top-0 left-0 w-full z-40 md:relative animate-fade-in">
            <div className="md:hidden absolute top-4 left-4 z-10">
              <button onClick={() => setView('home')} className="p-2 bg-white/80 backdrop-blur rounded-full shadow text-gray-800"><ArrowLeft /></button>
            </div>
            
            <div className="grid md:grid-cols-2 gap-0 md:gap-8">
              <div className="bg-gray-100 h-[40vh] md:h-[550px] w-full flex items-center justify-center relative">
                <img src={selectedItem.image} alt={selectedItem.title} className="w-full h-full object-cover" />
                <button onClick={() => setView('home')} className="hidden md:flex absolute top-4 left-4 bg-white/90 px-4 py-2 rounded-full shadow-sm items-center gap-2 text-sm font-bold text-gray-700 hover:bg-white"><ArrowLeft size={16} /> Back</button>
              </div>
              
              <div className="p-6 md:p-10 flex flex-col h-full">
                <div className="flex justify-between items-start mb-2">
                   <span className="text-blue-600 bg-blue-50 text-xs font-bold px-3 py-1 rounded-full uppercase">{selectedItem.category}</span>
                   <button onClick={() => toggleFavorite(selectedItem.id)} className="p-2 rounded-full bg-gray-50 text-gray-500 hover:text-red-500"><Heart className={favorites.has(selectedItem.id) ? "fill-red-500 text-red-500" : ""} /></button>
                </div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">{selectedItem.title}</h1>
                <div className="text-3xl font-extrabold text-blue-700 mb-6">{Number(selectedItem.price).toLocaleString()} <span className="text-lg text-gray-500 font-medium">ETB</span></div>
                
                <div className="space-y-3 mb-8">
                   <div className="flex items-center gap-3 text-gray-700 p-3 bg-gray-50 rounded-lg"><MapPin className="text-blue-500" /> <span className="font-medium">{selectedItem.location}</span></div>
                   <div className="flex items-center gap-3 text-gray-700 p-3 bg-gray-50 rounded-lg"><User className="text-blue-500" /> <span className="font-medium">Verified Seller</span></div>
                </div>

                {/* Safety Tips Panel */}
                <div className="bg-orange-50 border border-orange-100 p-4 rounded-xl mb-6">
                   <h4 className="font-bold text-orange-800 text-sm flex items-center gap-2 mb-2"><Shield size={16}/> Safety Tips</h4>
                   <ul className="text-xs text-orange-700 space-y-1 list-disc ml-4">
                     <li>Do not pay in advance, including for delivery.</li>
                     <li>Meet the seller at a safe, public place.</li>
                     <li>Inspect the item before you pay.</li>
                   </ul>
                </div>

                <div className="prose text-gray-600 mb-8 flex-1">
                  <h3 className="font-bold text-gray-900 mb-2">Description</h3>
                  <p className="leading-relaxed text-sm">{selectedItem.description || "No description provided."}</p>
                </div>

                <div className="flex gap-4 mt-auto pb-8 md:pb-0">
                   <button onClick={() => showToast('Calling seller...')} className="flex-1 bg-green-500 hover:bg-green-600 text-white py-4 rounded-xl font-bold shadow-lg transition flex justify-center items-center gap-2"><Phone size={20} /> Call</button>
                   <button onClick={() => showToast('Chat started!')} className="flex-1 bg-blue-900 hover:bg-blue-800 text-white py-4 rounded-xl font-bold shadow-lg transition flex justify-center items-center gap-2">Chat</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <BottomNav activeTab={activeTab} setTab={(t) => {
        if ((t === 'post' || t === 'favorites') && !user) requireAuth(t);
        else if (t === 'profile') user ? setView('profile') : setView('login');
        else setView(t);
      }} user={user} />
    </div>
  );
}

export default App;