
import React, { useState } from 'react';
import { Player, Team, SoldPlayer } from '../types';
import { Button } from './Button';
import { RESERVE_PLAYER_COST } from '../constants';
import { Check, ChevronRight } from 'lucide-react';

interface ReserveSelectionProps {
  teams: Team[];
  players: Player[];
  onComplete: (teams: Team[], remainingPlayers: Player[]) => void;
}

export const ReserveSelection: React.FC<ReserveSelectionProps> = ({ teams, players, onComplete }) => {
  const [currentTeamIndex, setCurrentTeamIndex] = useState(0);
  const [updatedTeams, setUpdatedTeams] = useState<Team[]>(teams);
  const [availablePlayers, setAvailablePlayers] = useState<Player[]>(players);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

  const currentTeam = updatedTeams[currentTeamIndex];

  const handleSelect = (player: Player) => {
    setSelectedPlayer(player);
  };

  const confirmSelection = () => {
    if (!selectedPlayer) return;

    // Deduct cost and add player
    const updatedTeam: Team = {
      ...currentTeam,
      purse: currentTeam.purse - RESERVE_PLAYER_COST,
      players: [
        ...currentTeam.players,
        { ...selectedPlayer, soldPrice: RESERVE_PLAYER_COST, soldToTeamId: currentTeam.id, isReserve: true }
      ]
    };

    const newTeams = [...updatedTeams];
    newTeams[currentTeamIndex] = updatedTeam;
    setUpdatedTeams(newTeams);

    // Remove from available
    setAvailablePlayers(prev => prev.filter(p => p.id !== selectedPlayer.id));
    setSelectedPlayer(null);

    // Move to next team or finish
    if (currentTeamIndex < teams.length - 1) {
      setCurrentTeamIndex(prev => prev + 1);
    } else {
      onComplete(newTeams, availablePlayers.filter(p => p.id !== selectedPlayer.id));
    }
  };

  const skipSelection = () => {
     // Team chose not to have a reserve player
     setSelectedPlayer(null);
     if (currentTeamIndex < teams.length - 1) {
       setCurrentTeamIndex(prev => prev + 1);
     } else {
       onComplete(updatedTeams, availablePlayers);
     }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 flex flex-col h-[calc(100vh-100px)]">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">Reserve Player Selection</h2>
        <p className="text-slate-400">
            Current Team: <span className="text-fuchsia-400 font-bold text-xl">{currentTeam.name}</span>
        </p>
        <p className="text-xs text-slate-500 mt-1">Cost: ₹30,00,000 | Current Purse: ₹{(currentTeam.purse / 100000).toFixed(1)}L</p>
      </div>

      <div className="flex-1 bg-slate-800 rounded-xl border border-slate-700 overflow-hidden flex flex-col md:flex-row">
        {/* List */}
        <div className="flex-1 p-4 overflow-y-auto border-r border-slate-700">
            <h3 className="text-lg font-semibold mb-4 text-slate-300 sticky top-0 bg-slate-800 pb-2">Available Players</h3>
            <div className="space-y-2">
                {availablePlayers.map(p => (
                    <div 
                        key={p.id}
                        onClick={() => handleSelect(p)}
                        className={`p-3 rounded-lg cursor-pointer flex justify-between items-center transition-all ${selectedPlayer?.id === p.id ? 'bg-violet-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-slate-600 overflow-hidden flex-shrink-0">
                                {p.photoUrl ? (
                                    <img src={p.photoUrl} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center font-bold text-sm">{p.name[0]}</div>
                                )}
                            </div>
                            <div>
                                <div className="font-medium">{p.name}</div>
                                <div className="text-xs opacity-70">{p.role}</div>
                            </div>
                        </div>
                        {selectedPlayer?.id === p.id && <Check className="w-5 h-5" />}
                    </div>
                ))}
            </div>
        </div>

        {/* Action Panel */}
        <div className="w-full md:w-80 bg-slate-900 p-6 flex flex-col justify-center items-center gap-6">
            {selectedPlayer ? (
                <div className="text-center animate-fade-in w-full">
                    <div className="w-32 h-32 bg-slate-700 rounded-full mx-auto mb-4 flex items-center justify-center text-4xl font-bold overflow-hidden border-4 border-slate-600">
                        {selectedPlayer.photoUrl ? (
                             <img src={selectedPlayer.photoUrl} className="w-full h-full object-cover" />
                        ) : (
                             selectedPlayer.name.charAt(0)
                        )}
                    </div>
                    <h3 className="text-xl font-bold text-white mb-1">{selectedPlayer.name}</h3>
                    <p className="text-violet-400 text-sm mb-6">{selectedPlayer.role}</p>
                    
                    <Button onClick={confirmSelection} className="w-full bg-green-600 hover:bg-green-700">
                        Confirm for ₹30L
                    </Button>
                </div>
            ) : (
                <p className="text-slate-500 text-center">Select a player from the list to assign as a Reserve.</p>
            )}

            <div className="w-full border-t border-slate-800 pt-6">
                <Button variant="secondary" onClick={skipSelection} className="w-full">
                    Skip Reserve Selection
                </Button>
            </div>
            
            <div className="text-xs text-slate-600 text-center">
                Step {currentTeamIndex + 1} of {teams.length}
            </div>
        </div>
      </div>
    </div>
  );
};
