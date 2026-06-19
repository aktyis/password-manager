import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { decryptData } from '../lib/crypto';
import { loadVaultPayload } from '../lib/storage';
import { ShieldCheck, ArrowRight, AlertCircle } from 'lucide-react';

export default function Login({ onReset }: { onReset: () => void }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { unlockVault } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const payload = await loadVaultPayload();
      if (!payload) {
        setError("Vault not found. Please register.");
        setIsLoading(false);
        return;
      }
      
      const vaultData = await decryptData(payload, password);
      unlockVault(password, vaultData);
    } catch (err) {
      setError("Incorrect master password or corrupted vault.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white/80 backdrop-blur-xl p-10 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/20">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-2xl shadow-lg shadow-indigo-200 flex items-center justify-center text-white mb-6 transform -rotate-6">
            <ShieldCheck size={32} />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Welcome back</h2>
          <p className="text-slate-500 text-sm mt-2 text-center">Enter your master password to unlock your secure vault</p>
        </div>
        
        {error && (
            <div className="mb-6 p-4 bg-red-50/50 border border-red-100 text-red-600 text-sm rounded-xl flex items-start gap-3">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <p>{error}</p>
            </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">Master Password</label>
            <input 
               type="password" 
               required 
               value={password} 
               onChange={e => setPassword(e.target.value)}
               className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all duration-200 font-medium text-slate-900" 
               placeholder="••••••••••••"
               autoFocus 
            />
          </div>
          <button 
             type="submit" 
             disabled={isLoading} 
             className="w-full bg-slate-900 hover:bg-indigo-600 text-white font-semibold py-3.5 rounded-xl shadow-md hover:shadow-xl hover:shadow-indigo-500/20 transition-all duration-300 disabled:opacity-70 disabled:hover:bg-slate-900 flex items-center justify-center gap-2 group"
          >
            {isLoading ? 'Decrypting Vault...' : 'Unlock Vault'}
            {!isLoading && <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <button onClick={onReset} className="text-sm font-medium text-slate-400 hover:text-red-500 transition-colors">
              Reset Vault (Deletes all data)
            </button>
        </div>
      </div>
    </div>
  );
}
