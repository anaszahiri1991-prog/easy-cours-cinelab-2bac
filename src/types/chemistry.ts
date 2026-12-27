/**
 * Types for 2ème BAC BIOF Kinetic Chemistry Simulation
 */

export type ReactionType = 'lente' | 'rapide';

export interface ReactionModel {
  id: string;
  name: string;
  type: ReactionType;
  equation: string;
  description: string;
  observation: string;
  durationRange: string;
  durationSeconds: number; // typical time in virtual scale
  reactants: string[];
  products: string[];
  spectatorIons?: string[];
  colorStart: string; // hex
  colorEnd: string; // hex
  particleEffect?: 'bubbles' | 'precipitate' | 'flash' | 'color_shift';
  bacContext: string; // Explication spécifique au programme marocain BIOF
  methodSuivi: string; // Spectrophotométrie, conductimétrie, pressiométrie, dosage
}

export interface KineticParameters {
  temperature: number; // in Celsius (0 to 80)
  concentrationA: number; // mol/L (e.g. [H2O2] 0.01 to 0.20)
  concentrationB: number; // mol/L (e.g. [I-] 0.05 to 0.50)
  catalyst: 'none' | 'fe3' | 'mno2' | 'catalase';
  surfaceDivision: 'bloc' | 'grenaille' | 'poudre'; // pour systèmes hétérogènes
  stirringSpeed: number; // 0 to 1000 RPM
  isQuenched: boolean; // Trempe thermique
}

export interface KineticPoint {
  t: number; // seconds
  x: number; // avancement en mmol
  rate: number; // vitesse volumique dx/dt en mmol/(L.s)
  concentrationProduct: number; // mmol/L
}

export interface CollisionParticle {
  id: number;
  type: 'A' | 'B' | 'P' | 'CAT'; // Reactant A, Reactant B, Product P, Catalyst
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  radius: number;
  color: string;
  mass: number;
}

export interface BacQuestion {
  id: number;
  category: 'définition' | 'interprétation_micro' | 'exploitation_graphe' | 'facteurs_cinétiques';
  question: string;
  equation?: string;
  context?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  bacYearReference: string; // ex: "Session Normale 2022 - SP/SVT"
}
