import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Check, X, Search } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api.jsx';
import DashboardLayout from '../layouts/DashboardLayout';

const VotersControl = () => {
  const [voters, setVoters] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchVoters = async () => {
    try {
      const { data } = await api.get('/admin/voters');
      setVoters(data.voters);
    } catch (error) {
      toast.error('Failed to load voters list');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVoters();
  }, []);

  const handleApprove = async (id) => {
    try {
      await api.patch(`/admin/voters/${id}/approve`);
      toast.success('Identity verified and approved.');
      fetchVoters();
    } catch (error) {
      toast.error('Approval process failed.');
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('IRREVERSIBLE: Reject and delete this voter identity?')) return;
    try {
      await api.delete(`/admin/voters/${id}/reject`);
      toast.success('Identity rejected.');
      fetchVoters();
    } catch (error) {
      toast.error('Rejection failed.');
    }
  };

  const filteredVoters = (voters || []).filter(v => 
    v.name?.toLowerCase().includes(search.toLowerCase()) || 
    v.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white font-outfit tracking-tight">Identity Control</h1>
            <p className="text-slate-400">Review and verify citizen digital credentials.</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input 
              type="text" 
              placeholder="Search identities..." 
              className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/50 text-sm transition-all text-white"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="classic-card rounded-[40px] overflow-hidden">
          <div className="p-0">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[10px] uppercase tracking-[0.2em] text-slate-500 border-b border-white/5 bg-white/5">
                  <th className="px-8 py-5 font-bold">Citizen Identity</th>
                  <th className="px-8 py-5 font-bold">Jurisdiction</th>
                  <th className="px-8 py-5 font-bold text-center">Security Status</th>
                  <th className="px-8 py-5 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading ? (
                  [1, 2, 3].map(i => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan="4" className="px-8 py-6 h-20 bg-white/2"></td>
                    </tr>
                  ))
                ) : filteredVoters.length > 0 ? (
                  filteredVoters.map((voter) => (
                    <tr key={voter._id} className="group hover:bg-white/5 transition-colors">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-sm font-bold text-primary-500 group-hover:scale-110 transition-transform">
                            {voter.name.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-white">{voter.name}</p>
                            <p className="text-xs text-slate-500">{voter.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className="text-xs text-slate-400 font-medium">{voter.region || 'Global'}</span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex justify-center">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${
                            voter.status === 'Active' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                          }`}>
                            {voter.status}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex justify-end gap-3">
                          {voter.status === 'Pending' && (
                            <button 
                              onClick={() => handleApprove(voter._id)}
                              className="p-2 rounded-xl bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white transition-all shadow-lg shadow-green-500/10"
                              title="Authorize Identity"
                            >
                              <Check size={18} />
                            </button>
                          )}
                          <button 
                            onClick={() => handleReject(voter._id)}
                            className="p-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-lg shadow-red-500/10"
                            title="Purge Identity"
                          >
                            <X size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="px-8 py-24 text-center">
                      <div className="w-16 h-16 bg-white/5 rounded-3xl flex items-center justify-center text-slate-700 mx-auto mb-4 border border-white/5">
                        <Users size={32} />
                      </div>
                      <h3 className="text-lg font-bold text-white font-outfit">No Records Found</h3>
                      <p className="text-slate-400 text-sm">No identity profiles match your current search parameters.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default VotersControl;
