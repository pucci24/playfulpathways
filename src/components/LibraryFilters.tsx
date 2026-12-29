import { useEffect, useRef, useState } from 'react'
import {
  THERAPEUTIC_GOALS,
  THERAPEUTIC_MODALITIES,
  type AgeGroup,
  type GameCategory,
  type TherapeuticGoal,
  type TherapeuticModality,
} from '../types/game'
import type { LibraryFiltersState } from '../types/filters'

interface LibraryFiltersProps {
  /** Only offer choices that something in the library matches. */
  categories: GameCategory[]
  ageGroups: AgeGroup[]
  filters: LibraryFiltersState
  onChange: (filters: LibraryFiltersState) => void
  onClear: () => void
}

interface FilterOption<T extends string> {
  value: T
  label: string
}

function toggleSelection<T extends string>(
  selected: T[],
  value: T,
  isSelected: boolean,
) {
  return isSelected
    ? [...selected, value]
    : selected.filter((item) => item !== value)
}

function optionId(group: string, value: string) {
  return `${group}-${value.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
}

function CheckboxFilter<T extends string>({
  group,
  title,
  options,
  selected,
  onToggle,
}: {
  group: string
  title: string
  options: readonly T[]
  selected: T[]
  onToggle: (value: T, isSelected: boolean) => void
}) {
  return (
    <details className="filter-disclosure">
      <summary>
        <span>{title}</span>
      </summary>
      <div className="filter-checkboxes">
        {options.map((option) => {
          const id = optionId(group, option)
          return (
            <label className="filter-checkbox" htmlFor={id} key={option}>
              <input
                checked={selected.includes(option)}
                id={id}
                onChange={(event) => onToggle(option, event.currentTarget.checked)}
                type="checkbox"
              />
              <span>{option}</span>
            </label>
          )
        })}
      </div>
    </details>
  )
}

function SelectFilter<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string
  label: string
  value: T
  options: readonly FilterOption<T>[]
  onChange: (value: T) => void
}) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const selectedOption = options.find((option) => option.value === value)

  useEffect(() => {
    if (!isOpen) return

    function handlePointerDown(event: PointerEvent) {
      if (
        dropdownRef.current &&
        event.target instanceof Node &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  return (
    <div className="filter-select-label" ref={dropdownRef}>
      <span>{label}</span>

      <div className="custom-filter-select">
        <button
          aria-expanded={isOpen}
          aria-haspopup="menu"
          className={`custom-filter-trigger${isOpen ? ' is-open' : ''}`}
          id={id}
          onClick={() => setIsOpen((open) => !open)}
          type="button"
        >
          <span>{selectedOption?.label ?? 'Select an option'}</span>
          <svg
            aria-hidden="true"
            className="custom-filter-chevron"
            viewBox="0 0 20 20"
          >
            <path d="m5 7 5 5 5-5" />
          </svg>
        </button>

        {isOpen && (
          <div className="custom-filter-menu" role="menu">
            {options.map((option) => {
              const isSelected = option.value === value

              return (
                <button
                  aria-checked={isSelected}
                  className={`custom-filter-option${isSelected ? ' is-selected' : ''}`}
                  key={option.value}
                  onClick={() => {
                    onChange(option.value)
                    setIsOpen(false)
                  }}
                  role="menuitemradio"
                  type="button"
                >
                  <span>{option.label}</span>
                  {isSelected && (
                    <svg
                      aria-hidden="true"
                      className="custom-filter-check"
                      viewBox="0 0 20 20"
                    >
                      <path d="m4 10 4 4 8-8" />
                    </svg>
                  )}
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default function LibraryFilters({
  categories,
  ageGroups,
  filters,
  onChange,
  onClear,
}: LibraryFiltersProps) {
  const [open, setOpen] = useState(false) // phones only; it's always open on wider screens
  const activeCount =
    Number(Boolean(filters.category)) +
    filters.modalities.length +
    filters.goals.length +
    filters.ageGroups.length +
    Number(Boolean(filters.format)) +
    Number(Boolean(filters.duration)) +
    Number(Boolean(filters.difficulty)) +
    Number(Boolean(filters.playMode))

  return (
    <aside aria-label="Filter games" className={`library-sidebar${open ? ' is-open' : ''}`}>
      <button aria-expanded={open} className="filter-toggle" onClick={() => setOpen(!open)} type="button">
        Filters{activeCount > 0 ? ` (${activeCount})` : ''}
      </button>
      <div className="filter-heading-row">
        <h2>Filters</h2>
        {activeCount > 0 && (
          <span className="filter-active-count">{activeCount} active</span>
        )}
      </div>

      <CheckboxFilter<TherapeuticModality>
        group="modality"
        onToggle={(value, checked) =>
          onChange({
            ...filters,
            modalities: toggleSelection(filters.modalities, value, checked),
          })
        }
        options={THERAPEUTIC_MODALITIES}
        selected={filters.modalities}
        title="Therapeutic modality"
      />
      <div className="filter-selects">
        <SelectFilter<GameCategory | ''>
          id="filter-category"
          label="Topic"
          onChange={(category) => onChange({ ...filters, category })}
          options={[
            { value: '', label: 'All topics' },
            ...categories.map((category) => ({
              value: category,
              label: category,
            })),
          ]}
          value={filters.category}
        />
      </div>
      <CheckboxFilter<TherapeuticGoal>
        group="goal"
        onToggle={(value, checked) =>
          onChange({
            ...filters,
            goals: toggleSelection(filters.goals, value, checked),
          })
        }
        options={THERAPEUTIC_GOALS}
        selected={filters.goals}
        title="Therapeutic goals"
      />
      <CheckboxFilter<AgeGroup>
        group="age"
        onToggle={(value, checked) =>
          onChange({
            ...filters,
            ageGroups: toggleSelection(filters.ageGroups, value, checked),
          })
        }
        options={ageGroups}
        selected={filters.ageGroups}
        title="Age group"
      />

      <div className="filter-selects">
        <SelectFilter
          id="filter-format"
          label="Use format"
          onChange={(format) => onChange({ ...filters, format })}
          options={[
            { value: '', label: 'Individual or group' },
            { value: 'Individual', label: 'Individual' },
            { value: 'Group', label: 'Group' },
          ]}
          value={filters.format}
        />
        <SelectFilter
          id="filter-duration"
          label="Time"
          onChange={(duration) => onChange({ ...filters, duration })}
          options={[
            { value: '', label: 'Any duration' },
            { value: 'under-10', label: 'Under 10 minutes' },
            { value: '10-20', label: '10–20 minutes' },
            { value: 'over-20', label: 'Over 20 minutes' },
          ]}
          value={filters.duration}
        />
        <SelectFilter
          id="filter-difficulty"
          label="Difficulty level"
          onChange={(difficulty) => onChange({ ...filters, difficulty })}
          options={[
            { value: '', label: 'Any difficulty' },
            { value: 'Gentle start', label: 'Gentle start' },
            { value: 'Growing challenge', label: 'Growing challenge' },
            { value: 'Deep dive', label: 'Deep dive' },
          ]}
          value={filters.difficulty}
        />
        <SelectFilter
          id="filter-play-mode"
          label="Play style"
          onChange={(playMode) => onChange({ ...filters, playMode })}
          options={[
           { value: '', label: 'Any play style' },
            { value: 'Therapist-guided', label: 'Therapist-guided' },
            { value: 'Independent play', label: 'Independent play' },
          ]}
          value={filters.playMode}
        />
      </div>

      <button className="filter-clear-button" onClick={onClear} type="button">
        Clear all filters
      </button>
    </aside>
  )
}
