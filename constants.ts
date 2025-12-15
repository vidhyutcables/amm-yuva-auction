
export const INITIAL_PURSE = 10000000;
export const MIN_BET = 100000;
export const RESERVE_PLAYER_COST = 3000000;
export const TOTAL_TEAMS = 9;

// Increments
export const LOW_INCREMENT = 100000;
export const HIGH_INCREMENT = 200000;
export const THRESHOLD_FOR_HIGH_INCREMENT = 2000000;

// Power Card Constants
export const SWAP_MIN_PRICE = 700000; // Initiator must offer player >= 700k
export const SWAP_MAX_PRICE = 700000; // Can take player <= 700k
export const FLOOR_CARD_LIMIT = 30; // Expires after 30th player sold
export const BUDGET_BOOST_SMALL = 500000;
export const BUDGET_BOOST_LARGE = 1000000;

export const INITIAL_POWER_CARDS = {
  budget500k: 0,
  budget1m: 0,
  swap: 0,
  floor: 0,
  snatch: 0,
  auctionControl: 0,
  groupSwipe: 0
};

export const POWER_CARD_POOL = [
    { type: 'budget500k', label: 'Budget Booster 500k', total: 2 },
    { type: 'budget1m', label: 'Budget Booster 1M', total: 1 },
    { type: 'swap', label: 'Player Swap', total: 1 },
    { type: 'floor', label: 'Floor Card', total: 2 },
    { type: 'snatch', label: 'Snatch Card', total: 1 },
    { type: 'auctionControl', label: 'Player Auction Card', total: 1 },
    { type: 'groupSwipe', label: 'Group Swipe Card', total: 1 },
];

export const DEFAULT_TEAM_NAMES = [
  "Royal Strikers",
  "Super Kings",
  "Titan Warriors",
  "Knight Riders",
  "Capital Delhi",
  "Sun Risers",
  "Punjab Lions",
  "Lucknow Giants",
  "Gujarat Titans"
];

export const TEAM_COLORS = [
  "bg-red-600",
  "bg-yellow-500",
  "bg-blue-600",
  "bg-purple-700",
  "bg-blue-400",
  "bg-orange-500",
  "bg-red-500",
  "bg-cyan-600",
  "bg-indigo-800"
];
