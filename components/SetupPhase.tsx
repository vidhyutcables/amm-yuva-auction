
import React, { useState, useEffect } from 'react';
import { Player, Team, PlayerRole, EventDetails, PowerCards } from '../types';
import { Button } from './Button';
import { INITIAL_PURSE, TOTAL_TEAMS, DEFAULT_TEAM_NAMES, INITIAL_POWER_CARDS } from '../constants';
import { Upload, Users, AlertCircle, Camera, FileDown, RotateCcw, Calendar, Image as ImageIcon, FolderOpen, ArrowRight, X, Search, Edit2 } from 'lucide-react';

interface SetupPhaseProps {
  onComplete: (teams: Team[], players: Player[], eventDetails: EventDetails) => void;
  onResume?: (data: any) => void;
}

export const SetupPhase: React.FC<SetupPhaseProps> = ({ onComplete, onResume }) => {
  const [teams, setTeams] = useState<Team[]>(
    Array.from({ length: TOTAL_TEAMS }).map((_, i) => ({
      id: `team-${i + 1}`,
      name: DEFAULT_TEAM_NAMES[i] || `Team ${i + 1}`,
      logoUrl: `https://picsum.photos/seed/${i + 1}/200/200`,
      purse: INITIAL_PURSE,
      players: [],
      powerCards: { ...INITIAL_POWER_CARDS }
    }))
  );

  const [eventName, setEventName] = useState("ACL Season 1");
  const [eventDate, setEventDate] = useState(new Date().toISOString().split('T')[0]);
  const [eventLogoUrl, setEventLogoUrl] = useState<string>("");
  
  const [parsedPlayers, setParsedPlayers] = useState<Player[]>([]);
  const [csvContent, setCsvContent] = useState<string>(""); // Kept for status display
  const [error, setError] = useState<string>("");
  const [hasSavedSession, setHasSavedSession] = useState(false);

  // Player Manager Modal State
  const [showPlayerManager, setShowPlayerManager] = useState(false);
  const [playerManagerSearch, setPlayerManagerSearch] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem('cric_auction_state');
    if (saved) {
      setHasSavedSession(true);
    }
  }, []);

  const handleResume = () => {
    const saved = localStorage.getItem('cric_auction_state');
    if (saved && onResume) {
      try {
        const data = JSON.parse(saved);
        onResume(data);
      } catch (e) {
        console.error("Failed to parse saved session", e);
        setError("Corrupted save file.");
      }
    }
  };

  const handleLoadFromFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const jsonStr = e.target?.result as string;
            const data = JSON.parse(jsonStr);
            if (!data.teams || !Array.isArray(data.teams)) {
                setError("Invalid auction file: Missing team data.");
                return;
            }
            if (onResume) onResume(data);
        } catch (err) {
            console.error(err);
            setError("Failed to parse the uploaded JSON file.");
        }
    };
    reader.readAsText(file);
  };

  const handleTeamNameChange = (id: string, newName: string) => {
    setTeams(prev => prev.map(t => t.id === id ? { ...t, name: newName } : t));
  };

  const handleLogoUpload = (teamId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setTeams(prev => prev.map(t => t.id === teamId ? { ...t, logoUrl: result } : t));
    };
    reader.readAsDataURL(file);
  };

  const handleEventLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      setEventLogoUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  // --- PLAYER HANDLING ---

  const processCSV = (text: string) => {
    const lines = text.split('\n');
    const players: Player[] = [];
    
    lines.forEach((line, index) => {
      const cleanLine = line.trim();
      if (!cleanLine || (index === 0 && cleanLine.toLowerCase().includes('name'))) return;

      const [name, role, photoUrl] = cleanLine.split(',').map(s => s.trim());
      
      if (name && role) {
        players.push({
          id: `player-${Date.now()}-${index}`,
          name,
          role,
          country: 'India',
          basePrice: 100000,
          photoUrl: photoUrl || undefined
        });
      }
    });
    setParsedPlayers(players);
    setCsvContent(text);
    setError("");
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      processCSV(text);
    };
    reader.readAsText(file);
  };

  const handlePlayerPhotoUpload = (playerId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        const result = e.target?.result as string;
        setParsedPlayers(prev => prev.map(p => p.id === playerId ? { ...p, photoUrl: result } : p));
    };
    reader.readAsDataURL(file);
  };

  const loadDummyData = () => {
    const roles = [PlayerRole.BATSMAN, PlayerRole.BOWLER, PlayerRole.ALL_ROUNDER, PlayerRole.WICKET_KEEPER];
    let dummyCSV = "Name,Role,Photo URL\n";
    for(let i=0; i<81; i++) {
      const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=Player${i}`;
      dummyCSV += `Player ${i+1},${roles[i % 4]},${avatarUrl}\n`;
    }
    processCSV(dummyCSV);
  };

  const downloadTemplate = () => {
    const headers = "Name,Role,Photo URL\nVirat Kohli,Batsman,https://example.com/virat.jpg\nJasprit Bumrah,Bowler,";
    const blob = new Blob([headers], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'player_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleStart = () => {
    const minPlayers = 72;
    if (parsedPlayers.length < minPlayers) {
      setError(`Need at least ${minPlayers} players. Found ${parsedPlayers.length}.`);
      return;
    }
    if (!eventName) {
        setError("Please enter an Event Name.");
        return;
    }
    onComplete(teams, parsedPlayers, { eventName, eventDate, eventLogoUrl });
  };

  const filteredManagerPlayers = parsedPlayers.filter(p => 
      p.name.toLowerCase().includes(playerManagerSearch.toLowerCase()) ||
      p.role.toLowerCase().includes(playerManagerSearch.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20 animate-fade-in">
      <div className="flex flex-col items-center justify-center space-y-4 mb-10">
        <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-fuchsia-400 to-indigo-400 tracking-tight">Setup Auction Event</h1>
        <p className="text-slate-400 max-w-lg text-center text-lg">Initialize your teams and import player data.</p>
        
        <div className="flex gap-4 pt-4">
            {hasSavedSession && (
                <Button onClick={handleResume} variant="success" className="gap-2 shadow-emerald-900/20">
                    <RotateCcw className="w-4 h-4" /> Resume Session
                </Button>
            )}
            <label className="inline-flex">
                <input type="file" accept=".json" onChange={handleLoadFromFile} className="hidden" />
                <div className="glass-button px-6 py-2.5 rounded-lg cursor-pointer flex items-center gap-2 font-medium text-slate-300 hover:text-white transition-all">
                    <FolderOpen className="w-4 h-4" /> Load Backup
                </div>
            </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Col: Event & Teams */}
        <div className="lg:col-span-8 space-y-8">
            {/* Event Details */}
            <div className="glass-panel p-6 rounded-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10"><Calendar className="w-32 h-32 text-white" /></div>
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-white relative z-10">
                    <div className="w-8 h-8 rounded-lg bg-fuchsia-500/20 flex items-center justify-center"><Calendar className="w-5 h-5 text-fuchsia-400" /></div>
                    Event Configuration
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Event Name</label>
                        <input 
                            type="text" 
                            value={eventName}
                            onChange={(e) => setEventName(e.target.value)}
                            className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none transition-all"
                            placeholder="e.g. ACL Season 5"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Event Date</label>
                        <input 
                            type="date" 
                            value={eventDate}
                            onChange={(e) => setEventDate(e.target.value)}
                            className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-violet-500 outline-none transition-all"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Event Logo</label>
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-slate-800 rounded-xl border border-slate-700 overflow-hidden flex-shrink-0 flex items-center justify-center">
                                {eventLogoUrl ? <img src={eventLogoUrl} className="w-full h-full object-cover" /> : <ImageIcon className="w-5 h-5 text-slate-500" />}
                            </div>
                            <label className="glass-button px-4 py-2 rounded-lg text-sm cursor-pointer hover:bg-white/10 flex-1 text-center">
                                Upload
                                <input type="file" accept="image/*" onChange={handleEventLogoUpload} className="hidden" />
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            {/* Teams Grid */}
            <div className="glass-panel p-6 rounded-2xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold flex items-center gap-2 text-white">
                        <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center"><Users className="w-5 h-5 text-violet-400" /></div>
                        Team Management
                    </h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                    {teams.map((team) => (
                    <div key={team.id} className="group bg-slate-800/40 border border-slate-700 hover:border-violet-500/50 p-4 rounded-xl transition-all duration-300 hover:bg-slate-800/80">
                        <div className="flex items-center gap-4 mb-3">
                            <div className="relative w-12 h-12 flex-shrink-0">
                                <div className="w-12 h-12 rounded-full bg-slate-900 overflow-hidden border-2 border-slate-600 group-hover:border-violet-500 transition-colors">
                                    <img src={team.logoUrl} alt="logo" className="w-full h-full object-cover" />
                                </div>
                                <label htmlFor={`logo-upload-${team.id}`} className="absolute -bottom-1 -right-1 bg-slate-700 text-white p-1 rounded-full cursor-pointer hover:bg-violet-600 border border-slate-900 transition-colors">
                                    <Camera className="w-3 h-3" />
                                </label>
                                <input 
                                    type="file" 
                                    id={`logo-upload-${team.id}`} 
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => handleLogoUpload(team.id, e)}
                                />
                            </div>
                            <div className="flex-1 min-w-0">
                                <label className="text-[10px] uppercase text-slate-500 font-bold tracking-wider">Team Name</label>
                                <input
                                    type="text"
                                    value={team.name}
                                    onChange={(e) => handleTeamNameChange(team.id, e.target.value)}
                                    className="bg-transparent border-b border-slate-700 focus:border-violet-500 text-white w-full outline-none py-1 font-semibold transition-colors placeholder-slate-600"
                                    placeholder="Enter Name"
                                />
                            </div>
                        </div>
                    </div>
                    ))}
                </div>
            </div>
        </div>

        {/* Right Col: Player Import & Actions */}
        <div className="lg:col-span-4 flex flex-col gap-8">
             <div className="glass-panel p-6 rounded-2xl flex-1 flex flex-col">
                 <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold flex items-center gap-2 text-white">
                        <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center"><Upload className="w-5 h-5 text-green-400" /></div>
                        Data Import
                    </h2>
                     <button onClick={downloadTemplate} className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium transition-colors">
                        <FileDown className="w-3 h-3" /> Template
                    </button>
                 </div>

                 <div className="flex-1 flex flex-col gap-4">
                     <div className="flex-1 border-2 border-dashed border-slate-700 rounded-xl bg-slate-900/30 hover:bg-slate-900/50 hover:border-violet-500/50 transition-all group relative min-h-[160px]">
                        <input
                            type="file"
                            accept=".csv"
                            onChange={handleFileUpload}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        />
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 pointer-events-none">
                            <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-black/20">
                                <Upload className="w-8 h-8 text-violet-500" />
                            </div>
                            <p className="text-slate-200 font-medium mb-1">Drop CSV file here</p>
                            <p className="text-xs text-slate-500">or click to browse</p>
                        </div>
                     </div>
                     
                     <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-700/50 flex justify-between items-center">
                         <span className="text-sm text-slate-400">Players Loaded:</span>
                         <span className={`text-sm font-bold ${parsedPlayers.length > 0 ? "text-green-400" : "text-slate-600"}`}>
                             {parsedPlayers.length > 0 ? parsedPlayers.length : "0"}
                         </span>
                     </div>
                     
                     {parsedPlayers.length === 0 && (
                         <button onClick={loadDummyData} className="text-xs text-slate-500 hover:text-violet-400 text-center w-full transition-colors">
                            Use Demo Data (For Testing)
                         </button>
                     )}

                     {parsedPlayers.length > 0 && (
                        <Button 
                            variant="secondary" 
                            size="sm" 
                            className="w-full border-violet-500/30 text-violet-300 bg-violet-500/10 hover:bg-violet-500/20"
                            onClick={() => setShowPlayerManager(true)}
                        >
                            <Edit2 className="w-3 h-3 mr-2" /> Manage Photos / Edit List
                        </Button>
                     )}

                    {error && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-300 text-sm flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        {error}
                    </div>
                    )}
                 </div>
             </div>

             <Button 
                onClick={handleStart} 
                disabled={parsedPlayers.length === 0} 
                size="lg"
                fullWidth
                className="group relative overflow-hidden"
            >
                <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-fuchsia-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <span className="relative flex items-center justify-center gap-2">
                    Start Event <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
             </Button>
        </div>
      </div>

      {/* Player Manager Modal */}
      {showPlayerManager && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-6 animate-fade-in">
              <div className="glass-panel w-full max-w-5xl h-[85vh] rounded-2xl flex flex-col border border-white/10 shadow-2xl">
                  <div className="p-6 border-b border-white/10 flex justify-between items-center">
                      <h2 className="text-xl font-bold text-white flex items-center gap-2">
                          <Users className="w-5 h-5 text-violet-400" /> Player Manager
                      </h2>
                      <div className="flex items-center gap-4">
                          <div className="relative w-64">
                              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                              <input 
                                  type="text" 
                                  placeholder="Search players..." 
                                  className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
                                  value={playerManagerSearch}
                                  onChange={(e) => setPlayerManagerSearch(e.target.value)}
                              />
                          </div>
                          <button onClick={() => setShowPlayerManager(false)} className="text-slate-400 hover:text-white bg-white/5 p-2 rounded-full hover:bg-white/10 transition-colors">
                              <X className="w-5 h-5" />
                          </button>
                      </div>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto p-6 bg-slate-900/50 custom-scrollbar">
                      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                          {filteredManagerPlayers.map(player => (
                              <div key={player.id} className="bg-slate-800 rounded-xl p-4 border border-slate-700/50 flex flex-col items-center text-center relative group hover:border-violet-500/50 transition-colors">
                                  <div className="relative w-20 h-20 mb-3">
                                      <div className="w-20 h-20 rounded-full bg-slate-900 overflow-hidden border-2 border-slate-600 group-hover:border-violet-500 transition-colors">
                                          {player.photoUrl ? (
                                              <img src={player.photoUrl} alt={player.name} className="w-full h-full object-cover" />
                                          ) : (
                                              <div className="w-full h-full flex items-center justify-center text-xl font-bold text-slate-600">{player.name[0]}</div>
                                          )}
                                      </div>
                                      <label htmlFor={`player-photo-${player.id}`} className="absolute bottom-0 right-0 bg-violet-600 text-white p-1.5 rounded-full cursor-pointer hover:bg-violet-500 border-2 border-slate-800 shadow-lg transition-transform hover:scale-110">
                                          <Camera className="w-3 h-3" />
                                      </label>
                                      <input 
                                          type="file" 
                                          id={`player-photo-${player.id}`} 
                                          accept="image/*"
                                          className="hidden"
                                          onChange={(e) => handlePlayerPhotoUpload(player.id, e)}
                                      />
                                  </div>
                                  <div className="w-full">
                                      <div className="font-bold text-white text-sm truncate" title={player.name}>{player.name}</div>
                                      <div className="text-xs text-slate-400 mt-1">{player.role}</div>
                                  </div>
                              </div>
                          ))}
                      </div>
                      {filteredManagerPlayers.length === 0 && (
                          <div className="text-center py-20 text-slate-500">
                              No players found matching "{playerManagerSearch}"
                          </div>
                      )}
                  </div>
                  
                  <div className="p-4 border-t border-white/10 bg-slate-800 flex justify-end">
                      <Button onClick={() => setShowPlayerManager(false)} size="sm">
                          Done
                      </Button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
