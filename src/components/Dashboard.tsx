import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { encryptData } from '../lib/crypto';
import { saveVaultPayload } from '../lib/storage';
import { VaultEntry } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { Search, Plus, LogOut, Copy, Trash2, Check, KeyRound, Shield, RefreshCw, Eye, EyeOff } from 'lucide-react';

export default function Dashboard() {
  const { vaultData, masterKey, updateVaultData, lockVault } = useAuth();
  const [search, setSearch] = useState('');
  const [editingEntry, setEditingEntry] = useState<VaultEntry | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const filteredEntries = useMemo(() => {
    const entries = vaultData?.entries || [];
    return entries.filter(e => 
      e.title.toLowerCase().includes(search.toLowerCase()) || 
      e.username.toLowerCase().includes(search.toLowerCase())
    );
  }, [vaultData, search]);

  const saveToDisk = async (newEntries: VaultEntry[]) => {
    if (!vaultData || !masterKey) return;
    const newData = { ...vaultData, entries: newEntries };
    updateVaultData(newData);
    const encrypted = await encryptData(newData, masterKey);
    await saveVaultPayload(encrypted);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this entry?")) return;
    const entries = vaultData?.entries || [];
    await saveToDisk(entries.filter(e => e.id !== id));
    setEditingEntry(null);
  };

  return (
    <div className="h-screen bg-slate-50 flex flex-col font-sans overflow-hidden">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-xl shadow-md flex items-center justify-center text-white">
            <Shield size={20} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-tight">Password Vault</h1>
            <p className="text-xs font-medium text-slate-500">{vaultData?.username}'s encrypted storage</p>
          </div>
        </div>
        <button onClick={lockVault} className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg text-sm font-semibold transition-colors">
          <LogOut size={16} /> Lock Vault
        </button>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 flex flex-col md:flex-row gap-6 min-h-0">
        
        {/* Sidebar List */}
        <div className="w-full md:w-80 flex flex-col bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden shrink-0">
          <div className="p-4 border-b border-slate-100 space-y-4 bg-slate-50/50">
            <button 
              onClick={() => { setIsAdding(true); setEditingEntry(null); }} 
              className="w-full bg-slate-900 text-white flex items-center justify-center gap-2 py-2.5 rounded-xl hover:bg-indigo-600 font-medium transition-all shadow-sm hover:shadow-md hover:shadow-indigo-500/20"
            >
              <Plus size={18} /> New Entry
            </button>
            <div className="relative group">
              <Search className="absolute left-3.5 top-3 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={16} />
              <input 
                 type="text" 
                 placeholder="Search entries..." 
                 value={search} 
                 onChange={e => setSearch(e.target.value)}
                 className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:font-normal" 
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-1">
            {filteredEntries.map(entry => {
              const isSelected = editingEntry?.id === entry.id;
              return (
                <div key={entry.id} 
                     onClick={() => { setEditingEntry(entry); setIsAdding(false); }}
                     className={`p-3 rounded-xl cursor-pointer transition-all flex items-center gap-3 group
                                ${isSelected ? 'bg-indigo-50 border border-indigo-100/50' : 'hover:bg-slate-50 border border-transparent'}`}>
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors
                                  ${isSelected ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:shadow-sm'}`}>
                    <KeyRound size={18} />
                  </div>
                  <div className="truncate">
                    <div className={`font-semibold text-sm truncate ${isSelected ? 'text-indigo-900' : 'text-slate-700 group-hover:text-slate-900'}`}>
                      {entry.title}
                    </div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">{entry.username}</div>
                  </div>
                </div>
              );
            })}
            {filteredEntries.length === 0 && (
              <div className="text-center text-slate-400 text-sm py-10 flex flex-col items-center gap-3">
                <Search size={24} className="opacity-20" />
                No entries found
              </div>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-y-auto relative">
          {isAdding || editingEntry ? (
            <EntryForm 
               entry={isAdding ? null : editingEntry} 
               onSave={async (entry) => {
                 let newEntries: VaultEntry[];
                 const currentEntries = vaultData?.entries || [];
                 if (isAdding) {
                   newEntries = [...currentEntries, { ...entry, id: uuidv4(), createdAt: Date.now() }];
                 } else {
                   newEntries = currentEntries.map(e => e.id === entry.id ? { ...entry, createdAt: e.createdAt } : e);
                 }
                 await saveToDisk(newEntries as VaultEntry[]);
                 setEditingEntry(newEntries.find(e => e.id === (isAdding ? newEntries[newEntries.length-1].id : entry.id)) || null);
                 setIsAdding(false);
               }}
               onCancel={() => { setIsAdding(false); setEditingEntry(null); }}
               onDelete={handleDelete}
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 bg-slate-50/30">
              <div className="w-20 h-20 bg-white shadow-sm border border-slate-100 rounded-2xl flex items-center justify-center mb-5 rotate-3">
                <Shield size={32} className="text-slate-300" />
              </div>
              <p className="font-medium text-slate-500">Select an entry to view details</p>
              <p className="text-sm mt-1">or create a new one to store credentials safely.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function EntryForm({ entry, onSave, onCancel, onDelete }: { entry: VaultEntry | null, onSave: (e: any) => Promise<void>, onCancel: () => void, onDelete: (id: string) => void }) {
  const [title, setTitle] = useState(entry?.title || '');
  const [username, setUsername] = useState(entry?.username || '');
  const [password, setPassword] = useState(entry?.password || '');
  const [notes, setNotes] = useState(entry?.notes || '');
  const [showPassword, setShowPassword] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  React.useEffect(() => {
    setTitle(entry?.title || '');
    setUsername(entry?.username || '');
    setPassword(entry?.password || '');
    setNotes(entry?.notes || '');
    setShowPassword(false);
  }, [entry]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({ id: entry?.id, title, username, password, notes });
  };

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(type);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const generatePassword = () => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=";
    let pass = "";
    for (let i = 0, n = chars.length; i < 16; ++i) {
        pass += chars.charAt(Math.floor(Math.random() * n));
    }
    setPassword(pass);
  };

  return (
    <form onSubmit={handleSubmit} className="p-8 max-w-2xl mx-auto h-full flex flex-col animate-in fade-in duration-300">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{entry ? 'Edit Credentials' : 'New Credentials'}</h2>
        {entry && (
          <button type="button" onClick={() => onDelete(entry.id)} className="text-red-500 bg-white hover:bg-red-50 border border-transparent hover:border-red-100 p-2 rounded-lg transition-all" title="Delete Entry">
            <Trash2 size={20} />
          </button>
        )}
      </div>

      <div className="space-y-6 flex-1">
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-slate-700">Service Name / Title</label>
          <input type="text" required value={title} onChange={e => setTitle(e.target.value)}
                 className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all duration-200 font-medium text-slate-900" 
                 placeholder="e.g. Google, GitHub, Bank" />
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-slate-700">Username or Email</label>
          <div className="relative group">
              <input type="text" required value={username} onChange={e => setUsername(e.target.value)}
                  className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all duration-200 font-medium text-slate-900" />
              {username && (
                  <button type="button" onClick={() => handleCopy(username, 'user')} 
                          className="absolute right-2 top-2 p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors">
                      {copiedId === 'user' ? <Check size={18} className="text-green-600"/> : <Copy size={18} />}
                  </button>
              )}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-semibold text-slate-700">Password</label>
            <button type="button" onClick={generatePassword} className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                <RefreshCw size={12} /> Generate Strong
            </button>
          </div>
          <div className="relative group">
              <input type={showPassword ? "text" : "password"} required value={password} onChange={e => setPassword(e.target.value)}
                  className="w-full pl-4 pr-24 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all duration-200 font-mono text-slate-900 tracking-wider" />
              
              <div className="absolute right-2 top-2 flex items-center gap-1">
                  <button type="button" onClick={() => setShowPassword(!showPassword)} 
                          className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors">
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                  {password && (
                      <button type="button" onClick={() => handleCopy(password, 'pass')} 
                              className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors">
                          {copiedId === 'pass' ? <Check size={18} className="text-green-600"/> : <Copy size={18} />}
                      </button>
                  )}
              </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-slate-700">Secure Notes (Optional)</label>
          <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={5}
                 className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all duration-200 resize-none text-sm text-slate-700 leading-relaxed" 
                 placeholder="Recovery codes, PINs, or hints..." />
        </div>
      </div>

      <div className="flex gap-4 pt-6 mt-4 border-t border-slate-100">
        <button type="submit" className="flex-1 bg-slate-900 hover:bg-indigo-600 text-white font-semibold py-3 rounded-xl shadow-md hover:shadow-xl hover:shadow-indigo-500/20 transition-all duration-300">
          {entry ? 'Save Changes' : 'Store Safely'}
        </button>
        <button type="button" onClick={onCancel} className="px-6 bg-white border border-slate-200 font-semibold py-3 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors">
          Cancel
        </button>
      </div>
    </form>
  );
}
