
import React from 'react';
import { ArrowRight, FileText, Clock, File, Users, CheckCircle, Zap, Smartphone, LogIn, Sparkles, Building2 } from 'lucide-react';
import { FunctioncoLogo } from './Layout';

interface LandingPageProps {
    onLogin: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onLogin }) => {
  return (
    <div className="min-h-screen bg-[#0f121a] text-white font-sans selection:bg-[#de755d] selection:text-white overflow-x-hidden flex flex-col">
        
        {/* Navigation */}
        <nav className="w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center z-50 relative">
            <div className="flex items-center gap-3">
                <div className="w-32 md:w-40">
                    <FunctioncoLogo />
                </div>
                <div className="hidden md:block w-px h-8 bg-white/10 mx-2"></div>
                <span className="hidden md:block text-sm text-slate-400 font-medium tracking-wide">Functionco Genesis</span>
            </div>
            <button 
                onClick={onLogin}
                className="px-6 py-2.5 rounded-xl bg-[#252830] border border-white/10 hover:bg-[#2f333d] hover:border-white/20 text-white text-sm font-semibold transition-all shadow-lg flex items-center gap-2"
            >
                Sign In <ArrowRight size={16} />
            </button>
        </nav>

        {/* Hero Section */}
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-16 md:py-24 text-center relative overflow-hidden">
            {/* Background Glow Effects */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[128px] -z-10"></div>
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-[128px] -z-10"></div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-accent mb-8 animate-[fadeIn_0.5s_ease-out]">
                <Sparkles size={12} />
                Built for Construction Excellence
            </div>

            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-[1.1]">
                Streamline Your <br className="hidden md:block" />
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#006C67] via-[#FFC20E] to-[#EE3E23] animate-gradient-x">
                    Construction Projects
                </span>
            </h1>

            <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
                Manage daily reports, RFIs, EOTs, materials, and documents all in one powerful platform. 
                Built for construction teams who demand efficiency.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                <button 
                    onClick={onLogin}
                    className="px-8 py-4 rounded-2xl bg-gradient-to-r from-[#006C67] to-[#005a56] text-white font-bold text-base shadow-[0_0_30px_rgba(0,108,103,0.3)] hover:shadow-[0_0_50px_rgba(0,108,103,0.5)] hover:scale-105 transition-all flex items-center justify-center gap-2"
                >
                    Get Started <ArrowRight size={18} />
                </button>
                <button 
                    onClick={onLogin} 
                    className="px-8 py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-bold text-base hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                >
                    Guest Submission
                </button>
            </div>
        </div>

        {/* Feature Grid */}
        <div className="max-w-7xl mx-auto px-4 pb-24 w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <FeatureCard 
                    icon={<FileText size={24} />}
                    title="Daily Reports"
                    desc="Track progress, weather, workforce, and site activities with comprehensive daily reporting."
                    color="teal"
                />
                <FeatureCard 
                    icon={<Clock size={24} />}
                    title="RFIs & EOTs"
                    desc="Manage Requests for Information and Extension of Time claims with automated workflows."
                    color="orange"
                />
                <FeatureCard 
                    icon={<File size={24} />}
                    title="Documents"
                    desc="Organize project documents with Google Drive integration and smart classification."
                    color="blue"
                />
                <FeatureCard 
                    icon={<Users size={24} />}
                    title="Team Portal"
                    desc="Role-based access for project managers, site supervisors, and field workers."
                    color="yellow"
                />
            </div>
        </div>

        {/* Why Choose Section */}
        <div className="bg-[#0a0c10] py-24 border-t border-white/5">
            <div className="max-w-7xl mx-auto px-4">
                <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">Why Choose Function Central?</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <BenefitCard 
                        icon={<CheckCircle size={32} />}
                        title="Automated Workflows"
                        desc="Google Sheets sync, document generation, and smart notifications."
                        color="teal"
                    />
                    <BenefitCard 
                        icon={<Zap size={32} />}
                        title="Real-Time Updates"
                        desc="Instant sync across all devices and team members."
                        color="orange"
                    />
                    <BenefitCard 
                        icon={<Smartphone size={32} />}
                        title="Mobile Ready"
                        desc="Access from any device, anywhere on the job site."
                        color="blue"
                    />
                </div>
            </div>
        </div>

        {/* Footer */}
        <footer className="bg-[#08090c] py-12 border-t border-white/5">
            <div className="max-w-7xl mx-auto px-4 text-center">
                <div className="flex justify-center mb-6 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                    <FunctioncoLogo />
                </div>
                <p className="text-slate-500 text-sm">© 2025 Functionco Genesis. Built for construction excellence.</p>
            </div>
        </footer>
    </div>
  );
};

const FeatureCard: React.FC<{ icon: React.ReactNode, title: string, desc: string, color: 'teal' | 'orange' | 'blue' | 'yellow' }> = ({ icon, title, desc, color }) => {
    const colorClasses = {
        teal: 'bg-[#006C67]/20 text-[#006C67] shadow-[0_0_30px_rgba(0,108,103,0.2)]',
        orange: 'bg-[#EE3E23]/20 text-[#EE3E23] shadow-[0_0_30px_rgba(238,62,35,0.2)]',
        blue: 'bg-[#3b82f6]/20 text-[#3b82f6] shadow-[0_0_30px_rgba(59,130,246,0.2)]',
        yellow: 'bg-[#FFC20E]/20 text-[#FFC20E] shadow-[0_0_30px_rgba(255,194,14,0.2)]',
    };

    return (
        <div className="bg-[#16181d] border border-white/5 p-8 rounded-3xl hover:border-white/10 hover:-translate-y-1 transition-all duration-300 group">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${colorClasses[color]}`}>
                {icon}
            </div>
            <h3 className="text-xl font-bold text-white mb-3 group-hover:text-white transition-colors">{title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
        </div>
    );
}

const BenefitCard: React.FC<{ icon: React.ReactNode, title: string, desc: string, color: 'teal' | 'orange' | 'blue' }> = ({ icon, title, desc, color }) => {
    const colorClasses = {
        teal: 'bg-[#006C67]',
        orange: 'bg-[#EE3E23]',
        blue: 'bg-[#3b5998]' // Darker blue for background card
    };

    return (
        <div className="bg-[#111318] border border-white/5 p-8 rounded-2xl relative overflow-hidden group">
            {/* Color Accent Background */}
            <div className={`absolute top-0 right-0 w-32 h-32 ${colorClasses[color]} opacity-5 rounded-full blur-3xl -mr-10 -mt-10 group-hover:opacity-10 transition-opacity`}></div>
            
            <div className={`w-16 h-16 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center mb-6 text-white group-hover:scale-110 transition-transform duration-300`}>
                {icon}
            </div>
            <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
            <p className="text-slate-400 text-sm">{desc}</p>
        </div>
    );
}
