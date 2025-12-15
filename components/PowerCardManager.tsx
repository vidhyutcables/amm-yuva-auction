
import React, { useState } from 'react';
import { Team, Player, SoldPlayer } from '../types';
import { Button } from './Button';
import { X, Zap, ArrowRightLeft, Hand, History, RefreshCcw, Coins, Layers } from 'lucide-react';
import { BUDGET_BOOST_SMALL, BUDGET_BOOST_LARGE, FLOOR_CARD_LIMIT, SWAP_MIN_PRICE, SWAP_MAX_PRICE } from '../constants';

interface PowerCardManagerProps {
  teams: Team[];
  setTeams: React.Dispatch<React.SetStateAction<Team[]>>;
  availablePlayers: Player[];
  setAvailablePlayers: React.Dispatch<React.SetStateAction<Player[]>>;
  soldPlayers: SoldPlayer[];
  setSoldPlayers: React.Dispatch<React.SetStateAction<SoldPlayer[]>>;
  onClose: () => void;
  onForceSelectPlayer: (player: Player) => void;
  onSnatchSuccess?: (player: SoldPlayer, teamName: string) => void;
  onSwapSuccess?: (team1: string, player1: string, team2: string, player2: string) => void;
  onFloorSuccess?: (player: Player, teamName: string) => void;
}

type CardType = 'budget500k' | 'budget1m' | 'swap' | 'floor' | 'snatch' | 'auctionControl' | 'groupSwipe';

