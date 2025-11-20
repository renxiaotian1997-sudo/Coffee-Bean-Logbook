export interface WheelNode {
  name: string;
  children?: WheelNode[];
  value?: number;
}

export interface FlavorNode {
  name: string;
  color?: string;
  children?: FlavorNode[];
  value?: number; // For D3 partition
}

export interface BeanData {
  origin: string;
  process: string;
  roast: string;
  name: string;
}

export interface CoffeeLog {
  id: string;
  date: string;
  beanData: BeanData;
  flavors: string[];
  notes?: string;
  rating?: number; // 0 to 5
}

export enum AppStep {
  METADATA = 'METADATA',
  FLAVORS = 'FLAVORS',
  RATING = 'RATING', // New Step
  SUMMARY = 'SUMMARY',
  LIST = 'LIST',
}

export type Language = 'en' | 'zh';