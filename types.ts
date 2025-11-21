export enum CycleType {
  CREATION = 'CREATION',
  SMART = 'SMART',
  SAVING = 'SAVING',
  STORAGE = 'STORAGE',
  HOME = 'HOME',
  GAME = 'GAME'
}

export interface ContentSection {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  details: {
    title: string;
    content: string;
    iconName: string;
  }[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}