export const PowerCardManager: React.FC<PowerCardManagerProps> = ({
  teams, setTeams, availablePlayers, setAvailablePlayers, soldPlayers, setSoldPlayers, onClose, onForceSelectPlayer, onSnatchSuccess, onSwapSuccess, onFloorSuccess
}) => {
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [activeCard, setActiveCard] = useState<CardType | null>(null);
  
  // Interaction States
  const [swapTargetTeamId, setSwapTargetTeamId] = useState<string>("");
  const [swapMyPlayerId, setSwapMyPlayerId] = useState<string>("");
  const [swapTargetPlayerId, setSwapTargetPlayerId] = useState<string>("");
  const [floorPlayerId, setFloorPlayerId] = useState<string>("");

  const selectedTeam = teams.find(t => t.id === selectedTeamId);

  const handleUseCard = (type: CardType) => {
    setActiveCard(type);
    setSwapTargetTeamId("");
    setSwapMyPlayerId("");
    setSwapTargetPlayerId("");
    setFloorPlayerId("");
  };

  const decrementCard = (teamId: string, card: CardType) => {
    setTeams(prev => prev.map(t => {
      if (t.id === teamId) {
        return {
          ...t,
          powerCards: {
            ...t.powerCards,
            [card]: Math.max(0, t.powerCards[card] - 1)
          }
        };
      }
      return t;
    }));
  };

  // --- ACTIONS ---

  const activateBudgetBoost = (amount: number, type: CardType) => {
    if (!selectedTeam) return;
    setTeams(prev => prev.map(t => 
        t.id === selectedTeam.id ? { ...t, purse: t.purse + amount } : t
    ));
    decrementCard(selectedTeam.id, type);
    setActiveCard(null);
    alert(`Added ₹${(amount/100000).toFixed(1)}L to ${selectedTeam.name}`);
  };

  const executeSwap = () => {
    if (!selectedTeam || !swapTargetTeamId || !swapMyPlayerId || !swapTargetPlayerId) return;
    
    const targetTeam = teams.find(t => t.id === swapTargetTeamId);
    if(!targetTeam) return;

    const myPlayerIndex = selectedTeam.players.findIndex(p => p.id === swapMyPlayerId);
    const targetPlayerIndex = targetTeam.players.findIndex(p => p.id === swapTargetPlayerId);

    if (myPlayerIndex === -1 || targetPlayerIndex === -1) return;

    const myPlayer = selectedTeam.players[myPlayerIndex];
    const targetPlayer = targetTeam.players[targetPlayerIndex];

    // Double check reserve status (UI hides them, but safety first)
    if (myPlayer.isReserve || targetPlayer.isReserve) {
        alert("Reserve players cannot be swapped.");
        return;
    }

    const newMyPlayers = [...selectedTeam.players];
    const newTargetPlayers = [...targetTeam.players];

    newMyPlayers.splice(myPlayerIndex, 1);
    newTargetPlayers.splice(targetPlayerIndex, 1);

    const updatedMyPlayer = { ...myPlayer, soldToTeamId: targetTeam.id };
    const updatedTargetPlayer = { ...targetPlayer, soldToTeamId: selectedTeam.id };

    newMyPlayers.push(updatedTargetPlayer);
    newTargetPlayers.push(updatedMyPlayer);

    setTeams(prev => prev.map(t => {
        if (t.id === selectedTeam.id) return { ...t, players: newMyPlayers };
        if (t.id === targetTeam.id) return { ...t, players: newTargetPlayers };
        return t;
    }));

    setSoldPlayers(prev => prev.map(p => {
        if (p.id === myPlayer.id) return updatedMyPlayer;
        if (p.id === targetPlayer.id) return updatedTargetPlayer;
        return p;
    }));

    decrementCard(selectedTeam.id, 'swap');
    setActiveCard(null);
    
    if (onSwapSuccess) {
        onSwapSuccess(selectedTeam.name, myPlayer.name, targetTeam.name, targetPlayer.name);
    } else {
        alert("Player Swap Successful!");
    }
  };

  const executeFloor = () => {
    if (!selectedTeam || !floorPlayerId) return;
    
    if (soldPlayers.length >= FLOOR_CARD_LIMIT) {
        alert(`Floor Card Expired! Cannot use after ${FLOOR_CARD_LIMIT} players sold.`);
        return;
    }

    const playerIndex = selectedTeam.players.findIndex(p => p.id === floorPlayerId);
    if (playerIndex === -1) return;
    
    const playerToRemove = selectedTeam.players[playerIndex];

    if (playerToRemove.isReserve) {
        alert("Reserve players cannot be returned to the floor.");
        return;
    }

    setTeams(prev => prev.map(t => {
        if (t.id === selectedTeam.id) {
            return {
                ...t,
                purse: t.purse + playerToRemove.soldPrice,
                players: t.players.filter(p => p.id !== floorPlayerId)
            };
        }
        return t;
    }));

    setSoldPlayers(prev => prev.filter(p => p.id !== floorPlayerId));
    
    const playerReset: Player = {
        id: playerToRemove.id,
        name: playerToRemove.name,
        role: playerToRemove.role,
        country: playerToRemove.country,
        basePrice: playerToRemove.basePrice,
        photoUrl: playerToRemove.photoUrl
    };
    setAvailablePlayers(prev => [playerReset, ...prev]);

    decrementCard(selectedTeam.id, 'floor');
    setActiveCard(null);
    
    if (onFloorSuccess) {
        onFloorSuccess(playerToRemove, selectedTeam.name);
    } else {
        alert(`${playerToRemove.name} returned to Auction Pool. Funds Refunded.`);
    }
  };

  const executeSnatch = () => {
      if (!selectedTeam) return;
      if (soldPlayers.length === 0) {
          alert("No players sold yet to snatch.");
          return;
      }
      const lastSoldPlayer = soldPlayers[soldPlayers.length - 1];

      // RESTRICTION: Cannot snatch Reserve Players
      if (lastSoldPlayer.isReserve) {
          alert("Reserve players cannot be snatched!");
          return;
      }

      if (lastSoldPlayer.soldToTeamId === selectedTeam.id) {
          alert("You already own the last sold player!");
          return;
      }
      if (selectedTeam.purse < lastSoldPlayer.soldPrice) {
          alert("Insufficient funds to snatch!");
          return;
      }

      const originalTeamId = lastSoldPlayer.soldToTeamId;

      setTeams(prev => prev.map(t => {
          if (t.id === originalTeamId) {
              return { ...t, purse: t.purse + lastSoldPlayer.soldPrice, players: t.players.filter(p => p.id !== lastSoldPlayer.id) };
          }
          if (t.id === selectedTeam.id) {
              return { ...t, purse: t.purse - lastSoldPlayer.soldPrice, players: [...t.players, { ...lastSoldPlayer, soldToTeamId: selectedTeam.id }] };
          }
          return t;
      }));

      setSoldPlayers(prev => {
          const newHistory = [...prev];
          newHistory[newHistory.length - 1] = { ...lastSoldPlayer, soldToTeamId: selectedTeam.id };
          return newHistory;
      });

      decrementCard(selectedTeam.id, 'snatch');
      setActiveCard(null);
      
      // Notify parent to close window/update UI
      if (onSnatchSuccess) {
          onSnatchSuccess(lastSoldPlayer, selectedTeam.name);
      } else {
          alert(`SNATCHED! ${lastSoldPlayer.name} is now owned by ${selectedTeam.name}`);
      }
  };

  const executeManualAuctionControl = () => {
      if (!selectedTeam) return;
      decrementCard(selectedTeam.id, 'auctionControl');
      setActiveCard(null);
  };

  // TEAM SELECTION VIEW
  if (!selectedTeamId) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-6 animate-fade-in">
        <div className="bg-slate-900 w-full max-w-5xl rounded-3xl p-8 relative overflow-hidden border border-white/10 shadow-2xl flex flex-col max-h-[90vh]">
          <button onClick={onClose} className="absolute top-6 right-6 text-slate-400 hover:text-white bg-white/5 p-2 rounded-full hover:bg-white/10 transition-colors z-10"><X /></button>
          
          <div className="text-center mb-8 shrink-0">
            <h2 className="text-3xl font-bold text-white flex items-center justify-center gap-3">
                <div className="p-2 bg-yellow-500/20 rounded-xl"><Zap className="text-yellow-400 w-8 h-8" /></div>
                Power Card Manager
            </h2>
            <p className="text-slate-400 mt-2">Select a team to activate their strategic advantages</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto pr-2 custom-scrollbar">
            {teams.length === 0 ? (
                <div className="col-span-full text-center text-slate-500 py-10">No teams available.</div>
            ) : (
                teams.map(team => {
                const totalCards = (Object.values(team.powerCards) as number[]).reduce((a, b) => a + b, 0);
                return (
                    <button 
                        key={team.id}
                        onClick={() => setSelectedTeamId(team.id)}
                        className="group relative flex items-center gap-4 bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50 hover:border-violet-500/50 hover:bg-slate-800 transition-all hover:scale-[1.02] text-left"
                    >
                        <img src={team.logoUrl} className="w-14 h-14 rounded-full bg-slate-900 object-cover border-2 border-slate-600 group-hover:border-violet-500 transition-colors" />
                        <div className="text-left flex-1 min-w-0">
                            <div className="font-bold text-white text-lg truncate">{team.name}</div>
                            <div className="text-xs text-slate-400 flex items-center gap-2 mt-1">
                                <Zap className="w-3 h-3 text-yellow-500" /> {totalCards} Cards Available
                            </div>
                        </div>
                    </button>
                )})
            )}
          </div>
        </div>
      </div>
    );
  }

  // CARD ACTION VIEW
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-6 animate-scale-in">
      <div className="bg-slate-900 w-full max-w-4xl rounded-3xl p-8 relative max-h-[90vh] overflow-y-auto border border-white/10 shadow-2xl">
        <button onClick={() => { setSelectedTeamId(null); setActiveCard(null); }} className="absolute top-6 right-6 text-slate-400 hover:text-white bg-white/5 px-4 py-2 rounded-full hover:bg-white/10 transition-colors text-sm font-medium z-10">Back to Teams</button>
        
        <div className="flex items-center gap-6 mb-10 pb-6 border-b border-white/10">
            <img src={selectedTeam?.logoUrl} className="w-20 h-20 rounded-2xl border-4 border-slate-700 bg-slate-900 shadow-xl object-cover" />
            <div>
                <h2 className="text-3xl font-extrabold text-white">{selectedTeam?.name}</h2>
                <div className="flex gap-4 text-sm mt-2">
                    <span className="bg-green-500/10 text-green-400 px-3 py-1 rounded-full font-mono font-bold border border-green-500/20">₹{(selectedTeam!.purse/100000).toFixed(1)}L Purse</span>
                </div>
            </div>
        </div>

        {!activeCard ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <CardButton 
                    title="Budget 500k" 
                    count={selectedTeam!.powerCards.budget500k} 
                    icon={<Coins className="text-yellow-400" />}
                    onClick={() => handleUseCard('budget500k')}
                    desc="+5L Purse"
                    color="border-yellow-500/30 bg-yellow-500/5 hover:bg-yellow-500/10"
                />
                <CardButton 
                    title="Budget 1M" 
                    count={selectedTeam!.powerCards.budget1m} 
                    icon={<Coins className="text-yellow-300" />}
                    onClick={() => handleUseCard('budget1m')}
                    desc="+10L Purse"
                    color="border-yellow-400/30 bg-yellow-400/5 hover:bg-yellow-400/10"
                />
                <CardButton 
                    title="Player Swap" 
                    count={selectedTeam!.powerCards.swap} 
                    icon={<ArrowRightLeft className="text-violet-400" />}
                    onClick={() => handleUseCard('swap')}
                    desc="Exchange Player"
                    color="border-violet-500/30 bg-violet-500/5 hover:bg-violet-500/10"
                />
                <CardButton 
                    title="Floor Card" 
                    count={selectedTeam!.powerCards.floor} 
                    icon={<RefreshCcw className="text-purple-400" />}
                    onClick={() => handleUseCard('floor')}
                    desc="Return & Refund"
                    color="border-purple-500/30 bg-purple-500/5 hover:bg-purple-500/10"
                />
                <CardButton 
                    title="Snatch" 
                    count={selectedTeam!.powerCards.snatch} 
                    icon={<Hand className="text-red-400" />}
                    onClick={() => handleUseCard('snatch')}
                    desc="Steal Last Buy"
                    color="border-red-500/30 bg-red-500/5 hover:bg-red-500/10"
                />
                <CardButton 
                    title="Auction Ctrl" 
                    count={selectedTeam!.powerCards.auctionControl} 
                    icon={<History className="text-cyan-400" />}
                    onClick={() => handleUseCard('auctionControl')}
                    desc="Pick Next Player"
                    color="border-cyan-500/30 bg-cyan-500/5 hover:bg-cyan-500/10"
                />
                <CardButton 
                    title="Group Swipe" 
                    count={selectedTeam!.powerCards.groupSwipe} 
                    icon={<Layers className="text-orange-400" />}
                    onClick={() => handleUseCard('groupSwipe')}
                    desc="Post-Auction Only"
                    color="border-orange-500/30 bg-orange-500/5 hover:bg-orange-500/10"
                />
            </div>
        ) : (
            <div className="bg-slate-800/50 p-8 rounded-2xl border border-white/10 animate-fade-in relative">
                <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                    <h3 className="text-2xl font-bold text-white capitalize flex items-center gap-3">
                        {activeCard.replace(/([A-Z])/g, ' $1')}
                    </h3>
                    <button onClick={() => setActiveCard(null)} className="text-sm text-slate-400 hover:text-white underline">Cancel Action</button>
                </div>

                <div className="min-h-[200px] flex flex-col justify-center">
                    {(activeCard === 'budget500k' || activeCard === 'budget1m') && (
                        <div className="text-center">
                            <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Coins className="w-10 h-10 text-yellow-400" />
                            </div>
                            <p className="mb-8 text-slate-300 text-lg">Are you sure you want to add funds to your purse?</p>
                            <Button variant="success" size="lg" onClick={() => activateBudgetBoost(activeCard === 'budget500k' ? BUDGET_BOOST_SMALL : BUDGET_BOOST_LARGE, activeCard)}>
                                Confirm Boost
                            </Button>
                        </div>
                    )}

                    {activeCard === 'snatch' && (
                        <div className="text-center">
                            <p className="mb-6 text-slate-300">Attempt to snatch the last sold player.</p>
                            {soldPlayers.length > 0 ? (
                                <div className="bg-slate-900 p-6 rounded-xl border border-slate-700 mb-8 inline-block min-w-[300px]">
                                    <div className="text-xs text-slate-500 uppercase tracking-widest mb-2">Last Sold</div>
                                    <div className="font-bold text-white text-2xl mb-1">{soldPlayers[soldPlayers.length-1].name}</div>
                                    <div className="text-green-400 font-mono text-xl mb-2">₹{(soldPlayers[soldPlayers.length-1].soldPrice/100000).toFixed(1)}L</div>
                                    <div className="text-xs text-slate-400 bg-white/5 py-1 px-3 rounded-full inline-block">Sold To: {teams.find(t=>t.id === soldPlayers[soldPlayers.length-1].soldToTeamId)?.name}</div>
                                    {soldPlayers[soldPlayers.length-1].isReserve && (
                                        <div className="mt-2 text-red-400 font-bold text-xs uppercase border border-red-500/30 bg-red-500/10 px-2 py-1 rounded">Reserve Player (Protected)</div>
                                    )}
                                </div>
                            ) : (
                                <p className="text-red-400 mb-4 bg-red-900/20 p-3 rounded">No players sold yet.</p>
                            )}
                            <div>
                                <Button 
                                    variant="danger" 
                                    onClick={executeSnatch} 
                                    disabled={soldPlayers.length === 0 || soldPlayers[soldPlayers.length-1]?.isReserve} 
                                    size="lg"
                                >
                                    Confirm Snatch
                                </Button>
                            </div>
                        </div>
                    )}

                    {activeCard === 'floor' && (
                         <div className="space-y-4 max-w-lg mx-auto w-full">
                            <p className="text-sm text-slate-400 text-center">Select a player to return to the pool (Refunded). Limit: {soldPlayers.length}/{FLOOR_CARD_LIMIT} players sold.</p>
                            {soldPlayers.length >= FLOOR_CARD_LIMIT && <p className="text-red-500 font-bold text-center">Card Expired (Limits Reached)</p>}
                            
                            <div className="max-h-60 overflow-y-auto space-y-2 pr-2 bg-slate-900/50 p-2 rounded-xl border border-white/5 custom-scrollbar">
                                {selectedTeam!.players.filter(p => !p.isReserve).length === 0 && (
                                    <p className="text-center text-slate-500 py-4">No auction players available to return.</p>
                                )}
                                {selectedTeam!.players.filter(p => !p.isReserve).map(p => (
                                    <div 
                                        key={p.id}
                                        onClick={() => soldPlayers.length < FLOOR_CARD_LIMIT && setFloorPlayerId(p.id)}
                                        className={`p-3 rounded-lg cursor-pointer flex justify-between items-center transition-all ${floorPlayerId === p.id ? 'bg-purple-600 text-white shadow-lg' : 'hover:bg-white/5 text-slate-300'}`}
                                    >
                                        <span className="font-medium">{p.name}</span>
                                        <span className="font-mono opacity-80">₹{(p.soldPrice/100000).toFixed(1)}L</span>
                                    </div>
                                ))}
                            </div>
                            <Button onClick={executeFloor} disabled={!floorPlayerId} fullWidth variant="primary">Execute Floor Card</Button>
                         </div>
                    )}

                    {activeCard === 'swap' && (
                        <div className="space-y-6 max-w-lg mx-auto w-full">
                            <div className="bg-slate-900/50 p-4 rounded-xl space-y-4 border border-white/5">
                                <div>
                                    <label className="block text-slate-400 text-xs uppercase font-bold mb-2">1. Select Your Player</label>
                                    <select className="w-full bg-slate-800 border border-slate-600 rounded-lg p-3 text-white outline-none focus:border-violet-500" onChange={(e) => setSwapMyPlayerId(e.target.value)} value={swapMyPlayerId}>
                                        <option value="">-- Select Player --</option>
                                        {selectedTeam!.players.filter(p => !p.isReserve).map(p => (
                                            <option key={p.id} value={p.id}>{p.name} ({p.soldPrice/100000}L)</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-slate-400 text-xs uppercase font-bold mb-2">2. Select Target Team</label>
                                    <select className="w-full bg-slate-800 border border-slate-600 rounded-lg p-3 text-white outline-none focus:border-violet-500" onChange={(e) => setSwapTargetTeamId(e.target.value)} value={swapTargetTeamId}>
                                        <option value="">-- Select Team --</option>
                                        {teams.filter(t => t.id !== selectedTeam!.id).map(t => (
                                            <option key={t.id} value={t.id}>{t.name}</option>
                                        ))}
                                    </select>
                                </div>
                                {swapTargetTeamId && (
                                    <div className="animate-fade-in">
                                        <label className="block text-slate-400 text-xs uppercase font-bold mb-2">3. Select Target Player ({'<'}700k)</label>
                                        <select className="w-full bg-slate-800 border border-slate-600 rounded-lg p-3 text-white outline-none focus:border-violet-500" onChange={(e) => setSwapTargetPlayerId(e.target.value)} value={swapTargetPlayerId}>
                                            <option value="">-- Select Player --</option>
                                            {teams.find(t => t.id === swapTargetTeamId)?.players.filter(p => !p.isReserve && p.soldPrice <= SWAP_MAX_PRICE).map(p => (
                                                 <option key={p.id} value={p.id}>{p.name} ({p.soldPrice/100000}L)</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>
                            <Button onClick={executeSwap} disabled={!swapMyPlayerId || !swapTargetTeamId || !swapTargetPlayerId} fullWidth>
                                Swap Players
                            </Button>
                        </div>
                    )}

                    {activeCard === 'auctionControl' && (
                        <div className="text-center py-6">
                            <div className="w-20 h-20 bg-cyan-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                                <History className="w-10 h-10 text-cyan-400" />
                            </div>
                            <h4 className="text-2xl font-bold text-white mb-4">Auction Control Card</h4>
                            <p className="text-slate-300 mb-8 max-w-md mx-auto">
                                This card allows you to decide the next player to be auctioned. 
                                <br/><br/>
                                <strong>Usage:</strong> Announce the player name to the auctioneer. Then click confirm below to deduct the card.
                            </p>
                            <Button onClick={executeManualAuctionControl} size="lg" variant="primary">
                                Mark as Used
                            </Button>
                        </div>
                    )}

                    {activeCard === 'groupSwipe' && (
                         <div className="text-center py-6">
                            <div className="w-20 h-20 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Layers className="w-10 h-10 text-orange-400" />
                            </div>
                            <h4 className="text-2xl font-bold text-white mb-4">Group Swipe Card</h4>
                            <p className="text-slate-300 mb-8 max-w-md mx-auto">
                                This card allows a team to swap an entire group of players or perform a specific bulk action as defined by the league rules.
                            </p>
                            <div className="bg-yellow-900/30 border border-yellow-700/50 p-4 rounded-xl text-yellow-200 inline-block">
                                <strong>Note:</strong> This card is only active <u>after the auction phase</u> is complete.
                            </div>
                         </div>
                    )}
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

const CardButton = ({ title, count, icon, onClick, desc, color }: any) => (
    <button 
        onClick={onClick}
        disabled={count === 0}
        className={`group relative p-6 rounded-2xl border flex flex-col items-start gap-4 transition-all duration-300 
            ${count > 0 
                ? `${color} hover:scale-[1.02] hover:shadow-xl` 
                : 'bg-slate-900/50 border-slate-800 opacity-40 cursor-not-allowed'
            }
        `}
    >
        <div className="flex justify-between items-start w-full">
            <div className={`p-3 rounded-xl bg-black/20 backdrop-blur-sm`}>{icon}</div>
            <span className={`text-xs font-bold px-3 py-1 rounded-full ${count > 0 ? 'bg-white/10 text-white' : 'bg-slate-800 text-slate-500'}`}>x{count}</span>
        </div>
        <div>
            <div className="font-bold text-white text-lg group-hover:text-blue-200 transition-colors">{title}</div>
            <div className="text-xs text-slate-400 mt-1">{desc}</div>
        </div>
    </button>
);
