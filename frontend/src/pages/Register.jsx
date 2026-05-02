import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserPlus } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuthStore } from '../store/authStore.jsx';
import Button from '../components/common/Button';
import Input from '../components/common/Input';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phoneNumber: '',
    region: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const register = useAuthStore((state) => state.register);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await register(formData);
      toast.success('Registration request submitted! Please wait for admin approval.');
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 bg-dark-950 relative overflow-hidden">
      <div className="absolute top-[5%] right-[10%] w-72 h-72 bg-blue-500/10 rounded-full blur-[100px] animate-pulse-slow"></div>
      <div className="absolute bottom-[5%] left-[10%] w-80 h-80 bg-indigo-700/10 rounded-full blur-[100px] animate-pulse-slow"></div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="w-full max-w-lg"
      >
        <div className="classic-card p-8 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <UserPlus size={120} />
          </div>

          <div className="mb-8 text-center sm:text-left">
            <h1 className="text-3xl font-bold font-outfit text-white mb-2 tracking-tight">Voter Onboarding</h1>
            <p className="text-slate-400">Initialize your digital identity for the upcoming election.</p>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Input
              label="Full Name"
              name="name"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
              required
              className="sm:col-span-2"
            />

            <Input
              label="Email Address"
              name="email"
              type="email"
              placeholder="voter@enterprise.com"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <Input
              label="Phone Number"
              name="phoneNumber"
              placeholder="+1 (555) 000-0000"
              value={formData.phoneNumber}
              onChange={handleChange}
              required
            />

            <Input
              label="Geographic Region"
              name="region"
              placeholder="North America"
              value={formData.region}
              onChange={handleChange}
              required
            />

            <Input
              label="Security Password"
              name="password"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
              className="sm:col-span-2"
            />

            <div className="sm:col-span-2 pt-2">
              <Button type="submit" className="w-full py-4 text-lg" isLoading={isLoading}>
                Register Identity
              </Button>
            </div>
          </form>

          <p className="mt-8 text-center text-slate-400">
            Already registered?{' '}
            <Link to="/login" className="text-primary-500 hover:text-primary-400 font-medium transition-colors">
              Access Vault
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
