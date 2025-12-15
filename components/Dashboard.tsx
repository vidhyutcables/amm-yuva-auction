
import React, { useState } from 'react';
import { Team, PlayerRole } from '../types';
import { X, Trophy, AlertTriangle, TrendingUp, Users, ChevronRight, User, Shield, Zap, Target, Crosshair } from 'lucide-react';

interface DashboardProps {
  teams: Team[];
  onClose: () => void;
  totalSlotsPerTeam: number;
}

const getRoleIcon = (role: string) => {
    switch (role) {
        case PlayerRole.BATSMAN: return <Target className="w-3 h-3" />;
        case PlayerRole.BOWLER: return <Zap className="w-3 h-3" />;
        case PlayerRole.ALL_ROUNDER: return <Crosshair className="w-3 h-3" />;
        case PlayerRole.WICKET_KEEPER: return <Shield className="w-3 h-3" />;
        default: return <User className="w-3 h-3" />;
    }
};

const getRoleStyle = (role: string) => {
    switch (role) {
        case PlayerRole.BATSMAN: return "bg-blue-500/10 text-blue-400 border-blue-500/20 group-hover:bg-blue-500/20 group-hover:border-blue-500/40";
        case PlayerRole.BOWLER: return "bg-red-500/10 text-red-400 border-red-500/20 group-hover:bg-red-500/20 group-hover:border-red-500/40";
        case PlayerRole.ALL_ROUNDER: return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20 group-hover:bg-yellow-500/20 group-hover:border-yellow-500/40";
        case PlayerRole.WICKET_KEEPER: return "bg-purple-500/10 text-purple-400 border-purple-500/20 group-hover:bg-purple-500/20 group-hover:border-purple-500/40";
        default: return "bg-slate-500/10 text-slate-400 border-slate-500/20";
    }
};

