
import React, { useState } from 'react';
import { ArrowRight, Lock, Mail, Shield, Zap, Info, CheckCircle } from 'lucide-react';
import { FunctioncoLogo } from './Layout';
import { firebaseService } from '../services/firebaseIntegration';
import { googleService } from '../services/googleIntegration';
import { UserProfile } from '../types';
import { useData } from '../contexts/DataContext';

interface LoginPageProps {
    onLogin: (role: 'staff' | 'subcontractor', profile?: UserProfile) => void;
    onBack: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onBack }) => {
    const { state, actions } = useData();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isRegistering, setIsRegistering] = useState(false);
    const [regForm, setRegForm] = useState({
        name: '',
        email: '',
        phone: '',
        company: '',
        abn: '',
        address: '',
        password: '',
        confirmPassword: ''
    });

    const handleStandardLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        
        // Check against mock users for Subcontractor role
        setTimeout(() => {
            const user = state.users.find(u => u.email === email && u.role === 'Contractor');
            if (user) {
                if (user.status === 'Active') {
                    const profile: UserProfile = {
                        id: user.id,
                        name: user.name,
                        email: user.email || '',
                        role: 'subcontractor',
                        company: 'Contractor Co'
                    };
                    onLogin('subcontractor', profile);
                } else {
                    alert("Your account is pending approval. Please contact support.");
                }
            } else {
                // Demo fallback
                if (email.includes('demo') || email === 'subcontractor@demo.com') {
                     const profile: UserProfile = {
                        id: 'DEMO-SUB',
                        name: 'Demo Contractor',
                        email: email,
                        role: 'subcontractor',
                        company: 'Demo Corp'
                    };
                    onLogin('subcontractor', profile);
                } else {
                    alert("Invalid credentials or user not found.");
                }
            }
            setIsLoading(false);
        }, 800);
    };

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        if (regForm.password !== regForm.confirmPassword) {
            alert("Passwords do not match");
            return;
        }
        
        actions.users.register({
            ...regForm,
            role: 'Contractor',
            discipline: 'General' // Default
        });
        
        alert("Registration submitted! Please wait for admin approval.");
        setIsRegistering(false);
    };

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        try {
            // 1. Sign in via Firebase
            const { user, accessToken } = await firebaseService.signInWithGoogle();
            
            if (user && accessToken) {
                // 2. Pass the token to Google Service for API calls (Drive, Sheets)
                googleService.setAccessToken(accessToken);

                // 3. Create User Profile
                const profile: UserProfile = {
                    id: user.uid,
                    name: user.displayName || 'Staff User',
                    email: user.email || '',
                    avatar: user.photoURL || undefined,
                    role: 'staff',
                    googleToken: accessToken
                };
                
                onLogin('staff', profile);
            } else {
                throw new Error("No user returned from Firebase");
            }
        } catch (error: any) {
            console.error("Firebase Login Failed", error);
            // Friendly error message for missing config
            if (error.code === 'auth/invalid-api-key') {
                alert("Configuration Error: Please update firebaseIntegration.ts with your Firebase Config.");
            } else {
                alert(`Login Failed: ${error.message}`);
            }
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0f121a] text-white flex flex-col items-center justify-center p-4 relative overflow-hidden">
            
            {/* Background Ambience */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/5 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-orange-600/5 rounded-full blur-[120px] pointer-events-none"></div>

            {/* Header */}
            <div className="mb-8 text-center animate-[fadeIn_0.5s_ease-out]">
                <div className="flex justify-center mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-[#232730] to-[#16181d] rounded-2xl flex items-center justify-center border border-white/5 shadow-2xl">
                        <FunctioncoLogo />
                    </div>
                </div>
                <h1 className="text-3xl font-bold tracking-tight mb-2">Function Central</h1>
                <p className="text-slate-400 text-sm">Sign in to your account</p>
            </div>

            <div className="max-w-5xl w-full grid grid-cols-1 md:grid-cols-2 gap-6 animate-[scaleIn_0.3s_ease-out]">
                
                {/* Standard Login (Subcontractor) */}
                <div className="bg-[#16181d] border border-white/5 rounded-3xl p-8 shadow-xl relative group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-t-3xl opacity-50 group-hover:opacity-100 transition-opacity"></div>
                    
                    {!isRegistering ? (
                        <>
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400">
                                    <Lock size={20} />
                                </div>
                                <h2 className="text-xl font-bold">Subcontractor Login</h2>
                            </div>

                            <form onSubmit={handleStandardLogin} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Email Address</label>
                                    <div className="relative">
                                        <Mail size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
                                        <input 
                                            type="email" 
                                            className="w-full bg-[#0f121a] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition outline-none text-white placeholder-slate-600"
                                            placeholder="your.email@company.com"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Password</label>
                                    <div className="relative">
                                        <Lock size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
                                        <input 
                                            type="password" 
                                            className="w-full bg-[#0f121a] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition outline-none text-white placeholder-slate-600"
                                            placeholder="Enter your password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <button 
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-bold text-sm shadow-lg hover:shadow-blue-500/25 hover:scale-[1.02] transition-all flex items-center justify-center gap-2 mt-4"
                                >
                                    {isLoading ? 'Signing In...' : <>Sign In <ArrowRight size={16}/></>}
                                </button>
                            </form>

                            <div className="mt-4 text-center">
                                <button onClick={() => setIsRegistering(true)} className="text-xs text-blue-400 hover:underline">
                                    Don't have an account? Register here.
                                </button>
                            </div>

                            <div className="mt-6 p-4 bg-[#0f121a]/50 rounded-xl border border-white/5">
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">Demo Credentials:</p>
                                <div className="space-y-1 text-xs text-slate-400 font-mono">
                                    <p>• subcontractor@demo.com / demo123</p>
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400">
                                    <Shield size={20} />
                                </div>
                                <h2 className="text-xl font-bold">Subcontractor Registration</h2>
                            </div>
                            <form onSubmit={handleRegister} className="space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
                                <input className="w-full bg-[#0f121a] border border-white/10 rounded-xl px-4 py-3 text-sm" placeholder="Full Name" required value={regForm.name} onChange={e => setRegForm({...regForm, name: e.target.value})}/>
                                <input className="w-full bg-[#0f121a] border border-white/10 rounded-xl px-4 py-3 text-sm" placeholder="Email" type="email" required value={regForm.email} onChange={e => setRegForm({...regForm, email: e.target.value})}/>
                                <input className="w-full bg-[#0f121a] border border-white/10 rounded-xl px-4 py-3 text-sm" placeholder="Phone" required value={regForm.phone} onChange={e => setRegForm({...regForm, phone: e.target.value})}/>
                                <input className="w-full bg-[#0f121a] border border-white/10 rounded-xl px-4 py-3 text-sm" placeholder="Company Name" required value={regForm.company} onChange={e => setRegForm({...regForm, company: e.target.value})}/>
                                <input className="w-full bg-[#0f121a] border border-white/10 rounded-xl px-4 py-3 text-sm" placeholder="ABN" required value={regForm.abn} onChange={e => setRegForm({...regForm, abn: e.target.value})}/>
                                <input className="w-full bg-[#0f121a] border border-white/10 rounded-xl px-4 py-3 text-sm" placeholder="Address" required value={regForm.address} onChange={e => setRegForm({...regForm, address: e.target.value})}/>
                                <div className="grid grid-cols-2 gap-3">
                                    <input className="w-full bg-[#0f121a] border border-white/10 rounded-xl px-4 py-3 text-sm" placeholder="Password" type="password" required value={regForm.password} onChange={e => setRegForm({...regForm, password: e.target.value})}/>
                                    <input className="w-full bg-[#0f121a] border border-white/10 rounded-xl px-4 py-3 text-sm" placeholder="Confirm" type="password" required value={regForm.confirmPassword} onChange={e => setRegForm({...regForm, confirmPassword: e.target.value})}/>
                                </div>
                                <button type="submit" className="w-full py-3 rounded-xl bg-blue-600 text-white font-bold text-sm mt-2 hover:bg-blue-500">Submit Registration</button>
                                <button type="button" onClick={() => setIsRegistering(false)} className="w-full py-2 text-xs text-slate-400 hover:text-white">Cancel</button>
                            </form>
                        </>
                    )}
                </div>

                {/* Functionco Staff (Google Firebase) */}
                <div className="flex flex-col gap-6">
                    <div className="bg-[#16181d] border border-white/5 rounded-3xl p-8 shadow-xl relative group flex-1">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-t-3xl opacity-50 group-hover:opacity-100 transition-opacity"></div>
                        
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
                                <Shield size={20} />
                            </div>
                            <h2 className="text-xl font-bold">Functionco Staff</h2>
                        </div>

                        <p className="text-slate-400 text-sm mb-8 leading-relaxed">
                            For Project Managers, Site Supervisors & Executives. 
                            Access full project controls via Google Workspace.
                        </p>

                        <button 
                            onClick={handleGoogleLogin}
                            disabled={isLoading}
                            className="w-full py-3.5 rounded-xl bg-white text-[#16181d] font-bold text-sm shadow-lg hover:bg-gray-100 transition-all flex items-center justify-center gap-3"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                            </svg>
                            {isLoading ? 'Connecting...' : 'Sign in with Google'}
                        </button>
                    </div>

                    {/* Super Admin Quick Access */}
                    <div className="bg-gradient-to-br from-[#2e1065] to-[#4c1d95] border border-white/10 rounded-3xl p-6 shadow-xl relative overflow-hidden">
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <div className="flex items-center gap-2 mb-1 text-purple-200">
                                    <Zap size={16} />
                                    <span className="text-xs font-bold uppercase tracking-wider">Super Admin</span>
                                </div>
                                <p className="text-xs text-purple-100/70">Full system access with administrative privileges</p>
                            </div>
                            <button 
                                onClick={() => onLogin('staff', { id: 'ADMIN', name: 'Super Admin', email: 'admin@functionco.com', role: 'staff' })} 
                                className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition border border-white/10"
                            >
                                Quick Access
                            </button>
                        </div>
                        {/* Decorative circles */}
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-500/20 rounded-full blur-xl"></div>
                        <div className="absolute bottom-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 mix-blend-overlay"></div>
                    </div>
                </div>
            </div>

            {/* Help Section */}
            <div className="mt-8 max-w-5xl w-full">
                <div className="bg-blue-900/20 border border-blue-500/10 rounded-xl p-4 flex items-start gap-3">
                    <Info size={18} className="text-blue-400 mt-0.5 flex-shrink-0" />
                    <div>
                        <h4 className="text-sm font-bold text-blue-100">Need help?</h4>
                        <p className="text-xs text-blue-200/60 mt-1 leading-relaxed">
                            Access to Function Central is restricted to approved personnel and contractors. 
                            Contact your project administrator for credentials. Subcontractors have limited access 
                            to specific modules (Reports, Schedule, Tasks).
                        </p>
                        <button onClick={onBack} className="mt-2 text-xs text-blue-400 hover:underline">
                            ← Back to Home
                        </button>
                    </div>
                </div>
            </div>

            <div className="absolute bottom-4 text-[10px] text-slate-600">
                © 2025 Function Central. Built for construction excellence.
            </div>
        </div>
    );
};
