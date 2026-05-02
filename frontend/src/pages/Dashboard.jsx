import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Vote, Activity, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../store/authStore.jsx';
import api from '../services/api.jsx';
import { toast } from 'react-toastify';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/common/Button.jsx';

const StatCard = ({ title, value, icon: Icon, color, subtitle }) => {
  // Tailwind dynamic classes must be full strings to be picked up by the compiler
  const colorClasses = {
    blue: 'text-blue-500 bg-blue-500/10 text-blue-400',
    green: 'text-green-500 bg-green-500/10 text-green-400',
    yellow: 'text-yellow-500 bg-yellow-500/10 text-yellow-400',
    primary: 'text-primary-500 bg-primary-500/10 text-primary-400',
    red: 'text-red-500 bg-red-500/10 text-red-400'
  };

  const selectedColor = colorClasses[color] || colorClasses.primary;
  const [textColor, bgColor, iconColor] = selectedColor.split(' ');

  return (
    <div className="classic-card p-6 rounded-3xl relative overflow-hidden group">
      <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500 ${textColor}`}>
        <Icon size={80} />
      </div>
      <div className="relative z-10">
        <div className={`w-12 h-12 rounded-2xl ${bgColor} flex items-center justify-center ${iconColor} mb-4`}>
          <Icon size={24} />
        </div>
        <p className="text-slate-400 text-sm font-medium mb-1 uppercase tracking-wider">{title}</p>
        <h3 className="text-3xl font-bold text-white font-outfit">{value}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-2">{subtitle}</p>}
      </div>
    </div>
  );
};

const VoterDashboard = ({ user }) => {
  const [elections, setElections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchElections = async () => {
      try {
        const { data } = await api.get('/elections');
        setElections(data.elections);
      } catch (error) {
        console.error('Failed to fetch elections');
        toast.error('Connection lost. Could not retrieve active polls.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchElections();
  }, []);

  const handleRequestCard = async () => {
    try {
      // For now, we just toast and maybe hit a dummy endpoint or use the existing update status logic
      // But actually, registration already sets status to Pending. 
      // So if status is Pending, we show 'Awaiting Approval'.
      toast.info('Verification request is already in progress.');
    } catch (error) {
      toast.error('Failed to submit request');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white font-outfit tracking-tight">Citizen Portal</h1>
          <p className="text-slate-400">Welcome back, {user?.name}. Your identity is {user?.status}.</p>
        </div>
        <div className="flex items-center gap-3 bg-white/5 border border-white/5 px-4 py-2 rounded-2xl">
          <div className={`w-2 h-2 rounded-full ${user?.status === 'Active' ? 'bg-green-500' : 'bg-yellow-500'} animate-pulse`}></div>
          <span className="text-xs font-bold uppercase tracking-widest text-slate-300">Auth Status: {user?.status}</span>
        </div>
      </div>

      {user?.status === 'Pending' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="classic-card p-8 rounded-[40px] border-yellow-600/20 bg-yellow-600/5"
        >
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-yellow-600/10 rounded-3xl flex items-center justify-center text-yellow-600">
              <Clock size={32} />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white font-outfit mb-1 uppercase tracking-tight">Identity Verification Log</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Your application for a <b>Digital Voter Card</b> is currently in the <b>Verification Pipeline</b>. Our administrators are auditing your provided credentials.
              </p>
            </div>
            <Button variant="secondary" className="border-slate-800 text-slate-400 hover:text-white" onClick={handleRequestCard}>
              Audit Status
            </Button>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Current Standing" 
          value={user?.hasVoted ? "Voted" : "Not Voted"} 
          icon={CheckCircle} 
          color={user?.hasVoted ? "green" : "blue"}
          subtitle={user?.hasVoted ? "Participation recorded in ledger" : "Your vote is pending submission"}
        />
        <StatCard 
          title="Identity Status" 
          value={user?.status} 
          icon={user?.status === 'Active' ? CheckCircle : Clock} 
          color={user?.status === 'Active' ? "green" : "yellow"}
          subtitle={user?.status === 'Active' ? "Full voting privileges granted" : "Pending administrative review"}
        />
        <StatCard 
          title="Active Polls" 
          value={elections?.filter?.(e => e.status === 'Active')?.length || 0} 
          icon={Vote} 
          color="primary"
          subtitle="Open elections requiring participation"
        />
      </div>

      <div>
        <h2 className="text-xl font-bold text-white mb-6 font-outfit">Active Elections</h2>
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <div key={i} className="classic-card h-48 animate-pulse rounded-3xl"></div>)}
          </div>
        ) : (elections?.length > 0) ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {elections.map((election) => (
              <motion.div
                key={election._id}
                whileHover={{ y: -4 }}
                className="classic-card p-6 rounded-3xl group"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-primary-500/10 rounded-2xl text-primary-400 group-hover:bg-primary-500 group-hover:text-white transition-all duration-300">
                    <Vote size={24} />
                  </div>
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                    election.status === 'Active' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                  }`}>
                    {election.status}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-primary-400 transition-colors">{election.title}</h3>
                <p className="text-xs text-slate-400 mb-6 line-clamp-2">Participation is mandatory for all active citizens in this jurisdiction.</p>
                <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                  <span>Candidates: {election.candidates?.length || 0}</span>
                  <span>Votes: {election.candidates?.reduce?.((sum, c) => sum + (c.voteCount || 0), 0) || 0}</span>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="classic-card p-12 rounded-3xl flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-slate-600 mb-4">
              <AlertCircle size={32} />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">No Active Polls</h3>
            <p className="text-slate-400 text-sm">There are no elections currently active in your region.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const AdminDashboard = ({ user }) => {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/admin/dashboard');
        if (data.success) {
          setStats(data.dashboard);
        } else {
          setError(data.message || 'Failed to load statistics');
        }
      } catch (err) {
        console.error('Failed to fetch dashboard stats');
        setError('Connection to secure node lost. Please check backend status.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (isLoading) return <div className="animate-pulse space-y-8">
    <div className="h-10 bg-white/5 w-1/4 rounded-lg"></div>
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-white/5 rounded-3xl"></div>)}
    </div>
  </div>;

  if (error) return (
    <div className="classic-card p-12 rounded-3xl flex flex-col items-center justify-center text-center">
      <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-400 mb-4">
        <AlertCircle size={32} />
      </div>
      <h3 className="text-lg font-bold text-white mb-1">Telemetry Error</h3>
      <p className="text-slate-400 text-sm mb-6">{error}</p>
      <Button onClick={() => window.location.reload()}>Retry Connection</Button>
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white font-outfit tracking-tight">Command Center</h1>
        <p className="text-slate-400">High-Integrity Election Oversight Dashboard.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Voters" value={stats?.overview?.totalVoters || 0} icon={Users} color="blue" />
        <StatCard title="Participation" value={`${stats?.overview?.turnoutPercentage || 0}%`} icon={Activity} color="green" subtitle="Real-time voter turnout" />
        <StatCard title="Active Polls" value={stats?.electionStats?.filter?.(e => e.status === 'Active')?.length || 0} icon={Vote} color="primary" />
        <StatCard title="Pending Review" value={stats?.overview?.pendingVoters || 0} icon={Clock} color="yellow" subtitle="Identities awaiting verification" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="classic-card rounded-3xl overflow-hidden">
            <div className="px-8 py-6 border-b border-white/5 bg-white/5 flex items-center justify-between">
              <h3 className="font-bold text-white font-outfit">Regional Distribution</h3>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Live Ledger</span>
            </div>
            <div className="p-8">
              <div className="space-y-6">
                {stats?.geographicDistribution?.map((region) => (
                  <div key={region._id} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-300 font-medium">{region._id}</span>
                      <span className="text-slate-500">{region.voted} / {region.count} Voted</span>
                    </div>
                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(region.voted / region.count) * 100}%` }}
                        className="h-full bg-primary-500 rounded-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="classic-card rounded-3xl overflow-hidden">
            <div className="px-8 py-6 border-b border-white/5 bg-white/5 flex items-center justify-between">
              <h3 className="font-bold text-white font-outfit">Active Poll Status</h3>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Real-time Metrics</span>
            </div>
            <div className="p-0">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] uppercase tracking-widest text-slate-500 border-b border-white/5">
                    <th className="px-8 py-4 font-bold">Election</th>
                    <th className="px-8 py-4 font-bold text-center">Status</th>
                    <th className="px-8 py-4 font-bold text-right">Total Votes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {stats?.electionStats?.map((election) => (
                    <tr key={election._id} className="group hover:bg-white/5 transition-colors">
                      <td className="px-8 py-4">
                        <p className="text-sm font-bold text-white">{election.title}</p>
                        <p className="text-[10px] text-slate-500 uppercase tracking-tighter">{election.candidateCount} Candidates</p>
                      </td>
                      <td className="px-8 py-4">
                        <div className="flex justify-center">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest border ${
                            election.status === 'Active' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                          }`}>
                            {election.status}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-4 text-right">
                        <span className="text-sm font-mono text-primary-400 font-bold">{election.totalVotes}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="classic-card rounded-3xl overflow-hidden h-full">
            <div className="px-8 py-6 border-b border-white/5 bg-white/5">
              <h3 className="font-bold text-white font-outfit">Audit Log</h3>
            </div>
            <div className="p-6 overflow-y-auto max-h-[600px] space-y-6">
              {stats?.recentActivity?.map((log) => (
                <div key={log._id} className="relative pl-6 border-l border-white/10 group">
                  <div className="absolute left-[-5px] top-0 w-[9px] h-[9px] rounded-full bg-primary-500 ring-4 ring-dark-950 group-hover:scale-125 transition-transform" />
                  <p className="text-xs font-bold text-slate-300 uppercase tracking-tight">{log.action.replace('_', ' ')}</p>
                  <p className="text-[10px] text-slate-500 mt-1">{log.performedBy?.name || 'System'}</p>
                  <p className="text-[9px] text-slate-600 mt-2 font-mono">{new Date(log.createdAt).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { user, isLoading: isAuthLoading } = useAuthStore();
  
  if (isAuthLoading || !user) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-dark-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest animate-pulse">Synchronizing Identity...</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout>
      {user?.role === 'Admin' ? <AdminDashboard user={user} /> : <VoterDashboard user={user} />}
    </DashboardLayout>
  );
};

export default Dashboard;
