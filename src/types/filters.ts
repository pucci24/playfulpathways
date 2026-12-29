import type {
  AgeGroup,
  Difficulty,
  GameCategory,
  GameFormat,
  PlayMode,
  TherapeuticGoal,
  TherapeuticModality,
} from './game'

export type DurationFilter = '' | 'under-10' | '10-20' | 'over-20'

export interface LibraryFiltersState {
  category: GameCategory | ''
  modalities: TherapeuticModality[]
  goals: TherapeuticGoal[]
  ageGroups: AgeGroup[]
  format: GameFormat | ''
  duration: DurationFilter
  difficulty: Difficulty | ''
  playMode: PlayMode | ''
}

export const EMPTY_LIBRARY_FILTERS: LibraryFiltersState = {
  category: '',
  modalities: [],
  goals: [],
  ageGroups: [],
  format: '',
  duration: '',
  difficulty: '',
  playMode: '',
}