export const Dashboard: React.FC<DashboardProps> = ({ teams, onClose, totalSlotsPerTeam }) => {
  const [viewingSquad, setViewingSquad] = useState<Team | null>(null);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/90 backdrop-blur-md animate-fade-in">
      <div className="glass-panel w-full max-w-7xl max-h-[90vh] rounded-3xl overflow-hidden flex flex-col shadow-2xl border border-white/10 relative">
        
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5 shrink-0">
          <div>
              <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                <Trophy className="text-yellow-500 w-8 h-8" /> 
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-yellow-500">Live Leaderboard</span>
              </h2>
              <p className="text-slate-400 text-sm mt-1">Real-time stats and budget tracking</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white hover:bg-white/10 p-2 rounded-full transition-all">
            <X className="w-8 h-8" />
          </button>
        </div>
        
        {/* Content */}
        <div className="overflow-auto flex-1 p-8 bg-[#05020A] custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {teams.map((team, idx) => {
              const playersCount = team.players.length;
              const slotsLeft = totalSlotsPerTeam - playersCount;
              const isFull = slotsLeft === 0;
              const progress = (playersCount / totalSlotsPerTeam) * 100;
              const sortedBuys = [...team.players].sort((a,b) => b.soldPrice - a.soldPrice);
              
              return (
                <div key={team.id} className="group relative bg-slate-800/40 rounded-2xl overflow-hidden border border-slate-700/50 hover:border-fuchsia-500/50 transition-all duration-300 hover:bg-slate-800/60 hover:-translate-y-1 flex flex-col">
                  
                  {/* Team Header */}
                  <div className="p-5 flex items-start gap-4 pb-0">
                      <div className="relative">
                          <img src={team.logoUrl} alt={team.name} className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-600 shadow-lg group-hover:scale-105 transition-transform" />
                          <div className="absolute -top-2 -right-2 bg-slate-900 text-xs text-slate-400 px-2 py-0.5 rounded border border-slate-700">#{idx+1}</div>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-xl text-white group-hover:text-fuchsia-400 transition-colors leading-tight mb-1">{team.name}</h3>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                             <span className="bg-slate-700/50 px-2 py-0.5 rounded">ID: {team.id}</span>
                        </div>
                      </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="px-5 mt-4">
                      <div className="flex justify-between text-xs text-slate-400 mb-1">
                          <span>Squad Completion</span>
                          <span className={isFull ? "text-green-400 font-bold" : ""}>{Math.round(progress)}%</span>
                      </div>
                      <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                        <div 
                            className={`h-full transition-all duration-500 ${isFull ? 'bg-green-500' : 'bg-gradient-to-r from-violet-500 to-fuchsia-500'}`} 
                            style={{ width: `${progress}%` }}
                        />
                      </div>
                  </div>
                  
                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-3 p-5">
                      <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Purse Left</p>
                        <p className="text-xl font-bold text-green-400 font-mono mt-1">
                           ₹{(team.purse / 100000).toFixed(1)} L
                        </p>
                      </div>
                      <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">
                         <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Slots Open</p>
                         <p className={`text-xl font-bold mt-1 ${slotsLeft <= 2 ? 'text-red-400' : 'text-white'}`}>
                            {slotsLeft}
                         </p>
                      </div>
                  </div>
                  
                  {/* Top Buys Section */}
                  <div className="px-5 pb-5 flex-1 flex flex-col">
                    {sortedBuys.length > 0 ? (
                        <div className="bg-slate-900/30 rounded-xl p-3 border border-slate-700/30 flex-1 flex flex-col">
                            <div className="flex items-center gap-2 text-xs text-slate-500 font-bold uppercase mb-2">
                                <TrendingUp className="w-3 h-3" /> Top Signings
                            </div>
                            <div className="space-y-2 mb-3">
                                {sortedBuys.slice(0, 3).map(p => (
                                    <div key={p.id} className="flex justify-between items-center text-sm group/player">
                                        <div className="flex items-center gap-2 overflow-hidden">
                                            <div className="w-6 h-6 rounded-full bg-slate-700 flex-shrink-0 overflow-hidden border border-slate-600">
                                                {p.photoUrl ? <img src={p.photoUrl} className="w-full h-full object-cover"/> : <span className="flex items-center justify-center w-full h-full text-[10px]">{p.name[0]}</span>}
                                            </div>
                                            <span className="text-slate-300 truncate group-hover/player:text-white transition-colors">{p.name}</span>
                                        </div>
                                        <span className="text-slate-400 font-mono text-xs">₹{(p.soldPrice / 100000).toFixed(1)}L</span>
                                    </div>
                                ))}
                            </div>
                            
                            <button 
                                onClick={() => setViewingSquad(team)}
                                className="w-full mt-auto py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-500 rounded-lg text-xs font-medium text-slate-300 hover:text-white transition-all flex items-center justify-center gap-1"
                            >
                                <Users className="w-3 h-3" /> View All {team.players.length} Players <ChevronRight className="w-3 h-3" />
                            </button>
                        </div>
                    ) : (
                        <div className="text-center py-4 text-xs text-slate-600 italic">No players purchased yet</div>
                    )}
                  </div>

                  {team.players.some(p => p.isReserve) && (
                        <div className="absolute top-0 right-0 p-2">
                            <div className="bg-yellow-500/10 text-yellow-500 p-1.5 rounded-bl-xl rounded-tr-xl border-l border-b border-yellow-500/20" title="Reserve Player Assigned">
                                <AlertTriangle className="w-3 h-3" />
                            </div>
                        </div>
                   )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Squad Modal Overlay */}
        {viewingSquad && (
            <div className="absolute inset-0 z-50 bg-[#05020A] animate-scale-in flex flex-col">
                {/* Background Aesthetics */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[120px]"></div>
                    <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-fuchsia-600/10 rounded-full blur-[120px]"></div>
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
                </div>

                {/* Header */}
                <div className="relative z-10 px-8 py-6 border-b border-white/10 flex justify-between items-center bg-black/20 backdrop-blur-md">
                    <div className="flex items-center gap-6">
                        <div className="relative">
                            <div className="absolute inset-0 bg-white/20 blur-xl rounded-full"></div>
                            <img src={viewingSquad.logoUrl} className="w-20 h-20 rounded-2xl border-2 border-white/10 relative z-10 shadow-2xl object-cover" />
                        </div>
                        <div>
                            <h2 className="text-4xl font-extrabold text-white tracking-tight mb-1">{viewingSquad.name}</h2>
                            <div className="flex items-center gap-3">
                                <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-slate-300">
                                    {viewingSquad.players.length} Players
                                </span>
                                <span className="px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-xs font-mono font-bold text-green-400">
                                    ₹{(viewingSquad.players.reduce((sum, p) => sum + p.soldPrice, 0) / 10000000).toFixed(2)} Cr Spent
                                </span>
                            </div>
                        </div>
                    </div>
                    <button 
                        onClick={() => setViewingSquad(null)} 
                        className="group flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-all"
                    >
                        <span className="text-sm font-bold uppercase tracking-wider">Close Squad</span> 
                        <div className="p-1 bg-white/10 rounded-full group-hover:bg-white/20 transition-colors">
                            <X className="w-4 h-4" />
                        </div>
                    </button>
                </div>
                
                {/* Scrollable Content */}
                <div className="relative z-10 flex-1 overflow-y-auto p-8 custom-scrollbar">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                         {viewingSquad.players.length === 0 ? (
                            <div className="col-span-full flex flex-col items-center justify-center py-32 text-slate-500 opacity-50">
                                <Users className="w-16 h-16 mb-4" />
                                <p className="text-xl font-medium">No players purchased yet.</p>
                            </div>
                         ) : (
                             viewingSquad.players.map(player => (
                                 <div key={player.id} className="group relative bg-white/[0.03] hover:bg-white/[0.07] border border-white/5 hover:border-white/20 rounded-2xl p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
                                     <div className="flex items-start gap-4">
                                         {/* Avatar */}
                                         <div className="relative">
                                             <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-800 border-2 border-white/5 group-hover:border-white/20 transition-colors shadow-lg">
                                                {player.photoUrl ? (
                                                    <img src={player.photoUrl} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-700 to-slate-800">
                                                        <User className="w-6 h-6 text-slate-400" />
                                                    </div>
                                                )}
                                             </div>
                                             {player.isReserve && (
                                                <div className="absolute -bottom-2 -right-2 bg-yellow-500 text-black p-1 rounded-full border-2 border-[#05020A] shadow-lg" title="Reserve Player">
                                                    <Shield className="w-3 h-3" />
                                                </div>
                                             )}
                                         </div>

                                         {/* Info */}
                                         <div className="flex-1 min-w-0 pt-1">
                                             <h3 className="font-bold text-white text-lg leading-tight truncate mb-1">{player.name}</h3>
                                             <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${getRoleStyle(player.role)}`}>
                                                 {getRoleIcon(player.role)} {player.role}
                                             </div>
                                         </div>
                                     </div>

                                     {/* Footer Price */}
                                     <div className="mt-5 pt-4 border-t border-white/5 flex justify-between items-center">
                                         <div className="text-xs text-slate-500 font-medium">Sold Price</div>
                                         <div className="text-xl font-mono font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">
                                            ₹{(player.soldPrice / 100000).toFixed(1)}L
                                         </div>
                                     </div>
                                 </div>
                             ))
                         )}
                    </div>
                </div>
                
                {/* Footer Stats Bar */}
                <div className="relative z-10 px-8 py-6 bg-black/40 border-t border-white/10 backdrop-blur-md">
                    <div className="grid grid-cols-3 gap-8 max-w-4xl mx-auto">
                        <div className="bg-white/5 rounded-2xl p-4 border border-white/5 flex items-center justify-between group hover:border-white/10 transition-colors">
                            <div>
                                <div className="text-slate-400 text-xs uppercase font-bold tracking-wider mb-1">Squad Strength</div>
                                <div className="text-2xl font-bold text-white group-hover:text-violet-400 transition-colors">{viewingSquad.players.length} / {totalSlotsPerTeam}</div>
                            </div>
                            <div className="w-12 h-12 rounded-full bg-violet-500/10 flex items-center justify-center text-violet-400">
                                <Users className="w-6 h-6" />
                            </div>
                        </div>

                        <div className="bg-white/5 rounded-2xl p-4 border border-white/5 flex items-center justify-between group hover:border-white/10 transition-colors">
                            <div>
                                <div className="text-slate-400 text-xs uppercase font-bold tracking-wider mb-1">Purse Remaining</div>
                                <div className="text-2xl font-bold text-white font-mono group-hover:text-green-400 transition-colors">₹{(viewingSquad.purse / 100000).toFixed(1)} L</div>
                            </div>
                            <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center text-green-400">
                                <TrendingUp className="w-6 h-6" />
                            </div>
                        </div>

                        <div className="bg-white/5 rounded-2xl p-4 border border-white/5 flex items-center justify-between group hover:border-white/10 transition-colors">
                            <div>
                                <div className="text-slate-400 text-xs uppercase font-bold tracking-wider mb-1">Total Spent</div>
                                <div className="text-2xl font-bold text-white font-mono group-hover:text-blue-400 transition-colors">₹{(viewingSquad.players.reduce((sum, p) => sum + p.soldPrice, 0) / 10000000).toFixed(2)} Cr</div>
                            </div>
                            <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400">
                                <Trophy className="w-6 h-6" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};
