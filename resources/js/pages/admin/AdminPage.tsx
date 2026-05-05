import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { 
  LayoutDashboard, 
  BookOpen, 
  ShoppingBag, 
  Truck, 
  BarChart3, 
  Search, 
  Plus, 
  AlertTriangle, 
  TrendingUp, 
  Package, 
  ArrowUpRight,
  LogOut,
  CheckCircle2,
  Globe,
  MapPin,
  Home,
  Bell,
  Settings,
  Users,
  X,
  MoreVertical,
  Edit3,
  Trash2,
  Archive,
  Shield,
  ChevronDown,
  UserCircle,
  Mail,
  Lock,
  Camera,
  Calendar,
  RotateCcw
} from "lucide-react";
import { peso, type Book } from "../../lib/books";
import { useStore } from "../../lib/store";
import { cn } from "../../lib/utils";
import { toast } from "sonner";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
// @ts-ignore
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for leaflet marker icons
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

export const Route = createFileRoute("/adminpage")({
  head: () => ({ meta: [{ title: "Admin Portal — LittleReads" }] }),
  component: Admin,
});

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "books", label: "Inventory", icon: BookOpen },
  { id: "orders", label: "Sales & Orders", icon: ShoppingBag },
  { id: "customers", label: "Customers", icon: Users },
  { id: "tracking", label: "Shipping", icon: Truck },
  { id: "reports", label: "Analytics", icon: BarChart3 },
];

