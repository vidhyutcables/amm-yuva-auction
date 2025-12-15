
export enum PlayerRole {
  BATSMAN = 'Batsman',
  BOWLER = 'Bowler',
  ALL_ROUNDER = 'All-Rounder',
  WICKET_KEEPER = 'Wicket Keeper',
}

export interface Player {
  id: string;
  name: string;
  role: PlayerRole | string;
  country?: string;
  basePrice: number;
  photoUrl?: string;
}

export interface SoldPlayer extends Player {
  soldPrice: number;
  soldToTeamId: string;
  isReserve?: boolean;
}

export interface PowerCards {
  budget500k: number;
  budget1m: number;
  swap: number;
  floor: number;
  snatch: number;
  auctionControl: number;
  groupSwipe: number;
}

export interface Team {
  id: string;
  name: string;
  logoUrl: string; // Base64 or URL
  purse: number;
  players: SoldPlayer[];
  powerCards: PowerCards;
}

export interface EventDetails {
  eventName: string;
  eventDate: string;
  eventLogoUrl?: string;
}

export enum AppPhase {
  SETUP = 'SETUP',
  RESERVE_SELECTION = 'RESERVE_SELECTION',
  POWER_CARD_ASSIGNMENT = 'POWER_CARD_ASSIGNMENT',
  AUCTION = 'AUCTION',
  SUMMARY = 'SUMMARY',
}

export interface BidState {
  currentBid: number;
  currentBidderId: string | null;
  history: { amount: number; teamId: string }[];
}

export interface AuctionPhaseProps {
  initialTeams: Team[];
  pool: Player[]; // Pool of unsold players
  onUpdateTeams: (teams: Team[]) => void;
  onAuctionEnd: () => void;
  totalSlots: number;
  initialSoldPlayers?: SoldPlayer[];
  initialUnsoldPlayers?: Player[];
  eventDetails?: EventDetails | null;
}
