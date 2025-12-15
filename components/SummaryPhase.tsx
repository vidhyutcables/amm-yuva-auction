
import React from 'react';
import { Team, SoldPlayer, PlayerRole } from '../types';
import { INITIAL_PURSE } from '../constants';
import { Trophy, TrendingUp, Wallet, Users, BarChart, FileDown, Crown } from 'lucide-react';

interface SummaryPhaseProps {
  teams: Team[];
  soldPlayers: SoldPlayer[];
}

export const SummaryPhase: React.FC<SummaryPhaseProps> = ({ teams }) => {
  
  // Robustness Fix: Derive the full list of sold players directly from the teams state.
  // This ensures that even if the chronological soldPlayers array wasn't synced perfectly from the AuctionPhase,
  // the data shown here is strictly accurate to what the teams actually own.
  const allSoldPlayers = teams.flatMap(t => t.players);

  const sortedByPrice = [...allSoldPlayers].sort((a, b) => b.soldPrice - a.soldPrice);
  const topBuys = sortedByPrice.slice(0, 5);

  const teamStats = teams.map(team => {
      const spent = INITIAL_PURSE - team.purse;
      const utilization = (spent / INITIAL_PURSE) * 100;
      return { ...team, spent, utilization };
  }).sort((a, b) => b.spent - a.spent); 

  const downloadTeamData = (team: Team) => {
    const data = team.players.map(p => ({
        "Player Name": p.name,
        "Role": p.role,
        "Sold Price": p.soldPrice,
        "Type": p.isReserve ? "Reserve" : "Auction"
    }));
    const totalSpent = team.players.reduce((sum, p) => sum + p.soldPrice, 0);
    const playerCount = team.players.length;
    data.push({
        "Player Name": "TOTAL",
        "Role": "",
        "Sold Price": totalSpent,
        "Type": `${playerCount} Players`
    });
    const filename = `${team.name.replace(/\s+/g, '_')}_Squad`;
    if ((window as any).XLSX) {
        const wb = (window as any).XLSX.utils.book_new();
        const ws = (window as any).XLSX.utils.json_to_sheet(data);
        ws['!cols'] = [{wch: 25}, {wch: 15}, {wch: 15}, {wch: 10}];
        (window as any).XLSX.utils.book_append_sheet(wb, ws, "Squad");
        (window as any).XLSX.writeFile(wb, `${filename}.xlsx`);
    } else {
        const headers = ["Player Name,Role,Sold Price,Type"];
        const rows = data.map(row => `${row["Player Name"]},${row["Role"]},${row["Sold Price"]},${row["Type"]}`);
        const csvContent = "data:text/csv;charset=utf-8," + headers.concat(rows).join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `${filename}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
  };

  const totalSpent = allSoldPlayers.reduce((acc, p) => acc + p.soldPrice, 0);
  const avgPrice = allSoldPlayers.length > 0 ? totalSpent / allSoldPlayers.length : 0;

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-20 animate-fade-in pt-8">
        <div className="text-center space-y-3 relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-yellow-500/20 rounded-full blur-3xl -z-10"></div>
            <h1 className="text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-yellow-400 to-yellow-600 flex items-center justify-center gap-4">
                <Crown className="w-12 h-12 text-yellow-400" /> Auction Summary
            </h1>
            <p className="text-slate-400 text-lg">Comprehensive event analysis and financial report</p>
        </div>

        {/* Top Buys Section */}
        <div className="glass-panel rounded-3xl p-8 border border-white/10 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5"><Trophy className="w-64 h-64 text-white" /></div>
            <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-2 relative z-10">
                <TrendingUp className="text-green-400" /> Most Expensive Signings
            </h2>
            {topBuys.length === 0 ? (
                <div className="text-center text-slate-500 py-10 relative z-10">No players have been sold yet.</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 relative z-10">
                    {topBuys.map((player, idx) => {
                        const team = teams.find(t => t.id === player.soldToTeamId);
                        return (
                            <div key={player.id} className="group relative bg-slate-900/60 rounded-xl overflow-hidden border border-slate-700/50 hover:border-yellow-500/50 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-yellow-500/10">
                                <div className="absolute top-2 left-2 z-20 bg-black/60 backdrop-blur text-yellow-400 text-xs font-bold px-2 py-1 rounded border border-yellow-500/30">
                                    RANK #{idx + 1}
                                </div>
                                
                                <div className="h-40 bg-gradient-to-b from-slate-800 to-slate-900 relative">
                                    {player.photoUrl ? (
                                        <img src={player.photoUrl} alt={player.name} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-slate-700">{player.name[0]}</div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent"></div>
                                </div>

                                <div className="p-4 relative -mt-6">
                                    <div className="font-bold text-white text-lg truncate mb-1">{player.name}</div>
                                    <div className="text-green-400 font-mono text-xl font-bold mb-3">₹{(player.soldPrice/100000).toFixed(1)}L</div>
                                    
                                    <div className="flex items-center gap-3 bg-white/5 p-2 rounded-lg border border-white/5">
                                        <img src={team?.logoUrl} className="w-6 h-6 rounded-full" />
                                        <span className="text-xs text-slate-300 truncate font-medium">{team?.name}</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>

        {/* Team Financials Table */}
        <div className="glass-panel rounded-3xl overflow-hidden border border-white/10">
            <div className="p-6 border-b border-white/10 bg-white/5">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Wallet className="text-blue-400" /> Team Performance & Budget Analysis
                </h2>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-black/20 text-slate-400 text-xs uppercase tracking-wider">
                            <th className="p-4 font-semibold">Team Details</th>
                            <th className="p-4 font-semibold text-right">Total Spent</th>
                            <th className="p-4 font-semibold text-right">Remaining Purse</th>
                            <th className="p-4 font-semibold text-center w-48">Utilization</th>
                            <th className="p-4 font-semibold text-center">Squad</th>
                            <th className="p-4 font-semibold text-center">Report</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {teamStats.map(team => (
                            <tr key={team.id} className="hover:bg-white/5 transition-colors group">
                                <td className="p-4">
                                    <div className="flex items-center gap-4">
                                        <img src={team.logoUrl} className="w-10 h-10 rounded-xl object-cover border border-slate-600" />
                                        <span className="font-bold text-white text-sm group-hover:text-blue-400 transition-colors">{team.name}</span>
                                    </div>
                                </td>
                                <td className="p-4 text-right font-mono text-red-300 font-medium">₹{(team.spent/100000).toFixed(1)}L</td>
                                <td className="p-4 text-right font-mono text-green-300 font-medium">₹{(team.purse/100000).toFixed(1)}L</td>
                                <td className="p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="flex-1 bg-slate-700 h-1.5 rounded-full overflow-hidden">
                                            <div className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full" style={{ width: `${team.utilization}%` }}></div>
                                        </div>
                                        <span className="text-xs text-slate-400 w-8">{team.utilization.toFixed(0)}%</span>
                                    </div>
                                </td>
                                <td className="p-4 text-center">
                                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-800 border border-slate-700 font-bold text-white text-xs">
                                        {team.players.length}
                                    </span>
                                </td>
                                <td className="p-4 text-center">
                                    <button 
                                        onClick={() => downloadTeamData(team)}
                                        className="text-slate-400 hover:text-green-400 transition-colors p-2 rounded-lg hover:bg-green-500/10"
                                        title="Download Excel"
                                    >
                                        <FileDown className="w-5 h-5" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

        {/* Bottom Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div className="glass-panel p-6 rounded-3xl border border-white/10">
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                    <Users className="text-purple-400" /> Squad Composition
                </h2>
                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {teams.map(team => {
                        const bats = team.players.filter(p => p.role === PlayerRole.BATSMAN).length;
                        const bowl = team.players.filter(p => p.role === PlayerRole.BOWLER).length;
                        const ar = team.players.filter(p => p.role === PlayerRole.ALL_ROUNDER).length;
                        const wk = team.players.filter(p => p.role === PlayerRole.WICKET_KEEPER).length;
                        
                        return (
                             <div key={team.id} className="flex items-center gap-4 text-sm p-3 bg-slate-800/40 rounded-xl border border-white/5">
                                <div className="w-32 truncate text-slate-300 font-medium">{team.name}</div>
                                <div className="flex-1 flex gap-1 h-2 rounded-full overflow-hidden bg-slate-900">
                                    <div style={{ flex: bats }} className="bg-blue-500" title={`Batsmen: ${bats}`}></div>
                                    <div style={{ flex: bowl }} className="bg-red-500" title={`Bowlers: ${bowl}`}></div>
                                    <div style={{ flex: ar }} className="bg-yellow-500" title={`All-Rounders: ${ar}`}></div>
                                    <div style={{ flex: wk }} className="bg-purple-500" title={`WK: ${wk}`}></div>
                                </div>
                             </div>
                        );
                    })}
                    <div className="flex justify-center gap-6 text-xs text-slate-400 mt-4 pt-4 border-t border-white/5">
                        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-500"></span> Batsman</span>
                        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-500"></span> Bowler</span>
                        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-yellow-500"></span> All-Rounder</span>
                        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-purple-500"></span> Wicket Keeper</span>
                    </div>
                </div>
            </div>

            <div className="glass-panel p-8 rounded-3xl border border-white/10 flex flex-col justify-center items-center text-center relative overflow-hidden">
                 <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-purple-900/20"></div>
                 <BarChart className="w-16 h-16 text-slate-500 mb-6 relative z-10" />
                 <h2 className="text-3xl font-bold text-white relative z-10">Event Overview</h2>
                 <p className="text-slate-400 mb-8 relative z-10">Total <span className="text-white font-bold">{allSoldPlayers.length}</span> players sold across <span className="text-white font-bold">{teams.length}</span> teams.</p>
                 
                 <div className="grid grid-cols-2 gap-8 w-full max-w-sm relative z-10">
                    <div className="bg-black/30 p-4 rounded-2xl border border-white/5">
                        <div className="text-3xl font-bold text-green-400">₹{(totalSpent / 10000000).toFixed(2)}Cr</div>
                        <div className="text-[10px] uppercase text-slate-500 font-bold tracking-widest mt-1">Total Spend</div>
                    </div>
                    <div className="bg-black/30 p-4 rounded-2xl border border-white/5">
                         <div className="text-3xl font-bold text-blue-400">₹{(avgPrice / 100000).toFixed(1)}L</div>
                        <div className="text-[10px] uppercase text-slate-500 font-bold tracking-widest mt-1">Avg Price</div>
                    </div>
                 </div>
            </div>
        </div>

    </div>
  );
};