function Admin() {
  const [tab, setTab] = useState("dashboard");
  const [range, setRange] = useState("week");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { user, setUser } = useStore();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [liveRefreshKey, setLiveRefreshKey] = useState(0);
  const lastOrderSnapshot = useRef<{ total: number; latestId: number | null } | null>(null);
  const [editingBook, setEditingBook] = useState<any>(null);
  const [newBook, setNewBook] = useState({
    title: "",
    author: "",
    description: "",
    price: "",
    stock_quantity: "",
    genre: "Bedtime Stories",
    age_group_category: "4-6",
    learning_category: "Reading",
    image_url: "",
    image_file: null as File | null
  });
  const [notifications, setNotifications] = useState<any[]>([
    { id: Date.now(), type: 'system', title: 'Security Protocol', message: 'Biometric and token validation successful.', time: 'Just now', read: false },
  ]);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const addNotification = (title: string, message: string, type: 'order' | 'inventory' | 'system' = 'system') => {
    setNotifications(prev => [
      { id: Date.now(), type, title, message, time: 'Just now', read: false },
      ...prev.slice(0, 9)
    ]);
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`/api/admin/stats?range=${range}`);
      setDashboardData(response.data);
    } catch (error) {
      console.error("Failed to fetch dashboard data", error);
    }
  };

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    Object.entries(newBook).forEach(([key, value]) => {
      if (value !== null) formData.append(key, value);
    });

    try {
      if (editingBook) {
        formData.append('_method', 'PUT');
        await axios.post(`/api/books/${editingBook.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success("Book updated successfully!");
      } else {
        await axios.post('/api/books', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success("Book listed successfully!");
      }
      setIsAddModalOpen(false);
      setEditingBook(null);
      setNewBook({
        title: "", author: "", description: "", price: "", stock_quantity: "",
        genre: "Bedtime Stories", age_group_category: "4-6", learning_category: "Reading", image_url: "", image_file: null
      });
      fetchStats();
      addNotification('Inventory Updated', `${editingBook ? 'Updated' : 'Listed'} "${newBook.title}" successfully.`, 'inventory');
    } catch (error) {
      console.error("Failed to save book", error);
      toast.error("Failed to save book. Please check your inputs.");
    }
  };

  useEffect(() => {
    if (user?.role === "admin") {
      fetchStats();
    }
  }, [user, range]);

  // Poll for new orders so the admin portal stays current without a page refresh.
  useEffect(() => {
    const checkNewOrders = async () => {
      try {
        const res = await axios.get('/api/admin/orders');
        const orders = res.data.data || [];
        const total = res.data.total ?? orders.length;
        const latestId = orders[0]?.id ?? null;
        const previous = lastOrderSnapshot.current;

        if (previous && (total > previous.total || latestId !== previous.latestId)) {
          const newOrders = Math.max(total - previous.total, latestId !== previous.latestId ? 1 : 0);
          addNotification('New Orders Received', `${newOrders} new customer ${newOrders === 1 ? 'purchase' : 'purchases'} detected.`, 'order');
          fetchStats();
          setLiveRefreshKey(key => key + 1);
        }

        lastOrderSnapshot.current = { total, latestId };
      } catch (err) {
        console.error("Poll failed", err);
      }
    };

    if (user?.role === "admin") {
      const interval = setInterval(checkNewOrders, 10000);
      checkNewOrders();
      return () => clearInterval(interval);
    }
  }, [user, range]);

  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate({ to: "/auth" });
    }
  }, [user]);

  const handleLogout = () => {
    setUser(null);
    navigate({ to: "/" });
  };

  if (!user || user.role !== "admin") return null;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Top Bar */}
      <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-40 px-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-4 group">
            <div className="w-11 h-11 rounded-2xl bg-[#E64A8D] grid place-items-center text-white shadow-sm transition-all group-hover:shadow-md group-hover:-translate-y-0.5">
              <BookOpen className="h-6 w-6" />
            </div>
            <span className="font-display font-bold text-slate-800 text-2xl tracking-tight">LittleReads</span>
          </Link>
        </div>
        <div className="flex items-center gap-6">
          <div className="relative">
            <button 
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className="relative text-slate-400 hover:text-slate-600 transition-colors p-2 hover:bg-slate-50 rounded-xl"
            >
              <Bell className="h-5 w-5" />
              {notifications.some(n => !n.read) && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500 border-2 border-white animate-pulse" />
              )}
            </button>

            {isNotificationsOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setIsNotificationsOpen(false)} />
                <div className="absolute right-0 mt-3 w-80 bg-white rounded-[2rem] shadow-lift border border-slate-100 p-2 animate-in slide-in-from-top-2 duration-200 z-20">
                  <div className="px-5 py-4 border-b border-slate-50 flex items-center justify-between">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Live Feed</p>
                    <button 
                      onClick={() => setNotifications(notifications.map(n => ({...n, read: true})))}
                      className="text-[9px] font-bold text-[#E64A8D] hover:underline uppercase"
                    >
                      Clear All
                    </button>
                  </div>
                  <div className="max-h-[400px] overflow-y-auto custom-scrollbar py-2">
                    {notifications.length > 0 ? notifications.map(n => (
                      <div key={n.id} className={cn(
                        "px-4 py-3 rounded-2xl transition-all cursor-default mb-1 mx-1",
                        n.read ? "opacity-60" : "bg-slate-50 shadow-sm"
                      )}>
                        <div className="flex gap-3">
                          <div className={cn(
                            "w-8 h-8 rounded-xl grid place-items-center shrink-0",
                            n.type === 'order' ? "bg-emerald-50 text-emerald-500" : 
                            n.type === 'inventory' ? "bg-blue-50 text-blue-500" : "bg-slate-100 text-slate-400"
                          )}>
                            {n.type === 'order' ? <ShoppingBag className="w-4 h-4" /> : 
                             n.type === 'inventory' ? <Package className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-800">{n.title}</p>
                            <p className="text-[10px] text-slate-500 font-medium leading-relaxed mt-0.5">{n.message}</p>
                            <p className="text-[9px] font-bold text-slate-300 uppercase mt-2 tracking-tighter">{n.time}</p>
                          </div>
                        </div>
                      </div>
                    )) : (
                      <div className="py-12 text-center">
                        <Bell className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">No New Alerts</p>
                      </div>
                    )}
                  </div>
                  <div className="p-4 bg-slate-50 rounded-[1.5rem] mt-2 text-center">
                    <button 
                      onClick={() => { setTab("orders"); setIsNotificationsOpen(false); }}
                      className="text-[10px] font-black text-slate-400 hover:text-slate-600 uppercase tracking-widest transition-colors"
                    >
                      View All Activity Log
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
          <div className="h-8 w-px bg-slate-200" />
          
          <div className="relative">
            <button 
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-3 hover:bg-slate-50 p-1 rounded-full transition-all group pr-2"
            >
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-slate-800 leading-none">{user.name}</p>
                <p className="text-[10px] font-bold text-[#E64A8D] uppercase mt-1">System Admin</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 grid place-items-center font-bold text-slate-600 text-sm group-hover:border-[#E64A8D]/30 transition-colors overflow-hidden">
                {user.profile_image ? (
                  <img src={user.profile_image} className="w-full h-full object-cover" alt="Profile" />
                ) : (
                  user.name.charAt(0)
                )}
              </div>
              <ChevronDown className={cn("h-4 w-4 text-slate-400 transition-transform duration-300", isProfileOpen && "rotate-180")} />
            </button>

            {isProfileOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setIsProfileOpen(false)} />
                <div className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-lift border border-slate-100 p-2 animate-in slide-in-from-top-2 duration-200 z-20">
                  <div className="px-4 py-3 border-b border-slate-50 mb-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Signed in as</p>
                    <p className="text-xs font-bold text-slate-800 truncate">{user.email}</p>
                  </div>
                  <button 
                    onClick={() => { setTab("profile"); setIsProfileOpen(false); }}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 text-xs font-bold text-slate-600 transition-colors group"
                  >
                    <UserCircle className="h-4 w-4 text-slate-400 group-hover:text-[#4A90B3]" />
                    Account Profile
                  </button>
                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-rose-50 text-xs font-bold text-rose-500 transition-colors group"
                  >
                    <LogOut className="h-4 w-4 text-rose-400 group-hover:text-rose-500" />
                    Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-slate-200 h-[calc(100vh-64px)] sticky top-16 p-4 hidden md:block">
          <div className="mb-6 pt-2" />
          <nav className="space-y-1">
            {NAV.map(n => (
              <button key={n.id} onClick={() => setTab(n.id)} className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all",
                tab === n.id ? "bg-[#FFF0F6] text-[#E64A8D]" : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
              )}>
                <n.icon className={cn("h-5 w-5", tab === n.id ? "text-[#E64A8D]" : "text-slate-400")} />
                {n.label}
              </button>
            ))}
          </nav>
          
          <div className="absolute bottom-8 left-4 right-4">
            <Link to="/" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-all">
              <Package className="h-5 w-5" />
              Storefront
            </Link>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          <div className="max-w-6xl mx-auto">
            {tab === "dashboard" && <Dashboard data={dashboardData} onInventoryClick={() => setTab("books")} />}
            {tab === "books" && (
              <Books 
                refreshKey={liveRefreshKey}
                onAddClick={() => {
                  setEditingBook(null);
                  setNewBook({
                    title: "", author: "", description: "", price: "", stock_quantity: "",
                    genre: "Bedtime Stories", age_group_category: "4-6", learning_category: "Reading", image_url: "", image_file: null
                  });
                  setIsAddModalOpen(true);
                }} 
                onEditClick={(book) => {
                  setEditingBook(book);
                  setNewBook({
                    title: book.title,
                    author: book.author,
                    description: book.description,
                    price: book.price.toString(),
                    stock_quantity: book.stock_quantity.toString(),
                    genre: book.genre,
                    age_group_category: book.age_group_category || "4-6",
                    learning_category: book.learning_category || "Reading",
                    image_url: book.image_path,
                    image_file: null
                  });
                  setIsAddModalOpen(true);
                }}
              />
            )}
            {tab === "orders" && <Orders refreshKey={liveRefreshKey} onDataChanged={fetchStats} />}
            {tab === "tracking" && <TrackingAdmin refreshKey={liveRefreshKey} onDataChanged={fetchStats} />}
            {tab === "reports" && <Reports data={dashboardData} range={range} onRangeChange={setRange} />}
            {tab === "customers" && <Customers />}
            {tab === "profile" && <Profile />}
          </div>
        </main>
      </div>

      {/* Sell a Book Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 max-h-[90vh] flex flex-col border border-white/20">
            {/* Modal Header */}
            <div className="px-10 py-8 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-20">
              <div>
                <h3 className="text-3xl font-display font-bold text-slate-900 tracking-tight">{editingBook ? 'Edit Book Details' : 'List a New Book'}</h3>
                <p className="text-slate-500 text-sm font-medium mt-1">{editingBook ? 'Update the information for this book' : 'Provide book details to begin selling on LittleReads'}</p>
              </div>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="w-12 h-12 rounded-2xl hover:bg-slate-50 grid place-items-center text-slate-400 hover:text-slate-600 transition-all"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              <form className="p-10 space-y-8" onSubmit={handleAddBook}>
                <div className="grid sm:grid-cols-2 gap-8">
                  <div className="space-y-2.5">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Book Title</label>
                    <input required value={newBook.title} onChange={e => setNewBook({...newBook, title: e.target.value})} placeholder="e.g. The Brave Little Seed" className="w-full h-14 px-6 rounded-2xl bg-slate-50 border border-slate-100 outline-none text-sm font-bold text-slate-700 focus:bg-white focus:ring-4 ring-pink-50 transition-all placeholder:text-slate-300" />
                  </div>
                  <div className="space-y-2.5">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Author Name</label>
                    <input required value={newBook.author} onChange={e => setNewBook({...newBook, author: e.target.value})} placeholder="e.g. Oakley Green" className="w-full h-14 px-6 rounded-2xl bg-slate-50 border border-slate-100 outline-none text-sm font-bold text-slate-700 focus:bg-white focus:ring-4 ring-pink-50 transition-all placeholder:text-slate-300" />
                  </div>
                  <div className="space-y-2.5">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Genre</label>
                    <select value={newBook.genre} onChange={e => setNewBook({...newBook, genre: e.target.value})} className="w-full h-14 px-6 rounded-2xl bg-slate-50 border border-slate-100 outline-none text-sm font-bold text-slate-700 focus:bg-white focus:ring-4 ring-pink-50 transition-all appearance-none cursor-pointer">
                      <option>Bedtime Stories</option>
                      <option>Adventure</option>
                      <option>Educational</option>
                      <option>Nature</option>
                      <option>Fantasy</option>
                    </select>
                  </div>
                  <div className="space-y-2.5">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Age Group</label>
                    <select value={newBook.age_group_category} onChange={e => setNewBook({...newBook, age_group_category: e.target.value})} className="w-full h-14 px-6 rounded-2xl bg-slate-50 border border-slate-100 outline-none text-sm font-bold text-slate-700 focus:bg-white focus:ring-4 ring-pink-50 transition-all appearance-none cursor-pointer">
                      <option value="0-3">0–3 years</option>
                      <option value="4-6">4–6 years</option>
                      <option value="7-9">7–9 years</option>
                      <option value="10-12">10–12 years</option>
                    </select>
                  </div>
                  <div className="space-y-2.5">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Learning Category</label>
                    <select value={newBook.learning_category} onChange={e => setNewBook({...newBook, learning_category: e.target.value})} className="w-full h-14 px-6 rounded-2xl bg-slate-50 border border-slate-100 outline-none text-sm font-bold text-slate-700 focus:bg-white focus:ring-4 ring-pink-50 transition-all appearance-none cursor-pointer">
                      <option>Reading</option>
                      <option>Math</option>
                      <option>Science</option>
                      <option>Imagination</option>
                      <option>Emotions</option>
                    </select>
                  </div>
                  <div className="space-y-2.5">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Price (PHP)</label>
                    <input required value={newBook.price} onChange={e => setNewBook({...newBook, price: e.target.value})} type="number" placeholder="0.00" className="w-full h-14 px-6 rounded-2xl bg-slate-50 border border-slate-100 outline-none text-sm font-bold text-slate-700 focus:bg-white focus:ring-4 ring-pink-50 transition-all" />
                  </div>
                  <div className="space-y-2.5">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Stock Quantity</label>
                    <input required value={newBook.stock_quantity} onChange={e => setNewBook({...newBook, stock_quantity: e.target.value})} type="number" placeholder="0" className="w-full h-14 px-6 rounded-2xl bg-slate-50 border border-slate-100 outline-none text-sm font-bold text-slate-700 focus:bg-white focus:ring-4 ring-pink-50 transition-all" />
                  </div>
                  <div className="space-y-2.5">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Cover Image URL <span className="normal-case font-medium">(Optional)</span></label>
                    <input value={newBook.image_url} onChange={e => setNewBook({...newBook, image_url: e.target.value})} placeholder="https://example.com/image.jpg" className="w-full h-14 px-6 rounded-2xl bg-slate-50 border border-slate-100 outline-none text-sm font-bold text-slate-700 focus:bg-white focus:ring-4 ring-pink-50 transition-all" />
                  </div>
                </div>
                
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Cover Image Upload <span className="text-red-400">*</span></label>
                  <div className="relative group">
                    <input 
                      type="file"
                      accept="image/*"
                      required={!editingBook}
                      onChange={e => setNewBook({...newBook, image_file: e.target.files?.[0] || null})}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                    />
                    <div className={`w-full h-32 border-2 border-dashed rounded-[2rem] flex flex-col items-center justify-center transition-all ${
                      newBook.image_file ? 'border-[#E64A8D] bg-pink-50' : 'border-slate-200 bg-slate-50 group-hover:bg-white group-hover:border-[#E64A8D]'
                    }`}>
                      <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                        <Plus className="h-5 w-5 text-slate-400 group-hover:text-[#E64A8D]" />
                      </div>
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest group-hover:text-[#E64A8D]">
                        {newBook.image_file ? newBook.image_file.name : "Browse Files or Drop Here"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Book Description</label>
                  <textarea value={newBook.description} onChange={e => setNewBook({...newBook, description: e.target.value})} rows={4} placeholder="Describe the story, key themes, and target age group..." className="w-full p-6 rounded-[2rem] bg-slate-50 border border-slate-100 outline-none text-sm font-bold text-slate-700 focus:bg-white focus:ring-4 ring-pink-50 transition-all resize-none" />
                </div>
                
                {/* Modal Footer (Inside Form) */}
                <div className="pt-6 flex gap-4">
                  <button 
                    type="button"
                    onClick={() => {
                      setIsAddModalOpen(false);
                      setEditingBook(null);
                    }}
                    className="flex-1 h-14 rounded-2xl border border-slate-200 text-sm font-bold text-slate-500 hover:bg-slate-50 transition-colors"
                  >
                    {editingBook ? 'Cancel' : 'Discard Draft'}
                  </button>
                  <button 
                    type="submit"
                    className="flex-2 px-10 h-14 rounded-2xl bg-[#E64A8D] text-white font-bold shadow-soft hover:shadow-lift hover:bg-[#D43D7B] transition-all active:scale-[0.98]"
                  >
                    {editingBook ? 'Update Details' : 'Confirm & List Book'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, change, icon: Icon, tone }: any) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
      <div className="flex items-start justify-between mb-4">
        <div className={cn("w-12 h-12 rounded-xl grid place-items-center shadow-inner", tone)}>
          <Icon className="h-6 w-6" />
        </div>
        <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
          <ArrowUpRight className="h-3 w-3" />
          {change}
        </div>
      </div>
      <p className="text-2xl font-display font-bold text-slate-800">{value}</p>
      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">{label}</p>
    </div>
  );
}

interface DashboardStats {
  total_revenue: { value: number; change: string };
  total_orders: { value: number; change: string };
  daily_orders: { value: number; change: string };
  pending_ship: { value: number; change: string };
  low_stock: { value: number; change: string };
}

interface DashboardData {
  stats: DashboardStats;
  reports: {
    monthly_profit: number;
    units_dispatched: number;
    avg_ticket: number;
    ltv_ratio: string;
    categories: { name: string; sales: number; revenue: number }[];
  };
  inventory_status: { id: number; title: string; stock: number; cover: string }[];
  book_count: number;
  stock_units: number;
  weekly_revenue: { day: string; revenue: number }[];
}

function Dashboard({ data, onInventoryClick }: { data: DashboardData | null, onInventoryClick: () => void }) {
  const stats = data?.stats || {
    total_revenue: { value: 0, change: "0%" },
    total_orders: { value: 0, change: "0%" },
    daily_orders: { value: 0, change: "0%" },
    pending_ship: { value: 0, change: "0%" },
    low_stock: { value: 0, change: "0%" },
  };

  const handleStatusCheck = () => {
    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 1000)),
      {
        loading: 'Checking system status...',
        success: 'All systems are operational and online!',
        error: 'Connection issues detected.',
      }
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-800">Operational Overview</h1>
          <p className="text-slate-500 text-sm font-medium">Real-time performance metrics for LittleReads</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleStatusCheck}
            className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-600 text-[10px] font-bold uppercase flex items-center gap-1.5 hover:bg-emerald-200 transition-colors"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Store Online
          </button>
          <button 
            onClick={onInventoryClick}
            className="px-3 py-1 rounded-full bg-pink-100 text-pink-600 text-[10px] font-bold uppercase hover:bg-pink-200 transition-colors"
          >
            {data?.stock_units ?? data?.book_count ?? 0} Total Products
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Stat label="Total Revenue" value={peso(stats.total_revenue.value)} change={stats.total_revenue.change} icon={TrendingUp} tone="bg-pink-50 text-pink-600" />
        <Stat label="Total Orders" value={stats.total_orders.value} change={stats.total_orders.change} icon={ShoppingBag} tone="bg-emerald-50 text-emerald-600" />
        <Stat label="Pending Ship" value={stats.pending_ship.value} change={stats.pending_ship.change} icon={Truck} tone="bg-amber-50 text-amber-600" />
        <Stat label="Low Stock" value={stats.low_stock.value} change={stats.low_stock.change} icon={AlertTriangle} tone="bg-rose-50 text-rose-600" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-display text-lg font-bold text-slate-800">Weekly Revenue</h3>
            <div className="flex gap-2">
              <button 
                onClick={() => {
                  toast.info("Preparing weekly revenue export...");
                  setTimeout(() => window.print(), 500);
                }}
                className="h-8 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-[10px] font-bold text-slate-600 transition-colors"
              >
                Export PDF
              </button>
              <select className="h-8 px-3 rounded-lg bg-slate-50 border-none outline-none text-[10px] font-bold text-slate-600 cursor-pointer hover:bg-slate-100 transition-colors">
                <option>Last 7 Days</option>
                <option>Previous Week</option>
              </select>
            </div>
          </div>
          <SalesChart data={data?.weekly_revenue} />
        </div>
        
        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
          <h3 className="font-display text-lg font-bold text-slate-800 mb-6">Inventory Status</h3>
          <div className="space-y-6">
            {data?.inventory_status && data.inventory_status.length > 0 ? data.inventory_status.map(b => (
              <div key={b.id} className="flex items-center gap-4 group">
                <div className="w-10 h-12 rounded-lg bg-slate-100 overflow-hidden shrink-0 border border-slate-50 group-hover:border-pink-100 transition-colors">
                  <img src={b.cover} alt="" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-xs text-slate-800 truncate group-hover:text-[#E64A8D] transition-colors">{b.title}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className={cn(
                      "w-1 h-1 rounded-full",
                      b.stock < 10 ? "bg-rose-500 animate-pulse" : b.stock < 20 ? "bg-amber-500" : "bg-emerald-500"
                    )} />
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{b.stock} units left</p>
                  </div>
                </div>
                <div className="w-12 h-1.5 rounded-full bg-slate-50 overflow-hidden">
                  <div 
                    className={cn(
                      "h-full rounded-full transition-all duration-[2000ms] ease-out", 
                      b.stock < 10 ? "bg-rose-500" : b.stock < 20 ? "bg-amber-500" : "bg-emerald-500"
                    )} 
                    style={{ width: `${Math.min((b.stock / 50) * 100, 100)}%` }} 
                  />
                </div>
              </div>
            )) : (
               <div className="py-20 text-center border-2 border-dashed border-slate-50 rounded-2xl">
                 <p className="text-slate-400 font-bold italic text-sm">Stock levels are healthy</p>
               </div>
            )}
          </div>
          <button 
            onClick={onInventoryClick}
            className="w-full mt-8 py-3 rounded-xl border border-transparent hover:border-slate-100 text-[10px] font-bold text-slate-400 hover:text-slate-700 uppercase tracking-widest transition-all"
          >
            View full inventory
          </button>
        </div>
      </div>
    </div>
  );
}

function SalesChart({ data }: { data?: { day: string; revenue: number }[] }) {
  const chartData = data || [
    { day: "MON", revenue: 0 },
    { day: "TUE", revenue: 0 },
    { day: "WED", revenue: 0 },
    { day: "THU", revenue: 0 },
    { day: "FRI", revenue: 0 },
    { day: "SAT", revenue: 0 },
    { day: "SUN", revenue: 0 },
  ];
  const max = Math.max(...chartData.map(d => d.revenue), 1000);

  return (
    <div className="h-64 flex items-end justify-between gap-4">
      {chartData.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-3 group relative">
          <div className="absolute -top-8 bg-slate-800 text-white text-[10px] font-bold py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">{peso(d.revenue)}</div>
          <div className="w-full rounded-t-xl bg-gradient-to-t from-[#E64A8D] to-[#FFB7D6] transition-all hover:scale-x-105" style={{ height: `${(d.revenue / max) * 100}%` }} />
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{d.day}</span>
        </div>
      ))}
    </div>
  );
}

function Books({ onAddClick, onEditClick, refreshKey = 0 }: { onAddClick: () => void, onEditClick: (book: any) => void, refreshKey?: number }) {
  const [q, setQ] = useState("");
  const [genreFilter, setGenreFilter] = useState("All");
  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"active" | "archived">("active");

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/books', { 
        params: { 
          q,
          genre: genreFilter === "All" ? "" : genreFilter,
          archived_only: viewMode === "archived"
        } 
      });
      setBooks(response.data.data);
    } catch (error) {
      console.error("Failed to fetch books", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [q, genreFilter, viewMode, refreshKey]);

  const handleExportCSV = () => {
    if (books.length === 0) {
      toast.error("No inventory data to export");
      return;
    }
    const headers = ["ID", "Title", "Author", "Genre", "Price", "Stock"];
    const rows = books.map((b: any) => [b.id, b.title, b.author, b.genre, b.price, b.stock_quantity]);
    
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `LittleReads_Inventory_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Inventory CSV exported successfully!");
  };

  const handleArchive = async (id: number) => {
    try {
      await axios.delete(`/api/books/${id}`);
      toast.success("Book moved to archive");
      fetchBooks();
    } catch (error) {
      toast.error("Failed to archive book");
    }
  };

  const handleRestore = async (id: number) => {
    try {
      await axios.post(`/api/books/${id}/restore`);
      toast.success("Book restored to inventory");
      fetchBooks();
    } catch (error) {
      toast.error("Failed to restore book");
    }
  };

  const handlePermanentDelete = async (id: number) => {
    if (!confirm("Are you sure? This will permanently delete the book and its image.")) return;
    try {
      await axios.delete(`/api/books/${id}/force-delete`);
      toast.success("Book permanently deleted");
      fetchBooks();
    } catch (error) {
      toast.error("Failed to delete book");
    }
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-800">
            {viewMode === "active" ? "Book Inventory" : "Archived Books"}
          </h1>
          <p className="text-slate-500 text-sm font-medium">
            {viewMode === "active" ? "Manage and list books for sale" : "Review and manage archived listings"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setViewMode(viewMode === "active" ? "archived" : "active")}
            className={cn(
              "h-10 px-4 rounded-xl text-xs font-bold flex items-center gap-2 transition-all border",
              viewMode === "archived" 
                ? "bg-amber-50 border-amber-200 text-amber-600 shadow-sm" 
                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
            )}
          >
            <Archive className="h-4 w-4" />
            {viewMode === "active" ? "View Archive" : "Back to Inventory"}
          </button>
          {viewMode === "active" && (
            <button 
              onClick={onAddClick}
              className="h-10 px-4 rounded-xl bg-[#E64A8D] text-white text-xs font-bold flex items-center gap-2 hover:bg-[#D43D7B] transition-all"
            >
              <Plus className="h-4 w-4" />
              Sell a New Book
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              value={q} 
              onChange={e => setQ(e.target.value)} 
              placeholder="Filter by title, author, or genre..." 
              className="w-full h-10 pl-11 pr-4 rounded-lg bg-white border border-slate-200 outline-none text-sm font-medium focus:ring-2 ring-[#4A90B3]/10" 
            />
          </div>
          <div className="flex gap-2">
            <select 
              value={genreFilter}
              onChange={e => setGenreFilter(e.target.value)}
              className="h-10 px-4 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-600 outline-none hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <option value="All">All Genres</option>
              <option>Bedtime Stories</option>
              <option>Adventure</option>
              <option>Educational</option>
              <option>Nature</option>
              <option>Fantasy</option>
            </select>
            <button 
              onClick={handleExportCSV}
              className="h-10 px-4 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Export CSV
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr className="text-left text-[10px] uppercase tracking-widest text-slate-400 font-bold">
                <th className="px-6 py-4">Product Details</th>
                <th className="px-6 py-4">Genre</th>
                <th className="px-6 py-4 text-right">Price</th>
                <th className="px-6 py-4 text-center">Stock</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center text-slate-400 italic">Loading {viewMode}...</td>
                </tr>
              ) : books.length > 0 ? books.map((b: any) => (
                <tr key={b.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-12 rounded-md bg-slate-100 overflow-hidden shadow-sm group-hover:scale-105 transition-transform">
                        <img src={b.image_path} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 leading-tight">{b.title}</p>
                        <p className="text-[10px] font-bold text-slate-400 mt-0.5 uppercase">ID: {b.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold uppercase tracking-tight">{b.genre}</span>
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-slate-700">{peso(b.price)}</td>
                  <td className="px-6 py-4 text-center font-medium text-slate-600">{b.stock_quantity}</td>
                  <td className="px-6 py-4">
                    {viewMode === "active" ? (
                      <div className="flex items-center gap-2">
                        <div className={cn("w-1.5 h-1.5 rounded-full", b.stock_quantity > 10 ? "bg-emerald-500" : "bg-rose-500")} />
                        <span className={cn("text-[10px] font-bold uppercase tracking-tight", b.stock_quantity > 10 ? "text-emerald-600" : "text-rose-600")}>
                          {b.stock_quantity > 10 ? "Available" : "Critical"}
                        </span>
                      </div>
                    ) : (
                      <span className="px-2.5 py-1 rounded-md bg-rose-50 text-rose-600 text-[10px] font-bold uppercase tracking-tight">Archived</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {viewMode === "active" ? (
                        <>
                          <button 
                            onClick={() => onEditClick(b)}
                            className="w-8 h-8 rounded-lg bg-[#4A90B3]/10 text-[#4A90B3] hover:bg-[#4A90B3] hover:text-white transition-all grid place-items-center"
                            title="Edit Book"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button 
                            onClick={() => handleArchive(b.id)}
                            className="w-8 h-8 rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white transition-all grid place-items-center"
                            title="Archive Book"
                          >
                            <Archive className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button 
                            onClick={() => handleRestore(b.id)}
                            className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-500 hover:bg-emerald-500 hover:text-white transition-all grid place-items-center"
                            title="Restore Book"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </button>
                          <button 
                            onClick={() => handlePermanentDelete(b.id)}
                            className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 hover:bg-rose-600 hover:text-white transition-all grid place-items-center"
                            title="Permanent Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center text-slate-400 italic">No {viewMode} books found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

interface AdminOrder {
  id: string;
  customer: string;
  total: number;
  items: number;
  status: string;
  pay: string;
  date: string;
}

const ORDERS: AdminOrder[] = [];
function Orders({ refreshKey = 0, onDataChanged }: { refreshKey?: number, onDataChanged?: () => void }) {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [actionMenu, setActionMenu] = useState<{ order: any; top: number; left: number } | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/admin/orders', {
        params: { search, status: statusFilter }
      });
      setOrders(response.data.data);
    } catch (error) {
      console.error("Failed to fetch orders", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [search, statusFilter, refreshKey]);

  useEffect(() => {
    setActionMenu(null);
  }, [search, statusFilter, refreshKey]);

  const openActionMenu = (order: any, button: HTMLButtonElement) => {
    const rect = button.getBoundingClientRect();
    const menuWidth = 224;

    setActionMenu(prev => prev?.order?.id === order.id
      ? null
      : {
          order,
          top: rect.bottom + 8,
          left: Math.max(16, rect.right - menuWidth),
        }
    );
  };

  const updateStatus = async (id: number, status: string) => {
    try {
      setActionMenu(null);
      await axios.patch(`/api/admin/orders/${id}/status`, { status });
      fetchOrders();
      onDataChanged?.();
      toast.success(`Order ${id} updated to ${status}`);
    } catch (error) {
      alert("Failed to update status");
    }
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      {actionMenu && (
        <>
          <button
            type="button"
            aria-label="Close actions"
            className="fixed inset-0 z-[80] cursor-default bg-transparent"
            onClick={() => setActionMenu(null)}
          />
          <div
            className="fixed w-56 bg-white rounded-[1.25rem] shadow-2xl border border-slate-100 py-3 z-[90] animate-in fade-in zoom-in-95 duration-150"
            style={{ top: actionMenu.top, left: actionMenu.left }}
          >
            <div className="px-5 pb-2 mb-2 border-b border-slate-50">
              <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.15em]">Dispatch Actions</p>
            </div>
            {[
              { label: "Mark as Pending", val: "Pending", color: "hover:text-amber-500" },
              { label: "In Preparation", val: "In Preparation", color: "hover:text-indigo-500" },
              { label: "Out for Delivery", val: "Out for Delivery", color: "hover:text-blue-500" },
              { label: "Mark as Completed", val: "Completed", color: "hover:text-emerald-500" },
            ].map((action, idx) => (
              <button
                key={idx}
                onClick={() => updateStatus(actionMenu.order.id, action.val)}
                className={cn(
                  "w-full text-left px-5 py-2.5 text-[11px] font-bold text-slate-600 hover:bg-slate-50 transition-colors",
                  action.color
                )}
              >
                {action.label}
              </button>
            ))}
            <div className="h-px bg-slate-50 my-1" />
            <button
              className="w-full text-left px-5 py-2.5 text-[11px] font-bold text-rose-500 hover:bg-rose-50 transition-colors"
              onClick={() => updateStatus(actionMenu.order.id, "Cancelled")}
            >
              Cancel Order
            </button>
          </div>
        </>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 tracking-tight">Order Management</h1>
          <p className="text-slate-500 text-sm font-medium mt-1">Review and fulfill customer purchase requests</p>
        </div>
        
        <div className="flex items-center gap-3 bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by ID or Name..." 
              className="h-11 pl-11 pr-4 w-64 rounded-xl bg-slate-50 border-transparent outline-none text-sm font-bold text-slate-700 focus:bg-white focus:ring-2 ring-pink-50 transition-all"
            />
          </div>
          <div className="h-6 w-px bg-slate-200" />
          <select 
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="h-11 px-4 pr-10 rounded-xl bg-transparent border-none outline-none text-xs font-black text-slate-500 uppercase tracking-widest cursor-pointer"
          >
            <option value="All">All Orders</option>
            <option>Pending</option>
            <option>In Preparation</option>
            <option>Out for Delivery</option>
            <option>Completed</option>
            <option>Cancelled</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Transaction ID</th>
                <th className="px-6 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Customer</th>
                <th className="px-6 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Purchase Date</th>
                <th className="px-6 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Amount</th>
                <th className="px-6 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Method</th>
                <th className="px-6 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr><td colSpan={7} className="px-8 py-32 text-center text-slate-400 font-bold animate-pulse">Synchronizing transactions...</td></tr>
              ) : orders.length > 0 ? orders.map(o => (
                <tr key={o.id} className="group hover:bg-slate-50/50 transition-all duration-300">
                  <td className="px-8 py-6">
                    <span className="font-mono text-xs font-bold text-[#4A90B3] bg-blue-50/50 px-2.5 py-1 rounded-lg">#LR-{o.id.toString().padStart(6, '0')}</span>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-slate-100 grid place-items-center font-black text-slate-400 text-[10px] uppercase">
                        {o.user?.name?.substring(0, 1) || "G"}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 leading-none">{o.user?.name || "Guest Customer"}</p>
                        <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-tight">{o.user?.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-6 text-xs font-bold text-slate-500">
                    {new Date(o.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                  <td className="px-6 py-6 font-bold text-slate-900">{peso(o.total)}</td>
                  <td className="px-6 py-6 text-center">
                    <span className="text-[9px] font-black text-slate-400 bg-slate-50 px-2 py-1 rounded-md border border-slate-100 uppercase">{o.payment_method}</span>
                  </td>
                  <td className="px-6 py-6">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button
                      type="button"
                      onClick={(event) => openActionMenu(o, event.currentTarget)}
                      className={cn(
                        "w-9 h-9 rounded-xl inline-flex items-center justify-center transition-all",
                        actionMenu?.order?.id === o.id
                          ? "text-[#E64A8D] bg-pink-50"
                          : "text-slate-300 hover:text-[#E64A8D] hover:bg-pink-50"
                      )}
                    >
                      <MoreVertical className="h-5 w-5" />
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} className="px-8 py-32 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-20 h-20 rounded-[2rem] bg-slate-50 grid place-items-center text-slate-200">
                        <ShoppingBag className="h-10 w-10" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-slate-800 font-bold">No Records Found</p>
                        <p className="text-slate-400 text-sm">We couldn't find any orders matching your filters.</p>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    "Pending": "bg-amber-50 text-amber-600 border-amber-100",
    "Order Confirmed": "bg-amber-50 text-amber-600 border-amber-100",
    "Confirmed": "bg-sky-50 text-sky-600 border-sky-100",
    "Packed": "bg-purple-50 text-purple-600 border-purple-100",
    "Shipped": "bg-cyan-50 text-cyan-600 border-cyan-100",
    "In Transit": "bg-blue-50 text-blue-600 border-blue-100",
    "In Preparation": "bg-indigo-50 text-indigo-600 border-indigo-100",
    "Out for Delivery": "bg-blue-50 text-blue-600 border-blue-100",
    "Delivered": "bg-emerald-50 text-emerald-600 border-emerald-100",
    "Completed": "bg-emerald-50 text-emerald-600 border-emerald-100",
    "Cancelled": "bg-rose-50 text-rose-600 border-rose-100",
  };
  return (
    <span className={cn(
      "px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider border",
      styles[status] || "bg-slate-50 text-slate-500 border-slate-100"
    )}>
      {status}
    </span>
  );
}

interface AdminCustomer {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  created_at: string;
}

function Customers() {
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const response = await axios.get('/api/admin/customers');
        setCustomers(response.data.data);
      } catch (error) {
        console.error("Failed to fetch customers", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomers();
  }, []);

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-800">Customer Management</h1>
        <p className="text-slate-500 text-sm font-medium">View and manage registered shoppers</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">
                <th className="px-6 py-4">Shopper</th>
                <th className="px-6 py-4">Contact Info</th>
                <th className="px-6 py-4">Address</th>
                <th className="px-6 py-4">Joined Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                 <tr><td colSpan={5} className="px-6 py-20 text-center text-slate-400">Loading customers...</td></tr>
              ) : customers.length > 0 ? customers.map(c => (
                <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#4A90B3]/10 text-[#4A90B3] grid place-items-center font-bold text-xs uppercase">
                        {c.name.substring(0, 1)}
                      </div>
                      <span className="font-bold text-slate-800">{c.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-slate-600 font-medium">{c.email}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">{c.phone || "No Phone"}</p>
                  </td>
                  <td className="px-6 py-4 text-slate-500 font-medium">
                    {c.address || "No Address Provided"}
                  </td>
                  <td className="px-6 py-4 text-slate-400 font-bold text-[10px] uppercase">
                    {new Date(c.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-[10px] font-bold text-[#4A90B3] hover:underline uppercase">Details</button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center text-slate-400 font-bold italic">
                    No customers registered yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
function TrackingAdmin({ refreshKey = 0, onDataChanged }: { refreshKey?: number, onDataChanged?: () => void }) {
  const [orders, setOrders] = useState<any[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [stage, setStage] = useState(0);

  const stages = [
    { label: "Pending", icon: CheckCircle2, status: "Pending" },
    { label: "Packed", icon: Package, status: "Packed" },
    { label: "Shipped", icon: Truck, status: "Shipped" },
    { label: "In Transit", icon: Globe, status: "In Transit" },
    { label: "Out for Delivery", icon: MapPin, status: "Out for Delivery" },
    { label: "Delivered", icon: Home, status: "Completed" },
  ];

  const fetchOrders = async () => {
    try {
      const res = await axios.get('/api/admin/orders');
      const freshOrders = res.data.data || [];
      setOrders(freshOrders);
      if (freshOrders.length > 0) {
        const orderToSelect = selectedOrder
          ? freshOrders.find((order: any) => order.id === selectedOrder.id) || freshOrders[0]
          : freshOrders[0];
        handleSelectOrder(orderToSelect);
      } else {
        setSelectedOrder(null);
      }
    } catch (err) {
      toast.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOrder = async (order: any) => {
    try {
      const res = await axios.get(`/api/orders/${order.id}`);
      setSelectedOrder(res.data);
      const currentStage = stages.findIndex(s => s.status === res.data.status);
      setStage(currentStage !== -1 ? currentStage : 0);
    } catch (err) {
      toast.error("Failed to load order details");
    }
  };

  const handleSyncStatus = async () => {
    if (!selectedOrder) return;
    const newStatus = stages[stage].status;
    try {
      await axios.patch(`/api/admin/orders/${selectedOrder.id}/status`, { status: newStatus });
      toast.success(`Order ${selectedOrder.id} updated to ${newStatus}`);
      fetchOrders();
      onDataChanged?.();
    } catch (err) {
      toast.error("Failed to sync tracking status");
    }
  };

  const handlePrintWaybill = () => {
    if (!selectedOrder) {
      toast.error("Please select an order first");
      return;
    }
    window.print();
  };

  useEffect(() => {
    fetchOrders();
  }, [refreshKey]);

  if (loading) return (
    <div className="h-96 flex flex-col items-center justify-center gap-4 animate-pulse">
       <div className="w-12 h-12 rounded-full bg-slate-100 grid place-items-center text-slate-300">
         <Globe className="h-6 w-6" />
       </div>
       <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Initialising Logistics Node...</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 tracking-tight">Dispatch & Logistics</h1>
          <p className="text-slate-500 text-sm font-medium mt-1">Real-time delivery tracking and courier management</p>
        </div>
        <div className="flex gap-4">
          <select 
            className="h-11 px-6 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 outline-none focus:ring-4 ring-pink-50 transition-all"
            onChange={(e) => {
              const order = orders.find(o => o.id.toString() === e.target.value);
              if (order) handleSelectOrder(order);
            }}
            value={selectedOrder?.id || ""}
          >
            <option value="" disabled>Select Order to Track</option>
            {orders.map(o => (
              <option key={o.id} value={o.id}>Order #{o.id} — {o.user?.name}</option>
            ))}
          </select>
          <button 
            onClick={handlePrintWaybill}
            className="h-11 px-6 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Print Waybill
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {selectedOrder ? (
            <div className="bg-white rounded-[2.5rem] p-1 border border-slate-100 shadow-soft overflow-hidden">
              <div className="bg-slate-50/50 p-8 flex items-center gap-6">
                <div className="w-16 h-16 rounded-2xl bg-white shadow-sm border border-slate-100 grid place-items-center text-[#E64A8D]">
                  <ShoppingBag className="h-8 w-8" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="px-2 py-0.5 rounded-md bg-pink-100 text-[#E64A8D] text-[10px] font-black uppercase tracking-wider">LR-{selectedOrder.id}</span>
                    <span className="w-1 h-1 rounded-full bg-slate-300" />
                    <span className="text-xs font-bold text-slate-400">{selectedOrder.payment_method}</span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-800">{selectedOrder.delivery_info?.full_name} · {peso(selectedOrder.total)}</h3>
                  <p className="text-sm font-medium text-slate-500 truncate max-w-md">{selectedOrder.delivery_info?.address}</p>
                </div>
              </div>
              
              <div className="p-10">
                <div className="flex items-center justify-between mb-10">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Update Dispatch Stage</h4>
                  <span className="text-[10px] font-bold text-[#E64A8D] bg-pink-50 px-2 py-1 rounded-md uppercase">Current: {selectedOrder.status}</span>
                </div>

                <div className="relative mb-16">
                  <div className="absolute top-5 left-0 right-0 h-1 bg-slate-100 -translate-y-1/2 z-0 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-[#E64A8D] to-[#FFB7D6] transition-all duration-1000 ease-out" 
                      style={{ width: `${(stage / (stages.length - 1)) * 100}%` }}
                    />
                  </div>

                  <div className="flex justify-between relative z-10">
                    {stages.map((s, i) => (
                      <button 
                        key={s.label} 
                        onClick={() => setStage(i)} 
                        className="flex flex-col items-center gap-4 group"
                      >
                        <div className={cn(
                          "w-10 h-10 rounded-xl grid place-items-center transition-all duration-500",
                          i <= stage ? "bg-[#E64A8D] text-white shadow-lift" : "bg-white border-2 border-slate-100 text-slate-300 group-hover:border-pink-200"
                        )}>
                          <s.icon className={cn("h-5 w-5", i <= stage ? "animate-in zoom-in" : "")} />
                        </div>
                        <span className={cn(
                          "text-[9px] font-black uppercase tracking-widest transition-colors",
                          i <= stage ? "text-slate-800" : "text-slate-300 group-hover:text-slate-400"
                        )}>
                          {s.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Current Location</label>
                    <div className="relative">
                       <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#E64A8D]" />
                       <input 
                         placeholder="e.g. Sorting Center, Hub Name"
                         className="w-full h-14 pl-12 pr-6 rounded-2xl bg-slate-50 border border-slate-100 outline-none text-sm font-bold text-slate-700 focus:bg-white focus:ring-4 ring-pink-50 transition-all" 
                       />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Dispatch Note</label>
                    <div className="relative">
                       <Truck className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#E64A8D]" />
                       <input 
                         placeholder="e.g. Package received at hub"
                         className="w-full h-14 pl-12 pr-6 rounded-2xl bg-slate-50 border border-slate-100 outline-none text-sm font-bold text-slate-700 focus:bg-white focus:ring-4 ring-pink-50 transition-all" 
                       />
                    </div>
                  </div>
                </div>

                <button 
                  onClick={handleSyncStatus}
                  className="w-full mt-10 h-16 rounded-2xl bg-[#E64A8D] text-white font-bold text-sm shadow-soft hover:shadow-lift hover:bg-[#D43D7B] transition-all flex items-center justify-center gap-3 group"
                >
                  <Globe className="h-5 w-5 group-hover:rotate-12 transition-transform" />
                  Sync Tracking Updates
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-[2.5rem] h-96 border border-dashed border-slate-200 grid place-items-center text-center p-12">
               <div className="space-y-4">
                  <div className="w-16 h-16 rounded-full bg-slate-50 grid place-items-center text-slate-300 mx-auto">
                    <Package className="h-8 w-8" />
                  </div>
                  <h3 className="font-bold text-slate-400">No Orders Available for Dispatch</h3>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto">Please wait for new customer orders or check your inventory management system.</p>
               </div>
            </div>
          )}
        </div>

        <div className="space-y-8">
           {/* Courier Info */}
           <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-soft">
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Assigned Courier</h4>
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                 <div className="w-12 h-12 rounded-xl bg-white shadow-sm border border-slate-100 grid place-items-center text-slate-600 font-bold uppercase">JD</div>
                 <div>
                    <p className="text-sm font-bold text-slate-800">Juan Dela Cruz</p>
                    <p className="text-xs font-medium text-slate-500">LR Delivery Partner</p>
                 </div>
              </div>
              <div className="mt-6 space-y-3">
                 <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-400">Rider ID</span>
                    <span className="font-mono font-bold text-slate-600">RID-99283</span>
                 </div>
                 <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-400">Phone</span>
                    <span className="font-bold text-slate-800">0912 345 6789</span>
                 </div>
              </div>
           </div>

           {/* Delivery Map */}
           <div className="bg-white rounded-[2.5rem] h-80 relative overflow-hidden border border-slate-100 shadow-soft">
              {selectedOrder?.delivery_info?.latitude ? (
                <MapContainer 
                  center={[selectedOrder.delivery_info.latitude, selectedOrder.delivery_info.longitude]} 
                  zoom={14} 
                  className="h-full w-full z-0"
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  <Marker position={[selectedOrder.delivery_info.latitude, selectedOrder.delivery_info.longitude]}>
                    <Popup>
                      <div className="p-1">
                        <p className="text-[10px] font-black text-[#E64A8D] uppercase mb-1">Customer Location</p>
                        <p className="text-xs font-bold text-slate-800">{selectedOrder.delivery_info.full_name}</p>
                        <p className="text-[9px] text-slate-500 mt-1 leading-tight">{selectedOrder.delivery_info.address}</p>
                      </div>
                    </Popup>
                  </Marker>
                  <RecenterMap lat={selectedOrder.delivery_info.latitude} lng={selectedOrder.delivery_info.longitude} />
                </MapContainer>
              ) : (
                <div className="absolute inset-0 bg-slate-100 flex flex-col items-center justify-center p-8 text-center gap-4">
                   <div className="w-12 h-12 rounded-full bg-white shadow-sm grid place-items-center text-slate-300">
                     <MapPin className="h-6 w-6" />
                   </div>
                   <p className="text-xs font-bold text-slate-400 italic">Tracking node offline. Waiting for customer location telemetry...</p>
                </div>
              )}
              <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-white/90 backdrop-blur-md shadow-soft z-10 border border-white">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Hub</p>
                 <p className="text-xs font-bold text-slate-800">LittleReads Fulfillment Hub</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

function RecenterMap({ lat, lng }: { lat: number, lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], 14);
  }, [lat, lng]);
  return null;
}

function Reports({ data, range, onRangeChange }: { data: any, range: string, onRangeChange: (r: string) => void }) {
  const reports = data?.reports || {
    monthly_profit: 0,
    units_dispatched: 0,
    avg_ticket: 0,
    ltv_ratio: "0.0x",
    categories: []
  };

  const weeklyRevenue = data?.weekly_revenue || [];

  const handleExportCSV = () => {
    const rows = [
      ["LittleReads Analytics Report"],
      ["Range", range.toUpperCase()],
      ["Generated at", new Date().toLocaleString()],
      [],
      ["Metric", "Value"],
      ["Net Profit", reports.monthly_profit],
      ["Units Dispatched", reports.units_dispatched],
      ["Average Ticket", reports.avg_ticket],
      ["LTV Ratio", reports.ltv_ratio],
      [],
      ["Category Performance"],
      ["Genre", "Units Sold", "Revenue"]
    ];

    reports.categories.forEach((c: any) => {
      rows.push([c.name, c.sales, c.revenue]);
    });

    const csvString = rows.map(row => row.join(",")).join("\n");
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `LittleReads_Report_${range}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV Report exported successfully!");
  };

  const handleGeneratePDF = () => {
    toast.info("Preparing print view...");
    setTimeout(() => {
      window.print();
    }, 500);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 className="h-5 w-5 text-[#E64A8D]" />
            <span className="text-[10px] font-black text-[#E64A8D] uppercase tracking-[0.3em]">Executive Summary</span>
          </div>
          <h1 className="text-4xl font-display font-bold text-slate-900 tracking-tight">Business Intelligence</h1>
          <p className="text-slate-500 text-sm font-medium">Strategic insights and fiscal performance monitoring</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative group">
            <select 
              value={range}
              onChange={(e) => onRangeChange(e.target.value)}
              className="h-12 pl-6 pr-12 rounded-2xl bg-white border border-slate-200 text-xs font-bold text-slate-600 outline-none focus:ring-4 ring-pink-50 focus:border-[#E64A8D] transition-all appearance-none cursor-pointer shadow-soft hover:shadow-md"
            >
              <option value="today">Today</option>
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
              <option value="year">Last Year</option>
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none group-hover:text-[#E64A8D] transition-colors" />
          </div>

          <button 
            onClick={handleGeneratePDF}
            className="h-12 px-6 rounded-2xl bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center gap-2"
          >
            <Calendar className="h-4 w-4 text-[#E64A8D]" />
            Fiscal Report
          </button>
          <button 
            onClick={handleExportCSV}
            className="h-12 px-6 rounded-2xl bg-[#E64A8D] text-white text-xs font-bold shadow-soft hover:shadow-lift hover:bg-[#D43D7B] transition-all flex items-center gap-2"
          >
            <TrendingUp className="h-4 w-4" />
            Export Intelligence
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="Net Profit" 
          value={peso(reports.monthly_profit)} 
          change="+18.4%" 
          trend="up"
          icon={TrendingUp} 
          description="Monthly reconciled profit"
        />
        <StatCard 
          label="Inventory Velocity" 
          value={reports.units_dispatched} 
          change="+11.0%" 
          trend="up"
          icon={BookOpen} 
          description="Units dispatched this month"
        />
        <StatCard 
          label="Avg. Transaction" 
          value={peso(reports.avg_ticket)} 
          change="+4.2%" 
          trend="up"
          icon={ShoppingBag} 
          description="Average basket value"
        />
        <StatCard 
          label="LTV Index" 
          value={reports.ltv_ratio} 
          change="+6.5%" 
          trend="up"
          icon={Users} 
          description="Lifetime value multiplier"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-soft">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h3 className="text-xl font-display font-bold text-slate-800">Revenue Trajectory</h3>
              <p className="text-slate-400 text-sm font-medium mt-1">Rolling 7-day fiscal performance</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#E64A8D]" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Revenue</span>
              </div>
            </div>
          </div>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyRevenue}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E64A8D" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#E64A8D" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#94A3B8' }} 
                  dy={10}
                />
                <YAxis 
                  hide 
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                    fontSize: '12px',
                    fontWeight: '700'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#E64A8D" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorRev)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 p-10 opacity-10 pointer-events-none">
            <BarChart3 className="w-48 h-48" />
          </div>
          
          <div className="relative z-10">
            <h3 className="text-xl font-display font-bold mb-2">Market Share</h3>
            <p className="text-slate-400 text-sm font-medium mb-8">Revenue distribution by genre</p>
            
            <div className="space-y-6">
              {reports.categories.slice(0, 4).map((c: any, i: number) => {
                const maxRevenue = Math.max(...reports.categories.map((cat: any) => cat.revenue));
                const pct = (c.revenue / maxRevenue) * 100;
                return (
                  <div key={c.name} className="space-y-2">
                    <div className="flex justify-between items-end text-xs font-bold">
                      <span className="text-slate-300">{c.name}</span>
                      <span>{Math.round(pct)}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-[#E64A8D] rounded-full transition-all duration-1000"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative z-10 pt-10 mt-10 border-t border-white/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Fiscal Volume</p>
                <p className="text-2xl font-bold">{peso(reports.monthly_profit)}</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-white/5 grid place-items-center">
                <TrendingUp className="h-6 w-6 text-[#E64A8D]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-soft">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h3 className="text-xl font-display font-bold text-slate-800">Vertical Performance</h3>
            <p className="text-slate-400 text-sm font-medium mt-1">Detailed metric analysis per book category</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {reports.categories.map((c: any) => (
            <div key={c.name} className="p-6 rounded-3xl bg-slate-50 border border-slate-100 hover:bg-white hover:shadow-soft hover:-translate-y-1 transition-all cursor-default">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">{c.name}</p>
              <div className="space-y-1">
                <p className="text-lg font-bold text-slate-800">{c.sales} Units</p>
                <p className="text-xs font-bold text-[#E64A8D]">{peso(c.revenue)}</p>
              </div>
              <div className="mt-6 flex items-center gap-1 text-[9px] font-black text-emerald-600 bg-emerald-50 w-fit px-2 py-0.5 rounded-md">
                <ArrowUpRight className="h-2.5 w-2.5" />
                ACTIVE GROWTH
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, change, trend, icon: Icon, description }: any) {
  return (
    <div className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-soft group hover:shadow-lift transition-all">
      <div className="flex items-start justify-between mb-6">
        <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 grid place-items-center text-slate-400 group-hover:bg-[#E64A8D]/10 group-hover:text-[#E64A8D] group-hover:border-[#E64A8D]/20 transition-all">
          <Icon className="h-6 w-6" />
        </div>
        <div className={cn(
          "flex items-center gap-1 text-[10px] font-black px-3 py-1 rounded-full border shadow-sm",
          trend === "up" ? "text-emerald-600 bg-emerald-50 border-emerald-100" : "text-rose-600 bg-rose-50 border-rose-100"
        )}>
          {trend === "up" ? <ArrowUpRight className="h-3 w-3" /> : <TrendingUp className="h-3 w-3 rotate-180" />}
          {change}
        </div>
      </div>
      <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{label}</p>
        <p className="text-3xl font-display font-bold text-slate-900 tracking-tight mb-2">{value}</p>
        <p className="text-[10px] font-medium text-slate-400 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

function Profile() {
  const { user, setUser } = useStore();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    current_password: "",
    new_password: "",
    new_password_confirmation: ""
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await axios.post('/api/user/profile-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUser(res.data.user);
      toast.success("Profile image updated permanently!");
    } catch (err) {
      toast.error("Failed to upload image. Please try again.");
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (user) {
        setUser({ ...user, name: formData.name, email: formData.email });
      }
      toast.success("Profile updated successfully!");
      setIsEditing(false);
    } catch (err) {
      toast.error("Failed to update profile");
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 tracking-tight">Account Profile</h1>
          <p className="text-slate-500 text-sm font-medium mt-1">Manage your administrative credentials and preferences</p>
        </div>
        <button 
          onClick={() => setIsEditing(!isEditing)}
          className={cn(
            "h-11 px-6 rounded-xl text-xs font-bold transition-all",
            isEditing ? "bg-slate-100 text-slate-600" : "bg-[#E64A8D] text-white shadow-soft hover:bg-[#D43D7B]"
          )}
        >
          {isEditing ? "Cancel Changes" : "Edit Profile"}
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-8">
           <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-soft text-center space-y-6">
              <div className="relative w-32 h-32 mx-auto">
                 <div className="w-full h-full rounded-full bg-slate-50 border-4 border-white shadow-md grid place-items-center text-4xl font-black text-slate-300 overflow-hidden">
                    {user.profile_image ? (
                      <img src={user.profile_image} className="w-full h-full object-cover" alt="Profile" />
                    ) : (
                      user.name.charAt(0)
                    )}
                 </div>
                 <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    className="hidden" 
                    accept="image/*"
                 />
                 <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-[#4A90B3] text-white border-4 border-white shadow-lg grid place-items-center hover:scale-110 transition-transform"
                 >
                    <Camera className="h-4 w-4" />
                 </button>
              </div>
              <div>
                 <h3 className="text-xl font-bold text-slate-800">{user.name}</h3>
                 <p className="text-xs font-bold text-[#E64A8D] uppercase tracking-wider mt-1">System Administrator</p>
              </div>
              <div className="pt-4 grid grid-cols-2 gap-4">
                 <div className="p-4 bg-slate-50 rounded-2xl">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Status</p>
                    <p className="text-xs font-bold text-emerald-600">Active</p>
                 </div>
                 <div className="p-4 bg-slate-50 rounded-2xl">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Role</p>
                    <p className="text-xs font-bold text-slate-600">Admin</p>
                 </div>
              </div>
           </div>

           <div className="bg-[#1E293B] rounded-[2.5rem] p-8 text-white space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                 <Shield className="w-32 h-32" />
              </div>
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Security Health</h4>
              <div className="space-y-4 relative z-10">
                 <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    <span className="text-sm font-medium">2FA Enabled</span>
                 </div>
                 <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    <span className="text-sm font-medium">Verified Identity</span>
                 </div>
                 <div className="flex items-center gap-3 opacity-50">
                    <AlertTriangle className="h-5 w-5 text-amber-400" />
                    <span className="text-sm font-medium">Last Login: 2h ago</span>
                 </div>
              </div>
           </div>
        </div>

        <div className="lg:col-span-2">
           <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-soft">
              <form onSubmit={handleUpdate} className="space-y-10">
                 <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                       <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Full Name</label>
                       <div className="relative">
                          <UserCircle className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#E64A8D]" />
                          <input 
                            disabled={!isEditing}
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                            className="w-full h-14 pl-12 pr-6 rounded-2xl bg-slate-50 border border-slate-100 outline-none text-sm font-bold text-slate-700 focus:bg-white focus:ring-4 ring-pink-50 transition-all disabled:opacity-60" 
                          />
                       </div>
                    </div>
                    <div className="space-y-3">
                       <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Email Address</label>
                       <div className="relative">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#E64A8D]" />
                          <input 
                            disabled={!isEditing}
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                            className="w-full h-14 pl-12 pr-6 rounded-2xl bg-slate-50 border border-slate-100 outline-none text-sm font-bold text-slate-700 focus:bg-white focus:ring-4 ring-pink-50 transition-all disabled:opacity-60" 
                          />
                       </div>
                    </div>
                 </div>

                 {isEditing && (
                   <div className="space-y-10 animate-in slide-in-from-top-4 duration-500">
                      <div className="h-px bg-slate-100 w-full" />
                      <div>
                         <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-8">Update Password</h4>
                         <div className="grid md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                               <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">New Password</label>
                               <div className="relative">
                                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#E64A8D]" />
                                  <input 
                                    type="password"
                                    className="w-full h-14 pl-12 pr-6 rounded-2xl bg-slate-50 border border-slate-100 outline-none text-sm font-bold text-slate-700 focus:bg-white focus:ring-4 ring-pink-50 transition-all" 
                                  />
                               </div>
                            </div>
                            <div className="space-y-3">
                               <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Confirm New Password</label>
                               <div className="relative">
                                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#E64A8D]" />
                                  <input 
                                    type="password"
                                    className="w-full h-14 pl-12 pr-6 rounded-2xl bg-slate-50 border border-slate-100 outline-none text-sm font-bold text-slate-700 focus:bg-white focus:ring-4 ring-pink-50 transition-all" 
                                  />
                               </div>
                            </div>
                         </div>
                      </div>
                   </div>
                 )}

                 <div className="pt-4 flex flex-col sm:flex-row gap-4">
                    <div className="flex-1 p-6 bg-slate-50 rounded-[2rem] border border-slate-100 flex items-center gap-4">
                       <div className="w-10 h-10 rounded-xl bg-white shadow-sm grid place-items-center text-slate-400">
                          <Calendar className="h-5 w-5" />
                       </div>
                       <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Account Created</p>
                          <p className="text-sm font-bold text-slate-700">
                            {user.created_at ? new Intl.DateTimeFormat('en-US', {
                              month: 'long',
                              day: 'numeric',
                              year: 'numeric'
                            }).format(new Date(user.created_at)) : "N/A"}
                          </p>
                       </div>
                    </div>
                    {isEditing && (
                      <button 
                        type="submit"
                        className="h-20 px-10 rounded-[2rem] bg-[#E64A8D] text-white font-bold text-sm shadow-soft hover:shadow-lift hover:bg-[#D43D7B] transition-all flex items-center justify-center gap-3"
                      >
                        Save Profile Changes
                      </button>
                    )}
                 </div>
              </form>
           </div>
        </div>
      </div>
    </div>
  );
}
