import { useState, useEffect, useMemo } from 'react';
import { HSR_CHARACTERS } from './data/characters';
import heroImage from './assets/hero.png';

// Simulated banners roadmap for testing notifications
const SIMULATED_BANNERS = [
  { 
    id: 'v4_2_p2', 
    version: '4.2', 
    phase: 'Fase 2 (Aktif Sekarang)', 
    rateUp5Star: ['evanescia', 'castorice'], 
    rateUp4Star: ['tribbie', 'sunday', 'the_dahlia'] 
  },
  { 
    id: 'v4_2_p1', 
    version: '4.2', 
    phase: 'Fase 1', 
    rateUp5Star: ['silver_wolf_999', 'trailblazer_elation'], 
    rateUp4Star: ['sparxie', 'ashveil'] 
  },
  { 
    id: 'v4_1_p1', 
    version: '4.1', 
    phase: 'Fase 1', 
    rateUp5Star: ['ashveil', 'hyacine'], 
    rateUp4Star: ['boothill', 'moze'] 
  },
  { 
    id: 'v4_0_p1', 
    version: '4.0', 
    phase: 'Fase 1', 
    rateUp5Star: ['yao_guang', 'sparxie'], 
    rateUp4Star: ['cerydra', 'rappa'] 
  },
  { 
    id: 'v3_8_p1', 
    version: '3.8', 
    phase: 'Fase 1', 
    rateUp5Star: ['the_dahlia'], 
    rateUp4Star: ['firefly', 'sunday'] 
  },
  { 
    id: 'v3_7_p1', 
    version: '3.7', 
    phase: 'Fase 1', 
    rateUp5Star: ['cyrene'], 
    rateUp4Star: ['evernight', 'aglaea'] 
  },
  { 
    id: 'v3_6_p1', 
    version: '3.6', 
    phase: 'Fase 1', 
    rateUp5Star: ['evernight'], 
    rateUp4Star: ['castorice', 'hyacine'] 
  },
  { 
    id: 'v3_3_p1', 
    version: '3.3', 
    phase: 'Fase 1', 
    rateUp5Star: ['hyacine', 'the_herta'], 
    rateUp4Star: ['cipher', 'aglaea'] 
  },
  { 
    id: 'v3_2_p1', 
    version: '3.2', 
    phase: 'Fase 1', 
    rateUp5Star: ['castorice', 'anaxa'], 
    rateUp4Star: ['aglaea', 'tribbie'] 
  },
  { 
    id: 'v3_0_p1', 
    version: '3.0', 
    phase: 'Fase 1', 
    rateUp5Star: ['the_herta', 'aglaea'], 
    rateUp4Star: ['march_7th', 'herta'] 
  },
];

// Helper to get element color styles
const getElementColorClass = (element) => {
  switch (element) {
    case 'Physical': return 'element-physical';
    case 'Fire': return 'element-fire';
    case 'Ice': return 'element-ice';
    case 'Lightning': return 'element-lightning';
    case 'Wind': return 'element-wind';
    case 'Quantum': return 'element-quantum';
    case 'Imaginary': return 'element-imaginary';
    default: return '';
  }
};

