export type Appliance = 'ac' | 'fan';

export type MessageRole = 'user' | 'assistant';

export interface Message {
  role: MessageRole;
  content: string;
}

export interface ChatSession {
  id: string;
  appliance: Appliance;
  messages: Message[];
  is_complete: boolean;
}

export interface Recommendation {
  model: string;
  savings_rupees: number;
  savings_kwh: number;
  payback_months: number;
  amazon_link?: string;
  flipkart_link?: string;
}

/** Legacy/generic shape; prefer AcUsageData for AC-specific flows. */
export interface ApplianceUsageData {
  usage_hours: number;
  current_rating: string;
  room_size?: number;
}

/** Matches AC audit JSON input from lib/prompt.ts */
export interface AcUsageData {
  uses_ac_during_kseb_peak_6_10: boolean;
  capacity_ton: number;
  current_rating: number | string;
  ac_type: 'window' | 'split';
  usage_hours: number;
}

export interface FanUsageData {
  usage_hours: number;
  current_rating: string | number | 'unknown';
  fan_type: string;
}

export interface UserData {
  ac: AcUsageData;
  fan: FanUsageData;
}

