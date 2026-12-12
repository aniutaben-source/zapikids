export type ChildLevel = 'infantil-5' | 'primaria-7';

export type AvatarId = 'fox' | 'owl' | 'dragon' | 'astronaut';

export type SubjectId =
  | 'english'
  | 'french'
  | 'german'
  | 'chinese'
  | 'spanish_reading'
  | 'math'
  | 'logic'
  | 'science_universe'
  | 'money_kids';

export type LanguageCategoryId =
  | 'all'
  | 'numbers'
  | 'days'
  | 'months'
  | 'colors'
  | 'animals'
  | 'food'
  | 'face_actions'
  | 'space';

export type ChallengeMechanic =
  | 'listen_pick'
  | 'picture_choice'
  | 'word_builder'
  | 'math_visual'
  | 'logic_sequence'
  | 'story_choice'
  | 'curiosity_fact';

export interface FamilyProfile {
  ownerId: string;
  parentName: string;
  parentEmail: string;
  parentPin: string;
  preferredUiLanguage: 'es' | 'en';
}

export interface ChildProfile {
  id: string;
  ownerId: string;
  name: string;
  age: number;
  level: ChildLevel;
  avatarId: AvatarId;
  avatarColor: string;
  stars: number;
  walletCoins: number;
  savingsCoins: number;
  investedCoins: number;
  streakDays: number;
  dailyLimitMinutes: number;
  minutesUsedToday: number;
  lastActiveDate: string;
  unlockedStickers: string[];
  masteredTopics: string[];
}

export interface ProgressLog {
  id: string;
  ownerId: string;
  childId: string;
  subject: SubjectId;
  activityTitle: string;
  score: number;
  starsEarned: number;
  durationSeconds: number;
  completedAtIso: string;
}

export interface CustomActivityItem {
  prompt: string;
  spokenText?: string;
  spokenLang?: string;
  visualEmoji: string;
  options: string[];
  correctIndex: number;
  funTwist: string;
  encouragement: string;
}

export interface CustomActivity {
  id: string;
  ownerId: string;
  childId: string;
  createdByVoice: boolean;
  voiceTranscript: string;
  title: string;
  subject: SubjectId;
  kind: 'story' | 'quiz_adventure';
  summary: string;
  items: CustomActivityItem[];
  createdAtIso: string;
}

export interface GameChallenge {
  id: string;
  mechanic: ChallengeMechanic;
  subject: SubjectId;
  category?: LanguageCategoryId;
  topicTag: string;
  questionEs: string;
  targetPhrase?: string;
  targetLang?: 'en-US' | 'fr-FR' | 'de-DE' | 'zh-CN' | 'es-ES';
  phoneticHint?: string;
  translationEs?: string;
  visualItems?: { emoji: string; label: string; count?: number }[];
  sequenceItems?: string[];
  options: {
    id: string;
    label: string;
    emoji?: string;
    spokenText?: string;
  }[];
  correctOptionId: string;
  funExplanation: string;
  rewardStickerHint?: string;
}

export interface PronunciationCard {
  id: string;
  language: 'english' | 'french' | 'german' | 'chinese' | 'spanish_reading';
  langCode: 'en-US' | 'fr-FR' | 'de-DE' | 'zh-CN' | 'es-ES';
  category: Exclude<LanguageCategoryId, 'all'>;
  word: string;
  spokenWord: string;
  phonetic: string;
  translationEs: string;
  emoji: string;
  visualBadgeBg: string;
  minAge: 5 | 7;
}

export interface InteractiveStoryPage {
  pageNumber: number;
  illustrationScene: 'forest' | 'space' | 'ocean' | 'kitchen' | 'park' | 'castle';
  narrationEs: string;
  murphyTwistEs: string;
  englishHighlight?: {
    phrase: string;
    meaningEs: string;
  };
  questionEs: string;
  choices: {
    id: string;
    label: string;
    emoji: string;
    isCorrect: boolean;
    reactionEs: string;
  }[];
}

export interface InteractiveStory {
  id: string;
  title: string;
  subtitle: string;
  minAge: 5 | 7;
  themeColor: string;
  coverEmoji: string;
  schoolUnitTag?: string;
  pages: InteractiveStoryPage[];
}
