import type { Footballer } from "./world.ts";
export type Registry = Record<number, Footballer[]>;
export type WorldYear = {
  levels?: number[];
  year: number;
  top: number[];
  club: number;
  age: number;
  name: string;
  nation: string;
  skills: number[];
  pos: string;
  until: number;
  wage: number;
  level: number;
};
export type Living = {
  years: WorldYear[];
  people: Record<number, [string, string]>;
  follows: number[];
  clubs: number[];
  seen: string[];
  honours: [number, string, string][];
  me?: number;
  reviewed?: number;
  migrated?: boolean;
};
export type MatchPool = Record<number, [number, string, number, number][]>;
