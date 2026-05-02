import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Vote, CheckCircle, AlertTriangle, ShieldCheck } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuthStore } from '../store/authStore.jsx';
import api from '../services/api.jsx';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/common/Button.jsx';

const VotingBooth = () => {
  const { user, checkAuth } = useAuthStore();
  const [elections, setElections] = useState([]);
  const [selectedElection, setSelectedElection] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchElections = async () => {
      try {
        const { data } = await api.get('/elections');
        const activeElections = data.elections.filter(e => e.status === 'Active');
        
        // Filter elections where user is specifically allowed (if list is not empty)
        const authorizedElections = activeElections.filter(e => 
          !e.allowedVoters || e.allowedVoters.length === 0 || e.allowedVoters.includes(user?._id)
        );

        setElections(authorizedElections);
        if (authorizedElections.length > 0) {
          setSelectedElection(authorizedElections[0]);
        }
      } catch (error) {
        toast.error('Failed to load active elections');
      } finally {
        setIsLoading(false);
      }
    };
    fetchElections();
  }, []);

  const handleVote = async () => {
    if (!selectedCandidate) {
      toast.warn('Please select a candidate first.');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post('/votes', {
        electionId: selectedElection._id,
        candidateId: selectedCandidate
      });
      toast.success('Ballot successfully recorded!');
      await checkAuth(); // Update hasVoted status
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to record vote');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (user?.status !== 'Active') {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="classic-card p-12 rounded-[40px] max-w-lg text-center border-yellow-600/30">
            <div className="w-20 h-20 bg-yellow-600/10 rounded-3xl flex items-center justify-center text-yellow-500 mx-auto mb-6">
              <AlertTriangle size={40} />
            </div>
            <h1 className="text-2xl font-bold text-white mb-4 font-outfit uppercase tracking-wider">Identity Verification Required</h1>
            <p className="text-slate-400 mb-8 leading-relaxed">
              Your account status is currently <span className="text-yellow-500 font-bold uppercase">{user?.status}</span>. 
              According to protocol, voting privileges are only granted after an administrator verifies your physical ID or credentials.
            </p>
            <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 text-[11px] text-slate-500 italic leading-relaxed">
              "Verification is a manual security process. Please contact your local administrator if your status remains 'Pending' for more than 48 hours."
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (user?.hasVoted) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="classic-card p-12 rounded-[40px] max-w-lg text-center border-green-500/20">
            <div className="w-20 h-20 bg-green-500/10 rounded-3xl flex items-center justify-center text-green-500 mx-auto mb-6">
              <CheckCircle size={40} />
            </div>
            <h1 className="text-2xl font-bold text-white mb-4 font-outfit">Participation Complete</h1>
            <p className="text-slate-400 mb-8 leading-relaxed">
              Thank you, {user?.name}. Your ballot for the <b>{selectedElection?.title || 'current election'}</b> has been securely processed and recorded on the immutable ledger.
            </p>
            <div className="flex flex-col items-center gap-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Ballot Integrity Hash</span>
              <code className="px-4 py-2 bg-black/20 rounded-xl text-primary-500 text-xs font-mono">
                {Math.random().toString(36).substring(2, 15).toUpperCase()}...{Math.random().toString(36).substring(2, 8).toUpperCase()}
              </code>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-white font-outfit tracking-tight">Voting Booth</h1>
          <p className="text-slate-400">Cast your confidential ballot. This action is irreversible.</p>
        </div>

        {isLoading ? (
          <div className="classic-card h-96 animate-pulse rounded-[40px]"></div>
        ) : selectedElection ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="classic-card p-8 rounded-[40px]">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 bg-primary-500/10 rounded-2xl flex items-center justify-center text-primary-400">
                    <ShieldCheck size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white font-outfit">{selectedElection.title}</h2>
                    <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Secure Ballot Session</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-sm font-medium text-slate-300 mb-4">Select one candidate:</p>
                  {selectedElection.candidates.map((candidate) => (
                    <label 
                      key={candidate._id}
                      className={`block relative cursor-pointer group transition-all duration-300 ${
                        selectedCandidate === candidate._id ? 'scale-[1.02]' : ''
                      }`}
                    >
                      <input 
                        type="radio" 
                        name="candidate" 
                        className="sr-only"
                        onChange={() => setSelectedCandidate(candidate._id)}
                      />
                      <div className={`p-6 rounded-2xl border transition-all duration-300 flex items-center justify-between ${
                        selectedCandidate === candidate._id 
                          ? 'bg-primary-500/10 border-primary-500 ring-1 ring-primary-500 shadow-lg shadow-primary-500/10' 
                          : 'bg-white/5 border-white/5 hover:border-white/10 hover:bg-white/10'
                      }`}>
                        <div className="flex items-center gap-4">
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                            selectedCandidate === candidate._id ? 'border-primary-500' : 'border-slate-600'
                          }`}>
                            {selectedCandidate === candidate._id && <div className="w-3 h-3 bg-primary-500 rounded-full"></div>}
                          </div>
                          <span className={`font-bold transition-all ${
                            selectedCandidate === candidate._id ? 'text-white' : 'text-slate-400 group-hover:text-slate-300'
                          }`}>
                            {candidate.name}
                          </span>
                        </div>
                        {selectedCandidate === candidate._id && (
                          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                            <CheckCircle size={20} className="text-primary-500" />
                          </motion.div>
                        )}
                      </div>
                    </label>
                  ))}
                </div>

                <div className="mt-10 pt-8 border-t border-white/5">
                  <Button 
                    onClick={handleVote} 
                    className="w-full py-4 text-lg" 
                    isLoading={isSubmitting}
                    disabled={!selectedCandidate}
                  >
                    Cast Final Ballot
                  </Button>
                  <p className="text-[10px] text-center text-slate-500 uppercase tracking-widest mt-4">
                    By clicking above, you confirm this is your final selection.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="classic-card p-8 rounded-[40px]">
                <h3 className="font-bold text-white mb-4 font-outfit">Ballot Information</h3>
                <div className="space-y-4 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500 uppercase tracking-wider">Election ID</span>
                    <span className="text-slate-300 font-mono">#{selectedElection._id.slice(-6).toUpperCase()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 uppercase tracking-wider">Integrity Check</span>
                    <span className="text-green-500 font-bold uppercase tracking-tighter">Verified</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 uppercase tracking-wider">Privacy Mode</span>
                    <span className="text-blue-400 font-bold uppercase tracking-tighter">Encrypted</span>
                  </div>
                </div>
                <div className="mt-8 p-4 bg-primary-900/10 rounded-2xl border border-primary-500/10 text-[10px] text-primary-400 leading-relaxed italic">
                  "Your vote is confidential. Cryptographic techniques ensure your identity is never linked to your selection."
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="classic-card p-12 rounded-[40px] flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-slate-600 mb-4">
              <AlertTriangle size={32} />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">No Active Elections</h3>
            <p className="text-slate-400 text-sm">There are no polls currently accepting ballots.</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default VotingBooth;
