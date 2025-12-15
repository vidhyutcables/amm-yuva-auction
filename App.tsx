
import React, { useState, useEffect } from 'react';
import { SetupPhase } from './components/SetupPhase';
import { AuctionPhase } from './components/AuctionPhase';
import { ReserveSelection } from './components/ReserveSelection';
import { PowerCardAssignment } from './components/PowerCardAssignment';
import { Dashboard } from './components/Dashboard';
import { SummaryPhase } from './components/SummaryPhase';
import { AppPhase, Team, Player, SoldPlayer, EventDetails } from './types';
import { BarChart3, Power, Save } from 'lucide-react';

const App: React.FC = () => {
  const [phase, setPhase] = useState<AppPhase>(AppPhase.SETUP);
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [soldPlayers, setSoldPlayers] = useState<SoldPlayer[]>([]); 
  const [unsoldPlayers, setUnsoldPlayers] = useState<Player[]>([]); 
  
  const [eventDetails, setEventDetails] = useState<EventDetails | null>(null);

  const [showDashboard, setShowDashboard] = useState(false);
  const [totalSlots, setTotalSlots] = useState(8);

  // Save State to LocalStorage on Change (Auto-Save)
  useEffect(() => {
    if (phase !== AppPhase.SETUP) {
      const stateToSave = {
        phase,
        teams,
        players, 
        soldPlayers,
        unsoldPlayers,
        totalSlots,
        eventDetails
      };
      localStorage.setItem('cric_auction_state', JSON.stringify(stateToSave));
    }
  }, [phase, teams, players, soldPlayers, unsoldPlayers, totalSlots, eventDetails]);

  const handleSetupComplete = (setupTeams: Team[], setupPlayers: Player[], setupEvent: EventDetails) => {
    setTeams(setupTeams);
    setPlayers(setupPlayers);
    setEventDetails(setupEvent);
    const slots = setupPlayers.length / setupTeams.length;
    setTotalSlots(Math.floor(slots)); 
    setPhase(AppPhase.RESERVE_SELECTION);
  };

  const handleResumeSession = (data: any) => {
      setTeams(data.teams);
      setPlayers(data.players);
      setSoldPlayers(data.soldPlayers || []);
      setUnsoldPlayers(data.unsoldPlayers || []);
      setTotalSlots(data.totalSlots);
      setEventDetails(data.eventDetails || null);
      setPhase(data.phase);
  };

  const handleManualSave = () => {
    const stateToSave = {
      phase,
      teams,
      players, 
      soldPlayers,
      unsoldPlayers,
      totalSlots,
      eventDetails
    };
    try {
      localStorage.setItem('cric_auction_state', JSON.stringify(stateToSave));
      alert("Session saved successfully!");
    } catch (e) {
      console.error("Save failed", e);
      alert("Failed to save session. LocalStorage might be full.");
    }
  };

  const clearSession = () => {
    if (window.confirm("Are you sure you want to clear the saved session? This cannot be undone.")) {
        localStorage.removeItem('cric_auction_state');
        window.location.reload();
    }
  };

  const handleReservesComplete = (updatedTeams: Team[], remainingPlayers: Player[]) => {
    setTeams(updatedTeams);
    setPlayers(remainingPlayers);
    
    // Extract sold players (reserves) from teams to sync soldPlayers state
    const reserves: SoldPlayer[] = [];
    updatedTeams.forEach(t => {
        t.players.forEach(p => {
            if (p.isReserve) reserves.push(p);
        });
    });
    setSoldPlayers(reserves);

    // Transition to Power Card Assignment instead of directly to Auction
    setPhase(AppPhase.POWER_CARD_ASSIGNMENT);
  };

  const handlePowerCardsAssigned = (finalTeams: Team[]) => {
      setTeams(finalTeams);
      setPhase(AppPhase.AUCTION);
  };

  const handleAuctionEnd = () => {
      setPhase(AppPhase.SUMMARY);
  };

  return (
    <div className="min-h-screen bg-[#05020A] text-slate-100 flex flex-col font-sans selection:bg-fuchsia-500/30 relative overflow-x-hidden">
      
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-violet-900/20 rounded-full blur-[150px]"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-fuchsia-900/20 rounded-full blur-[150px]"></div>
          <div className="absolute top-[40%] left-[30%] w-[30%] h-[30%] bg-indigo-900/10 rounded-full blur-[120px]"></div>
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
      </div>

      {/* Header */}
      <header className="h-20 glass-panel border-b-0 border-b-white/5 sticky top-0 z-40 flex items-center justify-between px-6 lg:px-12 shadow-2xl shadow-black/40">
        <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 group cursor-pointer">
                <div className="w-10 h-10 bg-gradient-to-br from-violet-600 to-fuchsia-700 rounded-xl flex items-center justify-center font-bold text-white shadow-lg shadow-violet-500/20 text-lg group-hover:scale-105 transition-transform border border-white/10">
                    ACL
                </div>
                <h1 className="text-xl font-bold tracking-tight text-white group-hover:text-fuchsia-200 transition-colors">
                    ACL <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">AUCTION</span>
                </h1>
            </div>
            
            {eventDetails && (
                <div className="hidden md:flex items-center gap-3 pl-6 border-l border-white/10 ml-2">
                    {eventDetails.eventLogoUrl && (
                        <img src={eventDetails.eventLogoUrl} alt="Event" className="w-10 h-10 rounded-full object-cover border border-white/10 shadow-sm" />
                    )}
                    <div>
                        <div className="font-bold text-white text-sm">{eventDetails.eventName}</div>
                        <div className="text-xs text-slate-400 font-medium">{eventDetails.eventDate}</div>
                    </div>
                </div>
            )}
        </div>
        
        <div className="flex items-center gap-3">
          {phase !== AppPhase.SETUP && phase !== AppPhase.SUMMARY && (
            <>
                <button 
                  onClick={() => setShowDashboard(true)}
                  className="glass-button flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-slate-200 hover:text-white group"
                >
                  <BarChart3 className="w-4 h-4 group-hover:text-fuchsia-400 transition-colors" />
                  Stats
                </button>

                <button
                    onClick={handleManualSave}
                    className="glass-button flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500/30 transition-all"
                    title="Save Session Manually"
                >
                    <Save className="w-4 h-4" />
                </button>

                <button
                    onClick={clearSession}
                    className="glass-button flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 hover:border-red-500/30 transition-all"
                    title="Reset Auction"
                >
                    <Power className="w-4 h-4" />
                </button>
            </>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-hidden z-10 max-w-[1600px] mx-auto w-full">
        {phase === AppPhase.SETUP && (
          <SetupPhase onComplete={handleSetupComplete} onResume={handleResumeSession} />
        )}

        {phase === AppPhase.RESERVE_SELECTION && (
          <ReserveSelection 
            teams={teams} 
            players={players} 
            onComplete={handleReservesComplete} 
          />
        )}

        {phase === AppPhase.POWER_CARD_ASSIGNMENT && (
            <PowerCardAssignment 
                teams={teams}
                onComplete={handlePowerCardsAssigned}
            />
        )}

        {phase === AppPhase.AUCTION && (
          <div className="h-full">
            <AuctionPhase 
              initialTeams={teams} 
              pool={players} 
              initialSoldPlayers={soldPlayers}
              initialUnsoldPlayers={unsoldPlayers}
              onUpdateTeams={(newTeams) => setTeams(newTeams)}
              onAuctionEnd={handleAuctionEnd}
              totalSlots={totalSlots}
              eventDetails={eventDetails}
            />
          </div>
        )}

        {phase === AppPhase.SUMMARY && (
          <SummaryPhase teams={teams} soldPlayers={soldPlayers} />
        )}
      </main>

      {/* Global Dashboard Overlay */}
      {showDashboard && (
        <Dashboard 
          teams={teams} 
          totalSlotsPerTeam={totalSlots} 
          onClose={() => setShowDashboard(false)} 
        />
      )}
    </div>
  );
};

export default App;
