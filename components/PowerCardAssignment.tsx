
import React, { useState } from 'react';
import { Team, PowerCards } from '../types';
import { Button } from './Button';
import { INITIAL_POWER_CARDS, POWER_CARD_POOL } from '../constants';
import { Shuffle, Zap, ArrowRight, CheckCircle2 } from 'lucide-react';

interface PowerCardAssignmentProps {
    teams: Team[];
    onComplete: (teams: Team[]) => void;
}

export const PowerCardAssignment: React.FC<PowerCardAssignmentProps> = ({ teams: initialTeams, onComplete }) => {
    const [teams, setTeams] = useState<Team[]>(initialTeams);

    const distributePowerCards = () => {
        let cardDeck: string[] = [];
        POWER_CARD_POOL.forEach(card => {
            for (let i = 0; i < card.total; i++) {
                cardDeck.push(card.type);
            }
        });
        cardDeck = cardDeck.sort(() => Math.random() - 0.5);
        setTeams(prev => prev.map((t, index) => {
            const cardType = cardDeck[index];
            const newCards = { ...INITIAL_POWER_CARDS };
            if (cardType) {
                newCards[cardType as keyof PowerCards] = 1;
            }
            return { ...t, powerCards: newCards };
        }));
    };

    const handleManualCardAssign = (teamId: string, cardType: string) => {
        setTeams(prev => prev.map(t => {
            if (t.id === teamId) {
                const newCards = { ...INITIAL_POWER_CARDS };
                if (cardType) {
                    newCards[cardType as keyof PowerCards] = 1;
                }
                return { ...t, powerCards: newCards };
            }
            return t;
        }));
    };

    const getAssignedCardType = (team: Team): string => {
        for (const [key, value] of Object.entries(team.powerCards)) {
            if (value > 0) return key;
        }
        return "";
    };

    const handleFinish = () => {
        const teamsWithoutCards = teams.filter(t => getAssignedCardType(t) === "").length;
        if (teamsWithoutCards > 0) {
            if (!window.confirm(`${teamsWithoutCards} teams do not have a Power Card assigned. Continue anyway?`)) {
                return;
            }
        }
        onComplete(teams);
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-20 animate-fade-in pt-10">
            <div className="text-center space-y-4 mb-10">
                <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-yellow-500/50">
                    <Zap className="w-10 h-10 text-yellow-400" />
                </div>
                <h1 className="text-5xl font-extrabold text-white tracking-tight">Assign Power Cards</h1>
                <p className="text-slate-400 max-w-2xl mx-auto text-lg">
                    Reserve selections are complete. Now, assign a unique strategic advantage to each team before the auction begins.
                </p>
            </div>

            <div className="glass-panel p-6 rounded-2xl">
                <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                    <h2 className="text-xl font-bold flex items-center gap-2 text-white">
                        Power Card Distribution
                    </h2>
                    <Button size="sm" onClick={distributePowerCards} variant="secondary" className="gap-2 border-slate-600 bg-slate-800">
                        <Shuffle className="w-4 h-4" /> Randomly Auto-Assign
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                    {teams.map((team) => {
                        const assignedCard = getAssignedCardType(team);
                        const assignedCardLabel = POWER_CARD_POOL.find(c => c.type === assignedCard)?.label || "None";
                        
                        return (
                            <div key={team.id} className={`group border p-5 rounded-xl transition-all duration-300 ${assignedCard ? 'bg-slate-800/80 border-yellow-500/50' : 'bg-slate-800/40 border-slate-700'}`}>
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="relative w-14 h-14 flex-shrink-0">
                                        <div className="w-14 h-14 rounded-full bg-slate-900 overflow-hidden border-2 border-slate-600 group-hover:border-violet-500 transition-colors shadow-lg">
                                            <img src={team.logoUrl} alt="logo" className="w-full h-full object-cover" />
                                        </div>
                                        {assignedCard && (
                                            <div className="absolute -top-1 -right-1 bg-yellow-500 text-black p-1 rounded-full shadow-lg">
                                                <CheckCircle2 className="w-3 h-3" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-white font-bold text-lg">{team.name}</div>
                                        <div className="text-xs text-slate-400 font-mono">Purse: ₹{(team.purse/100000).toFixed(1)}L</div>
                                    </div>
                                </div>

                                <div className="bg-slate-900/50 rounded-lg p-3 flex items-center gap-3 border border-slate-700/50">
                                    <div className="p-2 bg-yellow-500/10 rounded-md"><Zap className="w-4 h-4 text-yellow-500" /></div>
                                    <select
                                        className="bg-transparent text-sm text-slate-200 w-full outline-none cursor-pointer font-medium"
                                        value={assignedCard}
                                        onChange={(e) => handleManualCardAssign(team.id, e.target.value)}
                                    >
                                        <option value="" className="bg-slate-900 text-slate-500">No Power Card</option>
                                        {POWER_CARD_POOL.map(card => {
                                            const assignedCount = teams.reduce((acc, t) => acc + (t.powerCards[card.type as keyof PowerCards] || 0), 0);
                                            const currentTeamCount = team.powerCards[card.type as keyof PowerCards] || 0;
                                            const remaining = card.total - assignedCount + currentTeamCount;

                                            return (
                                                <option key={card.type} value={card.type} disabled={remaining <= 0} className="bg-slate-900">
                                                    {card.label} ({remaining} left)
                                                </option>
                                            );
                                        })}
                                    </select>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            <div className="flex justify-center pt-8">
                <Button
                    onClick={handleFinish}
                    size="lg"
                    className="group relative overflow-hidden px-12"
                >
                    <span className="relative flex items-center justify-center gap-2 text-lg">
                        Confirm Assignments & Start Auction <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                    </span>
                </Button>
            </div>
        </div>
    );
};
