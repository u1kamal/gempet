export enum ActivityLevel {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high'
}

export enum AgeGroup {
  PUPPY = 'puppy',
  ADULT = 'adult',
  SENIOR = 'senior'
}

export interface User {
  email: string;
  id: string;
}

export interface Device {
  device_id: string;
  name: string;
  is_online: boolean;
  last_seen: string;
}

export interface PetProfile {
  id?: string;
  name: string;
  weight_kg: number;
  age_group: AgeGroup;
  activity_level: ActivityLevel;
  device_id: string;
}

export interface FeedingRecommendation {
  daily_grams: number;
  grams_per_meal: number;
  meals_per_day: number;
  reasoning: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface FeedHistoryItem {
  timestamp: string;
  grams: number;
  status: string;
}