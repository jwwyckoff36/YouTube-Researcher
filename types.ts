export type ViewState = 'input' | 'selection' | 'summary';
export type AuthStep = 'permissions' | 'verification' | 'app' | 'expired';

export interface VideoData {
  id: string; // Unique ID (or URL)
  title: string;
  channelName: string;
  description: string;
  duration: string;
}

export interface VoiceOption {
  label: string;
  id: string; // e.g., 'male-1', 'female-1'
  geminiVoiceName: string; // e.g., 'Puck', 'Kore'
}

export const VOICE_OPTIONS: VoiceOption[] = [
  { label: 'Male Voice 1', id: 'male-1', geminiVoiceName: 'Puck' },
  { label: 'Male Voice 2', id: 'male-2', geminiVoiceName: 'Fenrir' },
  { label: 'Female Voice 1', id: 'female-1', geminiVoiceName: 'Kore' },
  { label: 'Female Voice 2', id: 'female-2', geminiVoiceName: 'Zephyr' },
];

export interface SearchParams {
  topic: string;
  count: number;
}