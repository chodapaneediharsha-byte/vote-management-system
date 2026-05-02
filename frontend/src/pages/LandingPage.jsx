import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { User, ShieldCheck, Vote } from 'lucide-react';
import Button from '../components/common/Button.jsx';
import { useAuthStore } from '../store/authStore.jsx';

const LandingPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-slate-950 relative overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-16 relative z-10"
      >
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-500/20">
            <Vote className="text-white" size={32} />
          </div>
        </div>
        <h1 className="text-5xl font-bold font-outfit text-white mb-4 tracking-tight uppercase">Core-Vote</h1>
        <div className="h-1 w-20 bg-blue-600 mx-auto mb-6 rounded-full"></div>
        <p className="text-slate-400 text-lg max-w-xl mx-auto font-medium">
          The official digital voting infrastructure for high-integrity elections.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl relative z-10">
        {/* Voter Section */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="classic-card p-10 rounded-3xl flex flex-col items-center text-center group transition-all duration-300 hover:border-blue-500/30"
        >
          <div className="w-14 h-14 bg-slate-800 rounded-xl flex items-center justify-center text-blue-400 mb-6 border border-slate-700">
            <User size={28} />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3 font-outfit">Citizen Access</h2>
          <p className="text-slate-500 text-sm mb-8 leading-relaxed max-w-[280px]">
            Authorized personnel can register their identity and cast confidential ballots.
          </p>
          <Button 
            onClick={() => navigate('/register')}
            className="w-full py-4 rounded-xl"
          >
            Voter Registration
          </Button>
          <button 
            onClick={() => navigate('/login')}
            className="mt-4 text-xs font-bold text-slate-500 hover:text-blue-400 uppercase tracking-widest transition-colors"
          >
            Already Registered? Login
          </button>
        </motion.div>

        {/* Admin Section */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="classic-card p-10 rounded-3xl flex flex-col items-center text-center group transition-all duration-300 hover:border-purple-500/30"
        >
          <div className="w-14 h-14 bg-slate-800 rounded-xl flex items-center justify-center text-purple-400 mb-6 border border-slate-700">
            <ShieldCheck size={28} />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3 font-outfit">System Admin</h2>
          <p className="text-slate-500 text-sm mb-8 leading-relaxed max-w-[280px]">
            Privileged access for protocol management and identity verification.
          </p>
          <Button 
            onClick={() => navigate('/login')}
            variant="secondary"
            className="w-full py-4 rounded-xl border-slate-700"
          >
            Admin Terminal
          </Button>
          <p className="mt-4 text-[10px] font-bold text-slate-600 uppercase tracking-widest">
            Identity verification required
          </p>
        </motion.div>
      </div>

      <div className="mt-20 flex items-center gap-8 text-[9px] text-slate-600 uppercase tracking-[0.4em] font-bold">
        <span>Immutable Ledger</span>
        <div className="w-1 h-1 bg-slate-800 rounded-full"></div>
        <span>End-to-End Verifiable</span>
        <div className="w-1 h-1 bg-slate-800 rounded-full"></div>
        <span>Secure Protocol</span>
      </div>
    </div>
  );
};

export default LandingPage;
