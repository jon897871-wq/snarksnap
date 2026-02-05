export enum AppState {
  LANDING = 'LANDING',
  CAPTURE = 'CAPTURE',
  PROCESSING = 'PROCESSING',
  RESULT = 'RESULT',
  ERROR = 'ERROR'
}

export interface AnalysisResult {
  imageSrc: string; // Base64 data URL
  commentary: string;
}

export type ScreenProps = {
  transitionTo: (state: AppState) => void;
};