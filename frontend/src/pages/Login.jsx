import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogIn } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuthStore } from '../store/authStore.jsx';
import Button from '../components/common/Button';
import Input from '../components/common/Input';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await login({ email, password });
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 bg-dark-950 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-[10%] left-[20%] w-64 h-64 bg-primary-500/10 rounded-full blur-[100px] animate-pulse-slow"></div>
      <div className="absolute bottom-[10%] right-[20%] w-96 h-96 bg-primary-700/10 rounded-full blur-[100px] animate-pulse-slow"></div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="w-full max-w-md"
      >
        <div className="classic-card p-8 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <LogIn size={120} />
          </div>

          <div className="mb-8 text-center sm:text-left">
            <h1 className="text-3xl font-bold font-outfit text-white mb-2 tracking-tight">Access Secure Node</h1>
            <p className="text-slate-400">Enterprise Voting Infrastructure Authentication.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="Email Address"
              placeholder="voter@enterprise.com"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              label="Security Password"
              placeholder="••••••••"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <div className="pt-2">
              <Button type="submit" className="w-full py-4 text-lg" isLoading={isLoading}>
                Authorize Session
              </Button>
            </div>
          </form>

          <p className="mt-8 text-center text-slate-400">
            Unauthorized?{' '}
            <Link to="/register" className="text-primary-500 hover:text-primary-400 font-medium transition-colors">
              Register Voter Identity
            </Link>
          </p>
        </div>

        <p className="mt-8 text-center text-xs text-slate-500 uppercase tracking-widest">
          Secured by RSA-4096 & Quantum-Safe Protocols
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
