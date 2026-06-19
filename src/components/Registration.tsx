import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { encryptData } from '../lib/crypto';
import { saveVaultPayload } from '../lib/storage';
import { VaultData } from '../types';
import { ShieldPlus, Check, AlertCircle } from 'lucide-react';

export default function Registration({ onComplete }: { onComplete: () => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { unlockVault } = useAuth();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    if (password.length < 8) {
      setError("Master password must be at least 8 characters");
      return;
    }
    setError('');
    setIsLoading(true);

    try {
      const newVault: VaultData = { username, entries: [] };
      const encrypted = await encryptData(newVault, password);
      await saveVaultPayload(encrypted);
      unlockVault(password, newVault);
      onComplete();
    } catch (err) {
      setError("Failed to create vault. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white/80 backdrop-blur-xl p-10 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/20">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-2xl shadow-lg shadow-teal-200 flex items-center justify-center text-white mb-6 transform rotate-3">
            <ShieldPlus size={32} />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Create Vault</h2>
          <p className="text-slate-500 text-sm mt-3 text-center leading-relaxed">
            Your master password encrypts your data locally. <br/>
            <span className="font-medium text-amber-600">If you forget it, your data cannot be recovered.</span>
          </p>
        </div>
        
        {error && (
            <div className="mb-6 p-4 bg-red-50/50 border border-red-100 text-red-600 text-sm rounded-xl flex items-start gap-3">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <p>{error}</p>
            </div>
        )}

        <form onSubmit={handleRegister} className="space-y-5">
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-slate-700">Your Name</label>
            <input 
               type="text" 
               required 
               value={username} 
               onChange={e => setUsername(e.target.value)}
               className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 outline-none transition-all duration-200" 
               placeholder="John Doe"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-slate-700">Master Password</label>
            <input 
               type="password" 
               required 
               value={password} 
               onChange={e => setPassword(e.target.value)}
               className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 outline-none transition-all duration-200 font-medium" 
               placeholder="At least 8 characters"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-slate-700">Confirm Password</label>
            <input 
               type="password" 
               required 
               value={confirm} 
               onChange={e => setConfirm(e.target.value)}
               className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 outline-none transition-all duration-200 font-medium" 
               placeholder="Type it again"
            />
          </div>
          <div className="pt-2">
              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-slate-900 hover:bg-teal-600 text-white font-semibold py-3.5 rounded-xl shadow-md hover:shadow-xl hover:shadow-teal-500/20 transition-all duration-300 flex items-center justify-center gap-2 group disabled:opacity-70 disabled:hover:bg-slate-900"
              >
                {isLoading ? 'Encrypting & Saving...' : 'Secure My Vault'}
                {!isLoading && <Check size={18} className="group-hover:scale-110 transition-transform" />}
              </button>
          </div>
        </form>
      </div>
    </div>
  );
}
