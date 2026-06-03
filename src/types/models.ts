export type UserRole = 'admin' | 'club' | 'team' | 'user' | string;

export interface AuthUser {
  id: number;
  email: string;
  role: UserRole;
  nome: string;
  sport?: string;
  sports?: string[];
  genero?: string;
  team_id?: number | null;
  team_name?: string | null;
  club_id?: number | null;
  club_name?: string | null;
}

export interface Team {
  id: number;
  name?: string;
  nome?: string;
  cidade?: string;
  city?: string;
  category?: string;
  categoria?: string;
  gender?: string;
  genero?: string;
  sport?: string;
  modalidade?: string;
  color?: string;
  cor?: string;
}

export interface Player {
  id: number;
  name?: string;
  nome?: string;
  cpf?: string;
  position?: string;
  posicao?: string;
  team?: number | string;
  team_name?: string;
  municipio?: string;
  status?: string;
}

export interface Match {
  id: number;
  home_team?: any;
  away_team?: any;
  competition?: any;
  date?: string;
  time?: string;
  status?: string;
  round_number?: string | number;
  sumula_uploaded?: boolean;
  sumula_approved?: boolean;
}