export default function App() {
  // Load initial states from localStorage if available
  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem('hsr_wishlist');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    // Default pre-populated wishlist matching user's exact Remembrance scenario
    return [
      {
        id: 'cyrene',
        pity: 35,
        tickets: 15,
        jades: 3200, // 20 pulls
        isGuaranteed: false,
        notifyEmail: true,
        notifyWeb: true
      }
    ];
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [userEmail, setUserEmail] = useState(() => {
    return localStorage.getItem('hsr_user_email') || 'trailblazer@astralexpress.com';
  });

  const [currentBannerIndex, setCurrentBannerIndex] = useState(0); // Default to v4.2 p2
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('hsr_notifications');
    return saved ? JSON.parse(saved) : [
      { id: 'welcome', text: 'Selamat datang di Astral Wishlist! Atur target tabungan gachamu di sini.', time: new Date().toLocaleTimeString(), type: 'info' }
    ];
  });

  const [sentEmails, setSentEmails] = useState(() => {
    const saved = localStorage.getItem('hsr_sent_emails');
    return saved ? JSON.parse(saved) : [];
  });

  // Archive filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterElement, setFilterElement] = useState('All');
  const [filterPath, setFilterPath] = useState('All');
  const [filterRarity, setFilterRarity] = useState('All');
  const [filterVersion, setFilterVersion] = useState('All');

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('hsr_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('hsr_user_email', userEmail);
  }, [userEmail]);

  useEffect(() => {
    localStorage.setItem('hsr_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('hsr_sent_emails', JSON.stringify(sentEmails));
  }, [sentEmails]);

  const activeBanner = SIMULATED_BANNERS[currentBannerIndex];

  // Check rate-up alert logic when active banner changes
  useEffect(() => {
    if (!activeBanner) return;

    wishlist.forEach(item => {
      const isFeatured5Star = activeBanner.rateUp5Star.includes(item.id);
      const isFeatured4Star = activeBanner.rateUp4Star.includes(item.id);

      if (isFeatured5Star || isFeatured4Star) {
        const charData = HSR_CHARACTERS.find(c => c.id === item.id);
        const bannerText = `Versi ${activeBanner.version} ${activeBanner.phase}`;
        
        // Website alert
        if (item.notifyWeb) {
          const alertId = `${item.id}-${activeBanner.id}-${Date.now()}`;
          // Check if this alert was already sent recently
          setNotifications(prev => {
            if (prev.some(n => n.id.startsWith(`${item.id}-${activeBanner.id}`))) return prev;
            return [
              {
                id: alertId,
                text: `✦ ALERT BANNER: ${charData.name} sedang rate-up pada banner ${bannerText}!`,
                time: new Date().toLocaleTimeString(),
                type: 'gacha'
              },
              ...prev
            ];
          });
        }

        // Email Alert Simulation
        if (item.notifyEmail) {
          const emailId = `${item.id}-${activeBanner.id}-${Date.now()}`;
          setSentEmails(prev => {
            if (prev.some(e => e.id.startsWith(`${item.id}-${activeBanner.id}`))) return prev;
            return [
              {
                id: emailId,
                to: userEmail,
                subject: `[Astral Wishlist] Banner ${charData.name} Telah Tiba! ✦`,
                body: `Halo Trailblazer! Kami mendeteksi bahwa karakter wishlist-mu: ${charData.name} (${charData.rarity}★ ${charData.element}) sedang rate-up di banner aktif saat ini (${bannerText}). Jangan lewatkan kesempatan ini! Total tabunganmu saat ini siap digunakan.`,
                time: new Date().toLocaleString()
              },
              ...prev
            ];
          });
        }
      }
    });
  }, [currentBannerIndex, wishlist, userEmail]);

  // Handle wishlist management
  const handleAddToWishlist = (charId) => {
    if (wishlist.some(item => item.id === charId)) return;
    const newItem = {
      id: charId,
      pity: 0,
      tickets: 0,
      jades: 0,
      isGuaranteed: false,
      notifyEmail: true,
      notifyWeb: true
    };
    setWishlist([...wishlist, newItem]);
    
    const char = HSR_CHARACTERS.find(c => c.id === charId);
    setNotifications(prev => [
      {
        id: `add-${charId}-${Date.now()}`,
        text: `Karakter ${char.name} ditambahkan ke Target Gacha.`,
        time: new Date().toLocaleTimeString(),
        type: 'success'
      },
      ...prev
    ]);
  };

  const handleRemoveFromWishlist = (charId) => {
    setWishlist(wishlist.filter(item => item.id !== charId));
    const char = HSR_CHARACTERS.find(c => c.id === charId);
    setNotifications(prev => [
      {
        id: `remove-${charId}-${Date.now()}`,
        text: `Karakter ${char?.name || charId} dihapus dari wishlist.`,
        time: new Date().toLocaleTimeString(),
        type: 'warning'
      },
      ...prev
    ]);
  };

  const handleUpdateWishlistItem = (charId, fields) => {
    setWishlist(wishlist.map(item => {
      if (item.id === charId) {
        return { ...item, ...fields };
      }
      return item;
    }));
  };

  // Filtered characters list for Archive
  const filteredCharacters = useMemo(() => {
    return HSR_CHARACTERS.filter(char => {
      const matchesSearch = char.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesElement = filterElement === 'All' || char.element === filterElement;
      const matchesPath = filterPath === 'All' || char.path === filterPath;
      const matchesRarity = filterRarity === 'All' || char.rarity.toString() === filterRarity;
      
      let matchesVersion = true;
      if (filterVersion !== 'All') {
        const major = filterVersion.charAt(0); // "1", "2", "3", "4"
        matchesVersion = char.version.startsWith(major);
      }

      return matchesSearch && matchesElement && matchesPath && matchesRarity && matchesVersion;
    });
  }, [searchQuery, filterElement, filterPath, filterRarity, filterVersion]);

  // Calculations for savings
  const totalStats = useMemo(() => {
    let totalJades = 0;
    let totalTickets = 0;
    wishlist.forEach(item => {
      totalJades += Number(item.jades) || 0;
      totalTickets += Number(item.tickets) || 0;
    });
    const totalPulls = totalTickets + Math.floor(totalJades / 160);
    return {
      jades: totalJades,
      tickets: totalTickets,
      pulls: totalPulls
    };
  }, [wishlist]);

  // Clean notifications
  const clearNotifications = () => {
    setNotifications([]);
  };

  return (
    <div className="min-h-screen bg-cosmic text-slate-200 font-sans pb-12">
      {/* Top Header */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl text-amber-400 font-bold animate-pulse text-glow">✦</span>
            <div>
              <h1 className="text-xl font-bold tracking-wider text-white font-display">ASTRAL WISHLIST</h1>
              <p className="text-xs text-amber-500 font-medium tracking-widest uppercase">HSR Pity & Savings Planner</p>
            </div>
          </div>
          
          {/* Navigation Tabs */}
          <nav className="flex bg-slate-900 border border-slate-800 p-1 rounded-lg">
            <button 
              onClick={() => setActiveTab('dashboard')} 
              className={`px-4 py-1.5 rounded-md text-xs font-semibold tracking-wider transition-all duration-300 ${activeTab === 'dashboard' ? 'bg-amber-500 text-slate-950 shadow-md font-bold' : 'text-slate-400 hover:text-white'}`}
            >
              DASHBOARD
            </button>
            <button 
              onClick={() => setActiveTab('wishlist')} 
              className={`px-4 py-1.5 rounded-md text-xs font-semibold tracking-wider transition-all duration-300 ${activeTab === 'wishlist' ? 'bg-amber-500 text-slate-950 shadow-md font-bold' : 'text-slate-400 hover:text-white'}`}
            >
              NABUNG PITY ({wishlist.length})
            </button>
            <button 
              onClick={() => setActiveTab('archive')} 
              className={`px-4 py-1.5 rounded-md text-xs font-semibold tracking-wider transition-all duration-300 ${activeTab === 'archive' ? 'bg-amber-500 text-slate-950 shadow-md font-bold' : 'text-slate-400 hover:text-white'}`}
            >
              ARSIP KARAKTER
            </button>
            <button 
              onClick={() => setActiveTab('settings')} 
              className={`px-4 py-1.5 rounded-md text-xs font-semibold tracking-wider transition-all duration-300 ${activeTab === 'settings' ? 'bg-amber-500 text-slate-950 shadow-md font-bold' : 'text-slate-400 hover:text-white'}`}
            >
              SIMULASI & SETTINGS
            </button>
          </nav>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 mt-8">
        
        {/* TAB 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8 animate-fade-in">
            {/* Hero Section */}
            <div className="relative rounded-2xl overflow-hidden border border-slate-800 shadow-2xl h-64 md:h-80 flex items-end">
              <img 
                src={heroImage} 
                alt="Astral Express Cosmic Journey" 
                className="absolute inset-0 w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"></div>
              
              <div className="relative p-6 md:p-8 space-y-2 max-w-2xl">
                <span className="bg-amber-500/20 text-amber-400 text-xs px-2.5 py-1 rounded-full font-bold border border-amber-500/30">
                  ✦ TARGET OPERASI: TABUNGAN AKTIF
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-white font-display">Siapkan Pity, Amankan Karakter Impian!</h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Jangan buang Stellar Jade berharga untuk "membangun pity" di banner yang salah. Wishlist karakter idamanmu (seperti support Remembrance <span className="text-cyan-400 font-bold">Cyrene</span>), track tabunganmu, dan dapatkan notifikasi saat banner mereka kembali!
                </p>
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="panel-glass p-6 rounded-xl flex items-center gap-4">
                <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-500 text-2xl font-bold">
                  ✦
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Karakter Diincar</div>
                  <div className="text-2xl font-bold text-white font-display">{wishlist.length} Karakter</div>
                </div>
              </div>
              <div className="panel-glass p-6 rounded-xl flex items-center gap-4">
                <div className="p-3.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-2xl font-bold">
                  💎
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Stellar Jade</div>
                  <div className="text-2xl font-bold text-white font-display">{totalStats.jades.toLocaleString()}</div>
                </div>
              </div>
              <div className="panel-glass p-6 rounded-xl flex items-center gap-4">
                <div className="p-3.5 rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-400 text-2xl font-bold">
                  🎫
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Tabungan Gacha</div>
                  <div className="text-2xl font-bold text-white font-display">{totalStats.pulls} Pulls</div>
                </div>
              </div>
            </div>

            {/* Banner & Alerts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Active Banner Showcase */}
              <div className="lg:col-span-2 panel-glass p-6 rounded-xl space-y-6">
                <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white font-display">Banner Warp Aktif</h3>
                    <p className="text-xs text-slate-400">Roadmap simulasi banner untuk deteksi notifikasi</p>
                  </div>
                  <div className="text-right">
                    <span className="bg-slate-800 text-slate-300 text-xs px-3 py-1 rounded font-bold">
                      Patch {activeBanner?.version}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-950/50 border border-slate-800/80 rounded-xl p-5 relative overflow-hidden">
                  <div className="absolute right-0 top-0 opacity-10 text-9xl font-extrabold text-slate-500 pointer-events-none">
                    {activeBanner?.version}
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <span className="text-xs font-semibold text-amber-500 tracking-wider uppercase">Fase Banner</span>
                      <h4 className="text-xl font-extrabold text-white">{activeBanner?.phase}</h4>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                      <div>
                        <div className="text-xs font-semibold text-slate-400 mb-2">★5 Rate-up (Terbatas)</div>
                        <div className="space-y-2">
                          {activeBanner?.rateUp5Star.map(charId => {
                            const char = HSR_CHARACTERS.find(c => c.id === charId);
                            const isWishlisted = wishlist.some(item => item.id === charId);
                            return (
                              <div key={charId} className={`p-2.5 rounded-lg border flex items-center justify-between ${isWishlisted ? 'bg-amber-500/10 border-amber-500/50' : 'bg-slate-900/60 border-slate-800'}`}>
                                <div>
                                  <span className="text-sm font-bold text-slate-200">{char?.name || charId}</span>
                                  <span className="text-[10px] block text-cyan-400">{char?.element} • {char?.path}</span>
                                </div>
                                {isWishlisted && (
                                  <span className="bg-amber-500 text-slate-950 text-[10px] font-extrabold px-1.5 py-0.5 rounded">
                                    IN WISHLIST
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <div className="text-xs font-semibold text-slate-400 mb-2">★4 Rate-up</div>
                        <div className="grid grid-cols-1 gap-2">
                          {activeBanner?.rateUp4Star.map(charId => {
                            const char = HSR_CHARACTERS.find(c => c.id === charId);
                            const isWishlisted = wishlist.some(item => item.id === charId);
                            return (
                              <div key={charId} className={`p-2 rounded border flex items-center justify-between text-xs ${isWishlisted ? 'bg-amber-500/10 border-amber-500/50' : 'bg-slate-900/40 border-slate-800'}`}>
                                <span className="font-semibold text-slate-300">{char?.name || charId}</span>
                                {isWishlisted && (
                                  <span className="bg-amber-500 text-slate-950 text-[8px] font-extrabold px-1 rounded">
                                    IN WISHLIST
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center gap-4 bg-slate-950/40 p-4 rounded-xl border border-slate-800/60">
                  <div className="text-xs text-slate-400 max-w-md">
                    Ganti fase banner untuk mensimulasikan pergantian patch HSR dan memicu email/notifikasi di wishlistmu.
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setCurrentBannerIndex(prev => Math.min(SIMULATED_BANNERS.length - 1, prev + 1))}
                      disabled={currentBannerIndex === SIMULATED_BANNERS.length - 1}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-xs font-bold rounded transition-colors"
                    >
                      ← Banner Lama
                    </button>
                    <button 
                      onClick={() => setCurrentBannerIndex(prev => Math.max(0, prev - 1))}
                      disabled={currentBannerIndex === 0}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 disabled:opacity-30 text-xs font-bold rounded transition-colors"
                    >
                      Banner Baru →
                    </button>
                  </div>
                </div>
              </div>

              {/* Real-time Notifications Feed */}
              <div className="panel-glass p-6 rounded-xl flex flex-col h-[400px]">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
                  <h3 className="text-md font-bold text-white font-display flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-ping"></span>
                    Log Notifikasi Sistem
                  </h3>
                  {notifications.length > 0 && (
                    <button 
                      onClick={clearNotifications}
                      className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
                    >
                      Hapus Semua
                    </button>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                  {notifications.length === 0 ? (
                    <div className="text-center text-slate-600 text-xs py-16">
                      Tidak ada log notifikasi baru.
                    </div>
                  ) : (
                    notifications.map(note => (
                      <div 
                        key={note.id} 
                        className={`p-3 rounded-lg border text-xs leading-relaxed transition-all ${
                          note.type === 'gacha' 
                            ? 'bg-amber-500/10 border-amber-500/30 text-amber-300' 
                            : note.type === 'success'
                            ? 'bg-green-500/10 border-green-500/20 text-green-400'
                            : note.type === 'warning'
                            ? 'bg-red-500/10 border-red-500/20 text-red-400'
                            : 'bg-slate-900/60 border-slate-800 text-slate-300'
                        }`}
                      >
                        <div className="flex justify-between font-bold mb-1 opacity-70">
                          <span>{note.type === 'gacha' ? '✦ WARP DETECTED' : 'SYSTEM INFO'}</span>
                          <span>{note.time}</span>
                        </div>
                        {note.text}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: WISHLIST TRACKER & PITY PLANNER */}
        {activeTab === 'wishlist' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-2xl font-bold text-white font-display">Target Operasi (Wishlist)</h2>
                <p className="text-xs text-slate-400">Atur pity dan tabungan Stellar Jade untuk masing-masing karakter di bawah.</p>
              </div>
              <button 
                onClick={() => setActiveTab('archive')} 
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 rounded text-xs font-bold transition-all shadow-lg shadow-amber-500/10 glow-amber-hover"
              >
                + Cari & Tambah Karakter
              </button>
            </div>

            {wishlist.length === 0 ? (
              <div className="panel-glass rounded-xl p-12 text-center text-slate-400 space-y-4">
                <div className="text-4xl">🌌</div>
                <h3 className="text-lg font-bold text-white">Wishlist Kosong</h3>
                <p className="text-xs max-w-md mx-auto">
                  Belum ada karakter yang kamu targetkan. Silakan buka tab <strong>Arsip Karakter</strong> untuk menambahkan target tabunganmu!
                </p>
                <button 
                  onClick={() => setActiveTab('archive')} 
                  className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded text-xs font-bold transition-colors"
                >
                  Buka Arsip Karakter
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {wishlist.map(item => {
                  const char = HSR_CHARACTERS.find(c => c.id === item.id);
                  if (!char) return null;

                  const elementClass = getElementColorClass(char.element);
                  
                  // Calculations
                  const pity = Number(item.pity) || 0;
                  const tickets = Number(item.tickets) || 0;
                  const jades = Number(item.jades) || 0;
                  const totalSavedPulls = tickets + Math.floor(jades / 160);
                  
                  // Target settings
                  const isGuaranteed = item.isGuaranteed;
                  const worstCaseTargetPulls = isGuaranteed ? (90 - pity) : (180 - pity);
                  const averageTargetPulls = isGuaranteed ? Math.max(0, 75 - pity) : Math.max(0, 115 - pity);
                  
                  const targetPulls = worstCaseTargetPulls;
                  const pullsShortfall = Math.max(0, targetPulls - totalSavedPulls);
                  const jadesShortfall = pullsShortfall * 160;

                  // Progress percent
                  const progressPercent = Math.min(100, Math.round((totalSavedPulls / targetPulls) * 100));

                  const isOnCurrentBanner = activeBanner.rateUp5Star.includes(char.id) || activeBanner.rateUp4Star.includes(char.id);

                  return (
                    <div 
                      key={item.id} 
                      className={`panel-glass rounded-2xl overflow-hidden border-t-4 transition-all duration-300 ${elementClass}`}
                      style={{ borderTopColor: 'var(--element-color)' }}
                    >
                      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                        
                        {/* Column 1: Info Karakter */}
                        <div className="lg:col-span-3 space-y-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h3 className="text-xl font-bold text-white font-display">{char.name}</h3>
                              <span className="text-[10px] bg-slate-800 text-slate-300 font-bold px-2 py-0.5 rounded">
                                v{char.version}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span 
                                className="text-xs font-bold px-2 py-0.5 rounded-full"
                                style={{ backgroundColor: 'var(--element-bg)', color: 'var(--element-color)', border: '1px solid var(--element-glow)' }}
                              >
                                {char.element}
                              </span>
                              <span className="text-xs text-slate-400 font-medium">
                                Path: {char.path}
                              </span>
                            </div>
                            <div className="text-amber-400 font-bold text-sm tracking-widest">
                              {'★'.repeat(char.rarity)}
                            </div>
                          </div>

                          <div className="pt-2">
                            {isOnCurrentBanner ? (
                              <div className="bg-amber-500/10 border border-amber-500/50 p-2.5 rounded-lg text-xs text-amber-400 animate-pulse-slow">
                                <strong>⚠️ Rerunning Sekarang!</strong> Banner karakter ini sedang aktif. Segera selesaikan gachamu!
                              </div>
                            ) : (
                              <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg text-xs text-slate-400">
                                <strong>Status:</strong> Menunggu rerun patch berikutnya.
                              </div>
                            )}
                          </div>

                          <button 
                            onClick={() => handleRemoveFromWishlist(item.id)}
                            className="text-xs text-red-400 hover:text-red-300 transition-colors flex items-center gap-1 font-semibold"
                          >
                            🗑 Hapus Target Wishlist
                          </button>
                        </div>

                        {/* Column 2: Inputs Form */}
                        <div className="lg:col-span-5 bg-slate-950/40 p-4 rounded-xl border border-slate-800/80 space-y-4">
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-900 pb-2">
                            Update Finansial & Pity
                          </h4>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[11px] font-bold text-slate-400 mb-1">
                                Pity Saat Ini (0 - 89)
                              </label>
                              <input 
                                type="number" 
                                min="0" 
                                max="89"
                                value={item.pity}
                                onChange={(e) => handleUpdateWishlistItem(item.id, { pity: Math.min(89, Math.max(0, parseInt(e.target.value) || 0)) })}
                                className="w-full bg-slate-900 border border-slate-850 rounded p-2 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-slate-400 mb-1">
                                Garansi Rate-Up?
                              </label>
                              <button 
                                onClick={() => handleUpdateWishlistItem(item.id, { isGuaranteed: !item.isGuaranteed })}
                                className={`w-full text-xs font-bold py-2 px-3 rounded border transition-colors ${
                                  item.isGuaranteed 
                                    ? 'bg-amber-500 border-amber-500 text-slate-950' 
                                    : 'bg-slate-900 border-slate-850 text-slate-400 hover:text-white'
                                }`}
                              >
                                {item.isGuaranteed ? 'GARANSI: YA' : '50 / 50 (ACAK)'}
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[11px] font-bold text-slate-400 mb-1">
                                Tiket Tersimpan (Passes)
                              </label>
                              <input 
                                type="number" 
                                min="0"
                                value={item.tickets}
                                onChange={(e) => handleUpdateWishlistItem(item.id, { tickets: Math.max(0, parseInt(e.target.value) || 0) })}
                                className="w-full bg-slate-900 border border-slate-850 rounded p-2 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-slate-400 mb-1">
                                Stellar Jade Tersimpan
                              </label>
                              <input 
                                type="number" 
                                min="0"
                                value={item.jades}
                                onChange={(e) => handleUpdateWishlistItem(item.id, { jades: Math.max(0, parseInt(e.target.value) || 0) })}
                                className="w-full bg-slate-900 border border-slate-850 rounded p-2 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                              />
                            </div>
                          </div>

                          <div className="border-t border-slate-900 pt-3 flex flex-wrap gap-4 justify-between items-center text-xs">
                            <span className="font-bold text-slate-400">Metode Notifikasi:</span>
                            <div className="flex gap-3">
                              <label className="flex items-center gap-1.5 cursor-pointer text-slate-300">
                                <input 
                                  type="checkbox" 
                                  checked={item.notifyWeb}
                                  onChange={(e) => handleUpdateWishlistItem(item.id, { notifyWeb: e.target.checked })}
                                  className="accent-amber-500"
                                />
                                Website
                              </label>
                              <label className="flex items-center gap-1.5 cursor-pointer text-slate-300">
                                <input 
                                  type="checkbox" 
                                  checked={item.notifyEmail}
                                  onChange={(e) => handleUpdateWishlistItem(item.id, { notifyEmail: e.target.checked })}
                                  className="accent-amber-500"
                                />
                                Email
                              </label>
                            </div>
                          </div>
                        </div>

                        {/* Column 3: Savings Target Analysis */}
                        <div className="lg:col-span-4 flex flex-col justify-between space-y-4">
                          <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 space-y-3">
                            <div className="flex justify-between items-center text-xs font-bold text-slate-400">
                              <span>TABUNGAN KAMU</span>
                              <span className="text-white">{totalSavedPulls} Pulls</span>
                            </div>

                            <div className="space-y-1">
                              <div className="flex justify-between text-xs text-slate-300">
                                <span>Target Maksimal (Safe Roll):</span>
                                <span className="font-bold">{targetPulls} Pulls</span>
                              </div>
                              <div className="flex justify-between text-xs text-slate-300">
                                <span>Target Rata-Rata (Avg Roll):</span>
                                <span className="font-bold">{averageTargetPulls} Pulls</span>
                              </div>
                            </div>

                            <div className="border-t border-slate-900 pt-2 text-xs">
                              {pullsShortfall === 0 ? (
                                <div className="text-green-400 font-bold">
                                  ✓ Target Tercapai! Tabunganmu siap mengamankan karakter.
                                </div>
                              ) : (
                                <div className="text-slate-300 space-y-1">
                                  <div>Kekurangan: <strong className="text-amber-500">{pullsShortfall} Pulls</strong></div>
                                  <div className="text-[10px] text-slate-400">
                                    Butuh tambahan <strong className="text-cyan-400">{jadesShortfall.toLocaleString()}</strong> Stellar Jade.
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Progress Meter */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between items-end text-xs font-bold">
                              <span className="text-slate-400">Kesiapan Tabungan Gacha</span>
                              <span style={{ color: 'var(--element-color)' }}>{progressPercent}%</span>
                            </div>
                            <div className="w-full bg-slate-900 rounded-full h-3.5 border border-slate-800 overflow-hidden">
                              <div 
                                className="h-full rounded-full transition-all duration-500" 
                                style={{ 
                                  width: `${progressPercent}%`, 
                                  backgroundColor: 'var(--element-color)',
                                  boxShadow: '0 0 10px var(--element-glow)'
                                }}
                              ></div>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CHARACTER ARCHIVE */}
        {activeTab === 'archive' && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-bold text-white font-display">Arsip Karakter Honkai: Star Rail</h2>
              <p className="text-xs text-slate-400">Daftar lengkap seluruh karakter HSR dari Patch 1.0 sampai Patch 4.2 terbaru.</p>
            </div>

            {/* Filter Panel */}
            <div className="panel-glass p-5 rounded-xl space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Search */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-400 mb-1">Cari Karakter</label>
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Masukkan nama karakter (misal: Cyrene, Evernight...)"
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>
                {/* Patch Version */}
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Patch Era</label>
                  <select 
                    value={filterVersion} 
                    onChange={(e) => setFilterVersion(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                  >
                    <option value="All">Semua Patch (1.0 - 4.2)</option>
                    <option value="1.x">Patch 1.x Era</option>
                    <option value="2.x">Patch 2.x Era</option>
                    <option value="3.x">Patch 3.x Era</option>
                    <option value="4.x">Patch 4.x Era</option>
                  </select>
                </div>
                {/* Rarity */}
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Bintang Rarity</label>
                  <select 
                    value={filterRarity} 
                    onChange={(e) => setFilterRarity(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                  >
                    <option value="All">Semua Rarity</option>
                    <option value="5">Bintang 5 (★5)</option>
                    <option value="4">Bintang 4 (★4)</option>
                  </select>
                </div>
              </div>

              {/* Elements & Paths Buttons */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-slate-900">
                {/* Elements */}
                <div>
                  <span className="block text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-wider">Elemen</span>
                  <div className="flex flex-wrap gap-1.5">
                    {['All', 'Physical', 'Fire', 'Ice', 'Lightning', 'Wind', 'Quantum', 'Imaginary'].map(el => (
                      <button 
                        key={el}
                        onClick={() => setFilterElement(el)}
                        className={`px-2.5 py-1 text-xs rounded border transition-colors ${
                          filterElement === el 
                            ? 'bg-amber-500 border-amber-500 text-slate-950 font-bold' 
                            : 'bg-slate-950 border-slate-850 hover:border-slate-700 text-slate-400 hover:text-white'
                        }`}
                      >
                        {el === 'All' ? 'Semua' : el}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Paths */}
                <div>
                  <span className="block text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-wider">Path</span>
                  <div className="flex flex-wrap gap-1.5">
                    {['All', 'Destruction', 'Hunt', 'Erudition', 'Harmony', 'Nihility', 'Preservation', 'Abundance', 'Remembrance', 'Elation'].map(path => (
                      <button 
                        key={path}
                        onClick={() => setFilterPath(path)}
                        className={`px-2.5 py-1 text-xs rounded border transition-colors ${
                          filterPath === path 
                            ? 'bg-amber-500 border-amber-500 text-slate-950 font-bold' 
                            : 'bg-slate-950 border-slate-850 hover:border-slate-700 text-slate-400 hover:text-white'
                        }`}
                      >
                        {path === 'All' ? 'Semua' : path}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Archive Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {filteredCharacters.map(char => {
                const isWishlisted = wishlist.some(item => item.id === char.id);
                const elementClass = getElementColorClass(char.element);
                
                return (
                  <div 
                    key={char.id} 
                    className={`panel-glass rounded-xl p-4 flex flex-col justify-between element-glow-card ${elementClass}`}
                  >
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold bg-slate-900 text-slate-400 px-1.5 py-0.5 rounded">
                          v{char.version}
                        </span>
                        <span 
                          className="text-[9px] font-extrabold px-1.5 rounded-full"
                          style={{ backgroundColor: 'var(--element-bg)', color: 'var(--element-color)', border: '1px solid var(--element-glow)' }}
                        >
                          {char.element}
                        </span>
                      </div>

                      <div>
                        <h4 className="font-bold text-white text-sm line-clamp-1">{char.name}</h4>
                        <div className="text-[10px] text-slate-400">{char.path}</div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-900 space-y-2">
                      <div className="text-amber-500 text-xs font-bold tracking-wide">
                        {'★'.repeat(char.rarity)}
                      </div>

                      {isWishlisted ? (
                        <button 
                          onClick={() => handleRemoveFromWishlist(char.id)}
                          className="w-full bg-amber-500/10 border border-amber-500/35 hover:bg-red-500/20 hover:border-red-500/30 text-amber-400 hover:text-red-400 text-[10px] py-1.5 font-bold rounded transition-colors"
                        >
                          ✓ DI WISHLIST
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleAddToWishlist(char.id)}
                          className="w-full bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white text-[10px] py-1.5 font-bold rounded transition-colors"
                        >
                          + TAMBAH TARGET
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredCharacters.length === 0 && (
              <div className="text-center py-16 text-slate-500 text-xs">
                Tidak menemukan karakter yang cocok dengan kriteria pencarian/filter.
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SETTINGS & NOTIFICATION SIMULATOR */}
        {activeTab === 'settings' && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-bold text-white font-display">Simulasi Notifikasi & Pengaturan</h2>
              <p className="text-xs text-slate-400">Atur profil notifikasi dan simulasikan bagaimana sistem mendeteksi rate-up banner.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Profile Config */}
              <div className="panel-glass p-6 rounded-xl space-y-4">
                <h3 className="text-md font-bold text-white font-display border-b border-slate-900 pb-2">
                  Profil Notifikasi Email
                </h3>
                
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">
                      Email Tujuan Notifikasi
                    </label>
                    <input 
                      type="email" 
                      value={userEmail}
                      onChange={(e) => setUserEmail(e.target.value)}
                      placeholder="contoh@domain.com"
                      className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                    />
                    <p className="text-[10px] text-slate-500 mt-1.5">
                      Alamat ini akan digunakan untuk mengirimkan simulasi email saat karakter di wishlist rate-up.
                    </p>
                  </div>
                </div>
              </div>

              {/* Banner Simulation Guide */}
              <div className="panel-glass p-6 rounded-xl space-y-4">
                <h3 className="text-md font-bold text-white font-display border-b border-slate-900 pb-2">
                  Cara Kerja Simulasi Banner
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Web ini mendeteksi banner yang sedang aktif di simulator. Bila kamu menambahkan karakter seperti <strong className="text-cyan-400">Cyrene</strong> ke wishlist, kamu bisa pergi ke **Dashboard** lalu ganti fase ke banner **Patch 3.7 Fase 1**.
                </p>
                <p className="text-xs text-slate-400 leading-relaxed font-bold text-amber-500">
                  ✦ Sistem akan mendeteksi kecocokan secara instan, memunculkan notifikasi merah di website, dan menulis log email di bawah!
                </p>
              </div>
            </div>

            {/* Email Dispatch Logs */}
            <div className="panel-glass p-6 rounded-xl space-y-4">
              <div className="flex justify-between items-center border-b border-slate-900 pb-2">
                <h3 className="text-md font-bold text-white font-display">
                  Simulasi Pengiriman Email (History)
                </h3>
                {sentEmails.length > 0 && (
                  <button 
                    onClick={() => setSentEmails([])}
                    className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    Bersihkan Log
                  </button>
                )}
              </div>

              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {sentEmails.length === 0 ? (
                  <div className="text-center text-slate-600 text-xs py-12">
                    Belum ada simulasi email yang terkirim. Tambahkan karakter ke wishlist lalu ubah fase banner untuk memicu pengiriman email.
                  </div>
                ) : (
                  sentEmails.map(email => (
                    <div key={email.id} className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-4 text-xs space-y-2">
                      <div className="flex justify-between font-bold text-slate-400 border-b border-slate-900 pb-1.5">
                        <span>KE: {email.to}</span>
                        <span>{email.time}</span>
                      </div>
                      <div>
                        <strong className="text-amber-500">Subjek:</strong> {email.subject}
                      </div>
                      <div className="text-slate-300 pt-1 leading-relaxed whitespace-pre-line bg-slate-950 p-2.5 rounded border border-slate-900 font-mono text-[10px]">
                        {email.body}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}