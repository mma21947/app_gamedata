export type BoardMode = 'move' | 'draw' | 'arrow' | 'erase';

export type TacticalSport =
  | 'futebol'
  | 'volei'
  | 'basquete'
  | 'futsal'
  | 'handebol';

export type TacticalPoint = {
  x: number;
  y: number;
};

export type TacticalPlayer = {
  id: string;
  playerId?: number;
  name: string;
  number?: string;
  teamType: 'home' | 'opponent';
  x: number;
  y: number;
};

export type DrawingPath = {
  id: string;
  type: 'free' | 'arrow';
  points: TacticalPoint[];
  color: string;
  strokeWidth: number;
};

export type TacticalBoardState = {
  id?: number;
  name: string;
  sport: TacticalSport;
  teamId?: number;
  opponentTeamId?: number;
  players: TacticalPlayer[];
  drawings: DrawingPath[];
};
