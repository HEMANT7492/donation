import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function DonationPlatform() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("dc_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [view, setView] = useState("home");
  const [campaigns, setCampaigns] = useState(sampleCampaigns());
  const [query, setQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [donateModalOpen, setDonateModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem("dc_history");
    return saved ? JSON.parse(saved) : [];
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("dc_history", JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem("dc_user", JSON.stringify(user));
  }, [user]);

  
  const visible = campaigns.filter((c) => {
    if (filterCategory !== "all" && c.category !== filterCategory) return false;
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      c.title.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.ngo.toLowerCase().includes(q)
    );
  });

  function openDonate(campaign) {
    setSelectedCampaign(campaign);
    setDonateModalOpen(true);
  }

  function completeDonation({ amount, name, method }) {
    const record = {
      id: "tx_" + Date.now(),
      campaignId: selectedCampaign.id,
      campaignTitle: selectedCampaign.title,
      amount,
      donor: user ? user.name : name || "Guest",
      method,
      date: new Date().toISOString(),
    };
    setHistory((h) => [record, ...h]);
    setCampaigns((cs) => cs.map((c) => (c.id === selectedCampaign.id ? { ...c, raised: c.raised + amount } : c)));
    setDonateModalOpen(false);
    setSelectedCampaign(null);
    setView("history");
  }

  function logout() {
    setUser(null);
    localStorage.removeItem("dc_user");
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="bg-white shadow-sm sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold">D</div>
            <div>
              <h1 className="text-lg font-bold">Donatehub💵</h1>
              <p className="text-sm text-gray-500">Charity & Campaigns</p>
            </div>
          </div>

      
          <nav className="hidden sm:flex items-center gap-3">
            <NavButton active={view === "home"} onClick={() => setView("home")}>Home</NavButton>
            <NavButton active={view === "campaigns"} onClick={() => setView("campaigns")}>Campaigns</NavButton>
            <NavButton active={view === "history"} onClick={() => setView("history")}>History</NavButton>

            <div className="flex items-center gap-2 border rounded-lg overflow-hidden">
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search campaigns..." className="px-3 py-2 outline-none w-60" aria-label="Search campaigns" />
              <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="px-3 py-2 bg-white" aria-label="Filter category">
                <option value="all">All</option>
                <option value="health">Health</option>
                <option value="education">Education</option>
                <option value="disaster">Disaster Relief</option>
                <option value="environment">Environment</option>
              </select>
            </div>

            {!user ? (
              <button onClick={() => { setAuthModalOpen(true); setIsSignup(false); }} className="px-3 py-2 bg-emerald-600 text-white rounded">Login / Signup</button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600 hidden sm:inline">Hi, {user.name}</span>
                <button onClick={() => setAuthModalOpen(true)} className="px-3 py-2 border rounded">Account</button>
                <button onClick={logout} className="px-3 py-2">Logout</button>
              </div>
            )}
          </nav>

   
          <div className="sm:hidden flex items-center gap-2">
            <button onClick={() => setMobileMenuOpen((s) => !s)} aria-label="Toggle menu" className="p-2 rounded border">
              {mobileMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

  
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="sm:hidden overflow-hidden">
              <div className="px-4 pb-4 space-y-3">
                <div className="flex flex-col gap-1">
                  <button onClick={() => { setView("home"); setMobileMenuOpen(false); }} className="text-left">Home</button>
                  <button onClick={() => { setView("campaigns"); setMobileMenuOpen(false); }} className="text-left">Campaigns</button>
                  <button onClick={() => { setView("history"); setMobileMenuOpen(false); }} className="text-left">History</button>
                </div>

                <div className="flex items-center gap-2 border rounded-lg overflow-hidden">
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search campaigns..." className="px-3 py-2 outline-none w-full" />
                  <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="px-3 py-2 bg-white">
                    <option value="all">All</option>
                    <option value="health">Health</option>
                    <option value="education">Education</option>
                    <option value="disaster">Disaster Relief</option>
                    <option value="environment">Environment</option>
                  </select>
                </div>

                {!user ? (
                  <button onClick={() => { setAuthModalOpen(true); setIsSignup(false); setMobileMenuOpen(false); }} className="w-full px-3 py-2 bg-emerald-600 text-white rounded">Login / Signup</button>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">Hi, {user.name}</span>
                    <button onClick={() => { setAuthModalOpen(true); setMobileMenuOpen(false); }} className="px-3 py-2 border rounded">Account</button>
                    <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="px-3 py-2">Logout</button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {view === "home" && (
          <section>
            <Hero onExplore={() => setView("campaigns")} totalRaised={campaigns.reduce((s, c) => s + c.raised, 0)} count={campaigns.length} />

            <h2 className="mt-8 text-xl font-semibold">Featured Campaigns</h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {campaigns.slice(0, 6).map((c, i) => (
                <CampaignCard key={c.id} campaign={c} onDonate={() => openDonate(c)} index={i} />
              ))}
            </div>
          </section>
        )}

        {view === "campaigns" && (
          <section>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <h2 className="text-2xl font-semibold">All Campaigns</h2>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search campaigns..." className="px-3 py-2 outline-none w-full sm:w-64 border rounded" />
                <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="px-3 py-2 border rounded">
                  <option value="all">All</option>
                  <option value="health">Health</option>
                  <option value="education">Education</option>
                  <option value="disaster">Disaster Relief</option>
                  <option value="environment">Environment</option>
                </select>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {visible.length === 0 ? (
                <div className="col-span-full text-center py-8 bg-white rounded shadow">No campaigns found.</div>
              ) : (
                visible.map((c, i) => <CampaignCard key={c.id} campaign={c} onDonate={() => openDonate(c)} index={i} />)
              )}
            </div>
          </section>
        )}

        {view === "history" && (
          <section>
            <h2 className="text-2xl font-semibold">Donation History</h2>
            <div className="mt-4 space-y-3">
              {history.length === 0 ? (
                <div className="py-6 bg-white rounded shadow p-4">You have not made any donations yet.</div>
              ) : (
                history.map((h) => (
                  <motion.div key={h.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded shadow p-4 flex justify-between items-center">
                    <div>
                      <div className="font-semibold">{h.campaignTitle}</div>
                      <div className="text-sm text-gray-500">Donor: {h.donor} • {new Date(h.date).toLocaleString()}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold">₹{h.amount}</div>
                      <div className="text-sm text-gray-500">{h.method}</div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </section>
        )}
      </main>

      <footer className="border-t bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-sm text-gray-600">© {new Date().getFullYear()} DonateHub — @Hemantsharma</div>
      </footer>

      {/* Modals */}
      <AnimatePresence>
        {donateModalOpen && selectedCampaign && (
          <DonateModal key="donate" campaign={selectedCampaign} onClose={() => setDonateModalOpen(false)} onComplete={completeDonation} user={user} />
        )}

        {authModalOpen && (
          <AuthModal
            key="auth"
            isSignup={isSignup}
            onToggle={() => setIsSignup((s) => !s)}
            onClose={() => setAuthModalOpen(false)}
            onLogin={(u) => { setUser(u); setAuthModalOpen(false); }}
            onSignup={(u) => { setUser(u); setAuthModalOpen(false); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function NavButton({ children, onClick, active }) {
  return (
    <button onClick={onClick} className={`px-3 py-2 rounded ${active ? "bg-emerald-600 text-white" : "text-gray-700 hover:bg-gray-100"}`}>
      {children}
    </button>
  );
}

function Hero({ onExplore, totalRaised = 0, count = 0 }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="bg-gradient-to-r from-emerald-500 to-teal-400 text-white rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
      <div className="flex-1">
        <h2 className="text-2xl sm:text-3xl font-bold">Support causes you care about</h2>
        <p className="mt-2 text-base sm:text-lg text-emerald-50/90">Fast, transparent, and secure donations to verified NGOs and local campaigns.</p>
        <div className="mt-4 flex gap-3 flex-wrap">
          <button onClick={onExplore} className="px-4 py-2 bg-white text-emerald-600 rounded font-semibold">Explore Campaigns</button>
          <button onClick={() => alert('Open donate quick flow')} className="px-4 py-2 border rounded">Quick Donate</button>
        </div>
      </div>
      <div className="w-full sm:w-1/3">
        <div className="bg-white p-4 rounded shadow text-gray-800">
          <div className="text-sm">Top impact today</div>
          <div className="mt-3 text-xl font-bold">₹{numberWithCommas(totalRaised)}</div>
          <div className="text-sm text-gray-500 mt-2">Raised across {count} campaigns</div>
        </div>
      </div>
    </motion.div>
  );
}

function CampaignCard({ campaign, onDonate, index = 0 }) {
  const progress = Math.min(100, Math.round((campaign.raised / campaign.goal) * 100));
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }} whileHover={{ scale: 1.02 }} className="bg-white rounded shadow p-4 flex flex-col">
      <div className="flex-1">
        <div className="text-sm text-gray-500 capitalize">{campaign.category}</div>
        <h3 className="mt-1 font-semibold">{campaign.title}</h3>
        <p className="mt-2 text-sm text-gray-600">{campaign.description}</p>
      </div>
      <div className="mt-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-500">Raised</div>
            <div className="font-bold">₹{campaign.raised} / ₹{campaign.goal}</div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onDonate} className="px-3 py-2 bg-emerald-600 text-white rounded">Donate</button>
          </div>
        </div>

        <div className="mt-3 w-full bg-gray-100 rounded h-2 overflow-hidden">
          <div className="h-2 rounded" style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #059669, #10b981)' }} aria-hidden></div>
        </div>
        <div className="mt-1 text-xs text-gray-500">{progress}% funded</div>
      </div>
    </motion.div>
  );
}

function DonateModal({ campaign, onClose, onComplete, user }) {
  const [amount, setAmount] = useState(500);
  const [name, setName] = useState(user ? user.name : "");
  const [method, setMethod] = useState("card");

  useEffect(() => {
    setName(user ? user.name : "");
  }, [user]);

  function submit(e) {
    e.preventDefault();
    const num = Number(amount);
    if (!num || num <= 0) return alert("Enter a valid amount");
    const confirmed = confirm(`Proceed to mock payment of ₹${num} for ${campaign.title}?`);
    if (!confirmed) return;
    onComplete({ amount: num, name, method });
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
      <motion.div initial={{ scale: 0.96, y: 8 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, y: 8 }} transition={{ type: 'spring', damping: 18 }} className="bg-white rounded-lg shadow w-full max-w-md p-6">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold">Donate to {campaign.title}</h3>
            <div className="text-sm text-gray-500">NGO: {campaign.ngo}</div>
          </div>
          <button onClick={onClose} className="text-gray-400">✕</button>
        </div>

        <form onSubmit={submit} className="mt-4 space-y-4">
          <div>
            <label className="text-sm">Amount (INR)</label>
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded" />
          </div>

          <div>
            <label className="text-sm">Donor name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder={user ? user.name : "Your name"} className="w-full mt-1 px-3 py-2 border rounded" />
          </div>

          <div>
            <label className="text-sm">Payment method</label>
            <div className="mt-1 flex gap-2 flex-wrap">
              <label className="inline-flex items-center gap-2"><input name="pm" type="radio" checked={method === "card"} onChange={() => setMethod("card")} /> Card</label>
              <label className="inline-flex items-center gap-2"><input name="pm" type="radio" checked={method === "upi"} onChange={() => setMethod("upi")} /> UPI</label>
              <label className="inline-flex items-center gap-2"><input name="pm" type="radio" checked={method === "netbank"} onChange={() => setMethod("netbank")} /> Netbanking</label>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 border rounded">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded">Pay (Mock)</button>
          </div>
        </form>

        <div className="mt-4 text-xs text-gray-500">This is a payment mockup — no money will be transferred. Replace with real gateway integration for production.</div>
      </motion.div>
    </motion.div>
  );
}

function AuthModal({ isSignup, onToggle, onClose, onLogin, onSignup }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function submit(e) {
    e.preventDefault();
    if (!email || !password || (isSignup && !name)) return alert("Please fill required fields");
    const u = { id: Date.now(), name: name || email.split("@")[0], email };
    if (isSignup) onSignup(u); else onLogin(u);
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
      <motion.div initial={{ scale: 0.96, y: 8 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, y: 8 }} transition={{ type: 'spring', damping: 18 }} className="bg-white rounded-lg shadow w-full max-w-sm p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">{isSignup ? "Create account" : "Login"}</h3>
          <button onClick={onClose} className="text-gray-400">✕</button>
        </div>

        <form onSubmit={submit} className="mt-4 space-y-3">
          {isSignup && (
            <div>
              <label className="text-sm">Full name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded" />
            </div>
          )}

          <div>
            <label className="text-sm">Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="w-full mt-1 px-3 py-2 border rounded" />
          </div>

          <div>
            <label className="text-sm">Password</label>
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className="w-full mt-1 px-3 py-2 border rounded" />
          </div>

          <div className="flex justify-between items-center">
            <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded">{isSignup ? "Sign up" : "Login"}</button>
            <button type="button" onClick={onToggle} className="text-sm text-gray-600">{isSignup ? "Have an account? Login" : "Create account"}</button>
          </div>
        </form>

        <div className="mt-3 text-xs text-gray-500">This demo uses local mock authentication. Replace with real backend for production.</div>
      </motion.div>
    </motion.div>
  );
}


function sampleCampaigns() {
  return [
    {
      id: "c1",
      title: "Emergency Medical Aid — Delhi Hospital",
      ngo: "CareForAll",
      category: "health",
      description: "Help provide urgent medical care and medicines to families in need.",
      goal: 200000,
      raised: 54000,
    },
    {
      id: "c2",
      title: "School Supplies for Rural Kids",
      ngo: "LearnGrow",
      category: "education",
      description: "Providing books, uniforms, and stationery to underprivileged children.",
      goal: 100000,
      raised: 28000,
    },
    {
      id: "c3",
      title: "Flood Relief — Assam",
      ngo: "ReliefNow",
      category: "disaster",
      description: "Immediate relief supplies and temporary shelters for flood victims.",
      goal: 500000,
      raised: 120000,
    },
    {
      id: "c4",
      title: "Tree Plantation Drive — Urban Greens",
      ngo: "GreenRoots",
      category: "environment",
      description: "Help us plant 10,000 trees across the city and maintain them for a year.",
      goal: 150000,
      raised: 76000,
    },
    {
      id: "c5",
      title: "Mental Health Support Helpline",
      ngo: "MindCare",
      category: "health",
      description: "Fund a free 24/7 helpline and counselling for youth.",
      goal: 80000,
      raised: 42000,
    },
  ];
}


function numberWithCommas(x) {
  return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
