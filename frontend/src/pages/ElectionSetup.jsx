import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Plus, Trash2, CheckCircle, AlertTriangle, Play, Square } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api.jsx';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/common/Button.jsx';
import Input from '../components/common/Input';

const ElectionSetup = () => {
  const [elections, setElections] = useState([]);
  const [voters, setVoters] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newElection, setNewElection] = useState({
    title: '',
    startTime: '',
    endTime: '',
    allowedVoters: [],
    candidates: [{ name: '' }, { name: '' }]
  });

  const fetchElections = async () => {
    try {
      const [electionsRes, votersRes] = await Promise.all([
        api.get('/elections'),
        api.get('/admin/voters')
      ]);
      setElections(electionsRes.data.elections);
      setVoters(votersRes.data.voters?.filter?.(v => v.status === 'Active') || []);
    } catch (error) {
      toast.error('Initialization error: Failed to sync election data.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchElections();
  }, []);

  const handleAddCandidate = () => {
    setNewElection(prev => ({
      ...prev,
      candidates: [...prev.candidates, { name: '' }]
    }));
  };

  const handleCandidateChange = (index, value) => {
    const updated = [...newElection.candidates];
    updated[index].name = value;
    setNewElection(prev => ({ ...prev, candidates: updated }));
  };

  const handleRemoveCandidate = (index) => {
    if (newElection.candidates.length <= 2) return;
    const updated = newElection.candidates.filter((_, i) => i !== index);
    setNewElection(prev => ({ ...prev, candidates: updated }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      await api.post('/elections', newElection);
      toast.success('New election protocol established.');
      setNewElection({ title: '', startTime: '', endTime: '', allowedVoters: [], candidates: [{ name: '' }, { name: '' }] });
      fetchElections();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Protocol creation failed.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.patch(`/elections/${id}/status`, { status });
      toast.success(`Protocol state changed to ${status}.`);
      fetchElections();
    } catch (error) {
      toast.error('State transition error.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('CRITICAL: Permanently delete this election and all associated data?')) return;
    try {
      await api.delete(`/elections/${id}`);
      toast.success('Protocol terminated.');
      fetchElections();
    } catch (error) {
      toast.error('Termination failed.');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-white font-outfit tracking-tight">Election Infrastructure</h1>
          <p className="text-slate-400">Establish and manage cryptographic voting protocols.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="classic-card p-8 rounded-[40px] sticky top-8">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-primary-500/10 rounded-2xl flex items-center justify-center text-primary-400">
                  <Plus size={20} />
                </div>
                <h2 className="text-xl font-bold text-white font-outfit">New Protocol</h2>
              </div>

              <form onSubmit={handleCreate} className="space-y-6">
                <Input 
                  label="Election Title" 
                  placeholder="National Referendum 2026"
                  value={newElection.title}
                  onChange={(e) => setNewElection(prev => ({ ...prev, title: e.target.value }))}
                  required
                />

                <Input 
                  label="Start Time" 
                  type="datetime-local"
                  value={newElection.startTime}
                  onChange={(e) => setNewElection(prev => ({ ...prev, startTime: e.target.value }))}
                  required
                />

                <Input 
                  label="End Time" 
                  type="datetime-local"
                  value={newElection.endTime}
                  onChange={(e) => setNewElection(prev => ({ ...prev, endTime: e.target.value }))}
                  required
                />

                <div className="space-y-3">
                  <label className="label-text">Assign Valid Voters</label>
                  <div className="max-h-40 overflow-y-auto space-y-2 p-4 bg-white/5 rounded-2xl border border-white/10">
                    {voters.map(voter => (
                      <label key={voter._id} className="flex items-center gap-3 cursor-pointer group">
                        <input 
                          type="checkbox" 
                          className="w-4 h-4 rounded border-white/10 bg-white/5 text-primary-500 focus:ring-primary-500/50"
                          checked={newElection.allowedVoters.includes(voter._id)}
                          onChange={(e) => {
                            const updated = e.target.checked 
                              ? [...newElection.allowedVoters, voter._id]
                              : newElection.allowedVoters.filter(id => id !== voter._id);
                            setNewElection(prev => ({ ...prev, allowedVoters: updated }));
                          }}
                        />
                        <span className="text-xs text-slate-400 group-hover:text-white transition-colors">{voter.name}</span>
                      </label>
                    ))}
                    {voters.length === 0 && <p className="text-[10px] text-slate-600 italic">No active voters available</p>}
                  </div>
                  <p className="text-[9px] text-slate-500 uppercase tracking-widest mt-1 ml-1">Leave empty to allow all active voters</p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between mb-2">
                    <label className="label-text">Ballot Candidates</label>
                    <button 
                      type="button" 
                      onClick={handleAddCandidate}
                      className="text-[10px] font-bold text-primary-500 uppercase tracking-widest hover:text-primary-400 transition-colors"
                    >
                      + Add Option
                    </button>
                  </div>
                  {newElection.candidates.map((c, i) => (
                    <div key={i} className="flex gap-2">
                      <input 
                        className="flex-1 input-field py-2 text-sm" 
                        placeholder={`Option ${i + 1}`}
                        value={c.name}
                        onChange={(e) => handleCandidateChange(i, e.target.value)}
                        required
                      />
                      {newElection.candidates.length > 2 && (
                        <button 
                          type="button" 
                          onClick={() => handleRemoveCandidate(i)}
                          className="p-2 text-slate-600 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <Button type="submit" className="w-full py-3 mt-4" isLoading={isCreating}>
                  Initialize Election
                </Button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            {isLoading ? (
              [1, 2].map(i => <div key={i} className="classic-card h-48 animate-pulse rounded-[40px]"></div>)
            ) : elections.length > 0 ? (
              <div className="grid grid-cols-1 gap-6">
                {elections.map((election) => (
                  <motion.div
                    key={election._id}
                    layout
                    className="classic-card p-8 rounded-[40px] relative overflow-hidden group"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold text-white font-outfit">{election.title}</h3>
                          <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-widest border ${
                            election.status === 'Active' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 
                            election.status === 'Ended' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                            'bg-blue-500/10 text-blue-400 border-blue-500/20'
                          }`}>
                            {election.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mb-4 font-mono">UID: {election._id}</p>
                        <div className="flex flex-wrap gap-2">
                          {election.candidates.map((c, i) => (
                            <span key={i} className="px-3 py-1 bg-white/5 border border-white/5 rounded-lg text-[10px] text-slate-400">
                              {c.name}: <span className="text-primary-400 font-bold">{c.voteCount}</span>
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {election.status === 'Upcoming' && (
                          <button 
                            onClick={() => handleStatusUpdate(election._id, 'Active')}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white transition-all text-xs font-bold uppercase tracking-wider"
                          >
                            <Play size={14} /> Start
                          </button>
                        )}
                        {election.status === 'Active' && (
                          <button 
                            onClick={() => handleStatusUpdate(election._id, 'Ended')}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all text-xs font-bold uppercase tracking-wider"
                          >
                            <Square size={14} /> Stop
                          </button>
                        )}
                        <button 
                          onClick={() => handleDelete(election._id)}
                          className="p-3 rounded-xl bg-white/5 text-slate-500 hover:bg-red-500 hover:text-white transition-all"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="classic-card p-20 rounded-[40px] flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-white/5 rounded-3xl flex items-center justify-center text-slate-700 mx-auto mb-4 border border-white/5">
                  <AlertTriangle size={32} />
                </div>
                <h3 className="text-lg font-bold text-white font-outfit">No Active Infrastructure</h3>
                <p className="text-slate-400 text-sm">Initialize a new election protocol to begin.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ElectionSetup;
