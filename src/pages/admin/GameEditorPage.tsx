import { useState, type FormEvent } from 'react'
import {
  AGE_GROUPS,
  DIFFICULTY_LEVELS,
  GAME_CATEGORIES,
  GAME_FORMATS,
  PLAY_MODES,
  PREVIEW_TYPES,
  THERAPEUTIC_GOALS,
  THERAPEUTIC_MODALITIES,
  type AgeGroup,
  type Difficulty,
  type GameFormat,
  type GameCategory,
  type PlayMode,
  type PreviewType,
  type TherapeuticGame,
  type TherapeuticGoal,
  type TherapeuticModality,
} from '../../types/game'

interface GameFormValues {
  category: GameCategory
  title: string
  shortDescription: string
  description: string
  modalities: TherapeuticModality[]
  goals: TherapeuticGoal[]
  ageGroups: AgeGroup[]
  durationMinutes: number
  formats: GameFormat[]
  difficulty: Difficulty
  playMode: PlayMode
  therapistInstructions: string
  clientInstructions: string
  thumbnailLabel: string
  activityContent: string
  previewType: PreviewType
  skills: string
}

function formValues(game?: TherapeuticGame): GameFormValues {
  if (!game) {
    return {
      category: 'Therapeutic Activities',
      title: '',
      shortDescription: '',
      description: '',
      modalities: [],
      goals: [],
      ageGroups: [],
      durationMinutes: 10,
      formats: ['Individual'],
      difficulty: 'Gentle start',
      playMode: 'Therapist-guided',
      therapistInstructions: '',
      clientInstructions: '',
      thumbnailLabel: '',
      activityContent: '',
      previewType: 'weather-check-in',
      skills: '',
    }
  }

  return {
    category: game.category ?? 'Therapeutic Activities',
    title: game.title,
    shortDescription: game.shortDescription,
    description: game.description,
    modalities: [...game.modalities],
    goals: [...game.goals],
    ageGroups: [...game.ageGroups],
    durationMinutes: game.durationMinutes,
    formats: [...game.formats],
    difficulty: game.difficulty,
    playMode: game.playMode,
    therapistInstructions: game.therapistInstructions.join('\n'),
    clientInstructions: game.clientInstructions,
    thumbnailLabel: game.thumbnailLabel,
    activityContent: game.activityContent,
    previewType: game.previewType,
    skills: game.skills.join(', '),
  }
}

function toggleChoice<T extends string>(
  selected: T[],
  choice: T,
  checked: boolean,
) {
  return checked
    ? [...selected, choice]
    : selected.filter((item) => item !== choice)
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function parseLines(value: string) {
  return value
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter(Boolean)
}

function ChoiceField<T extends string>({
  label,
  name,
  options,
  selected,
  onChange,
}: {
  label: string
  name: string
  options: readonly T[]
  selected: T[]
  onChange: (choice: T, checked: boolean) => void
}) {
  return (
    <fieldset className="editor-choice-field">
      <legend>{label}</legend>
      <div className="editor-choice-grid">
        {options.map((option) => {
          const id = `${name}-${option.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
          return (
            <label className="editor-choice" htmlFor={id} key={option}>
              <input
                checked={selected.includes(option)}
                id={id}
                onChange={(event) =>
                  onChange(option, event.currentTarget.checked)
                }
                type="checkbox"
              />
              <span>{option}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

export default function GameEditorPage({
  existingGame,
  onSave,
}: {
  existingGame?: TherapeuticGame
  onSave: (game: TherapeuticGame) => void
}) {
  const [values, setValues] = useState(() => formValues(existingGame))
  const [errors, setErrors] = useState<string[]>([])

  const submitForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const newErrors: string[] = []
    if (!values.title.trim()) newErrors.push('Enter a game title.')
    if (!values.shortDescription.trim()) {
      newErrors.push('Enter a short description.')
    }
    if (!values.description.trim()) {
      newErrors.push('Enter a full description.')
    }
    if (values.modalities.length === 0) {
      newErrors.push('Choose at least one therapeutic modality.')
    }
    if (values.goals.length === 0) {
      newErrors.push('Choose at least one therapeutic goal.')
    }
    if (values.ageGroups.length === 0) {
      newErrors.push('Choose at least one age group.')
    }
    if (values.formats.length === 0) {
      newErrors.push('Choose Individual, Group, or both.')
    }
    if (!Number.isFinite(values.durationMinutes) || values.durationMinutes < 1) {
      newErrors.push('Game duration must be at least one minute.')
    }
    if (parseLines(values.therapistInstructions).length === 0) {
      newErrors.push('Add at least one therapist instruction.')
    }
    if (!values.clientInstructions.trim()) {
      newErrors.push('Add client instructions.')
    }
    if (!values.thumbnailLabel.trim()) {
      newErrors.push('Describe the thumbnail placeholder.')
    }
    if (!values.activityContent.trim()) {
      newErrors.push('Add the game content or interactive activity.')
    }
    if (newErrors.length > 0) {
      setErrors(newErrors)
      return
    }

    const now = new Date().toISOString()
    const game: TherapeuticGame = {
      id:
        existingGame?.id ??
        `${slugify(values.title) || 'new-game'}-${Date.now().toString(36)}`,
      title: values.title.trim(),
      shortDescription: values.shortDescription.trim(),
      description: values.description.trim(),
      modalities: values.modalities,
      goals: values.goals,
      ageGroups: values.ageGroups,
      durationMinutes: values.durationMinutes,
      formats: values.formats,
      difficulty: values.difficulty,
      playMode: values.playMode,
      skills: parseLines(values.skills),
      therapistInstructions: parseLines(values.therapistInstructions),
      clientInstructions: values.clientInstructions.trim(),
      thumbnailLabel: values.thumbnailLabel.trim(),
      activityContent: values.activityContent.trim(),
      previewType: values.previewType,
      category: values.category,
      experience: existingGame?.experience,
      status: 'draft',
      createdAt: existingGame?.createdAt ?? now,
      lastUpdated: now,
    }
    onSave(game)
  }

  return (
    <div className="admin-page admin-editor-page">
      <div className="admin-page-heading pp-page-hero">
        <div>
          <p className="admin-eyebrow">Game builder · Draft</p>
          <h1>{existingGame ? 'Edit game' : 'Create a game'}</h1>
          <p>
            Add the activity details. You can review it before submitting it for
            approval.
          </p>
        </div>
        <a className="admin-secondary-button" href="#admin/library">
          Cancel
        </a>
      </div>

      <div className="admin-editor-notice" role="note">
        <strong>Prototype record.</strong> Changes are saved in this browser
        only. Saving creates or returns the game to Draft; it will not publish
        to therapists.
      </div>

      {existingGame && (
        <div className="admin-workflow-note">
          <span aria-hidden="true">✦</span>
          <p>
            Editing any game returns it to Draft so the updated content must go
            through review again.
          </p>
        </div>
      )}

      {errors.length > 0 && (
        <div className="admin-form-errors" role="alert">
          <strong>Check these fields:</strong>
          <ul>
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      <form className="admin-game-form" onSubmit={submitForm}>
        <section className="admin-form-section">
          <div className="admin-form-section-heading">
            <span>01</span>
            <div>
              <h2>Game basics</h2>
              <p>Give the activity a clear name and description.</p>
            </div>
          </div>
          <div className="admin-form-grid">
            <label className="admin-field admin-field-full">
              <span>Game title *</span>
              <input
                maxLength={120}
                onChange={(event) =>
                  setValues({ ...values, title: event.currentTarget.value })
                }
                required
                value={values.title}
              />
            </label>
            <label className="admin-field admin-field-full">
              <span>Short description *</span>
              <textarea
                maxLength={300}
                onChange={(event) =>
                  setValues({
                    ...values,
                    shortDescription: event.currentTarget.value,
                  })
                }
                required
                rows={2}
                value={values.shortDescription}
              />
            </label>
            <label className="admin-field admin-field-full">
              <span>Full description *</span>
              <textarea
                onChange={(event) =>
                  setValues({ ...values, description: event.currentTarget.value })
                }
                required
                rows={4}
                value={values.description}
              />
            </label>
            <label className="admin-field">
              <span>Game category *</span>
              <select
                onChange={(event) => {
                  const category = GAME_CATEGORIES.find(
                    (item) => item === event.currentTarget.value,
                  )
                  if (category) setValues({ ...values, category })
                }}
                value={values.category}
              >
                {GAME_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <section className="admin-form-section">
          <div className="admin-form-section-heading">
            <span>02</span>
            <div>
              <h2>Therapeutic focus</h2>
              <p>Select every modality, goal, and age group that applies.</p>
            </div>
          </div>
          <ChoiceField<TherapeuticModality>
            label="Therapeutic modality *"
            name="modality"
            onChange={(choice, checked) =>
              setValues({
                ...values,
                modalities: toggleChoice(values.modalities, choice, checked),
              })
            }
            options={THERAPEUTIC_MODALITIES}
            selected={values.modalities}
          />
          <ChoiceField<TherapeuticGoal>
            label="Therapeutic goals *"
            name="goal"
            onChange={(choice, checked) =>
              setValues({
                ...values,
                goals: toggleChoice(values.goals, choice, checked),
              })
            }
            options={THERAPEUTIC_GOALS}
            selected={values.goals}
          />
          <ChoiceField<AgeGroup>
            label="Target age groups *"
            name="age"
            onChange={(choice, checked) =>
              setValues({
                ...values,
                ageGroups: toggleChoice(values.ageGroups, choice, checked),
              })
            }
            options={AGE_GROUPS}
            selected={values.ageGroups}
          />
        </section>

        <section className="admin-form-section">
          <div className="admin-form-section-heading">
            <span>03</span>
            <div>
              <h2>How it works</h2>
              <p>Set expectations for the activity and how it is played.</p>
            </div>
          </div>
          <div className="admin-form-grid">
            <label className="admin-field">
              <span>Estimated duration (minutes) *</span>
              <input
                min={1}
                onChange={(event) =>
                  setValues({
                    ...values,
                    durationMinutes: Number(event.currentTarget.value),
                  })
                }
                required
                type="number"
                value={values.durationMinutes}
              />
            </label>
            <label className="admin-field">
              <span>Difficulty level *</span>
              <select
                onChange={(event) => {
                  const difficulty = DIFFICULTY_LEVELS.find(
                    (item) => item === event.currentTarget.value,
                  )
                  if (difficulty) setValues({ ...values, difficulty })
                }}
                value={values.difficulty}
              >
                {DIFFICULTY_LEVELS.map((difficulty) => (
                  <option key={difficulty}>{difficulty}</option>
                ))}
              </select>
            </label>
            <label className="admin-field">
              <span>Play style *</span>
              <select
                onChange={(event) => {
                  const playMode = PLAY_MODES.find(
                    (item) => item === event.currentTarget.value,
                  )
                  if (playMode) setValues({ ...values, playMode })
                }}
                value={values.playMode}
              >
                {PLAY_MODES.map((playMode) => (
                  <option key={playMode}>{playMode}</option>
                ))}
              </select>
            </label>
            <fieldset className="editor-choice-field format-field">
              <legend>Activity format *</legend>
              <div className="editor-choice-grid">
                {GAME_FORMATS.map((format) => (
                  <label className="editor-choice" key={format}>
                    <input
                      checked={values.formats.includes(format)}
                      onChange={(event) =>
                        setValues({
                          ...values,
                          formats: toggleChoice(
                            values.formats,
                            format,
                            event.currentTarget.checked,
                          ),
                        })
                      }
                      type="checkbox"
                    />
                    <span>{format}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="admin-field admin-field-full">
              <span>Therapist instructions *</span>
              <textarea
                onChange={(event) =>
                  setValues({
                    ...values,
                    therapistInstructions: event.currentTarget.value,
                  })
                }
                placeholder="Add one step per line."
                required
                rows={4}
                value={values.therapistInstructions}
              />
            </label>
            <label className="admin-field admin-field-full">
              <span>Client instructions *</span>
              <textarea
                onChange={(event) =>
                  setValues({
                    ...values,
                    clientInstructions: event.currentTarget.value,
                  })
                }
                required
                rows={3}
                value={values.clientInstructions}
              />
            </label>
            <label className="admin-field admin-field-full">
              <span>Game content or interactive activity *</span>
              <textarea
                onChange={(event) =>
                  setValues({
                    ...values,
                    activityContent: event.currentTarget.value,
                  })
                }
                required
                rows={6}
                value={values.activityContent}
              />
            </label>
            <label className="admin-field admin-field-full">
              <span>Skills and search keywords</span>
              <textarea
                onChange={(event) =>
                  setValues({ ...values, skills: event.currentTarget.value })
                }
                placeholder="For example: reflection, emotion naming, turn-taking"
                rows={2}
                value={values.skills}
              />
              <small>Separate keywords with commas or new lines.</small>
            </label>
          </div>
        </section>

        <section className="admin-form-section">
          <div className="admin-form-section-heading">
            <span>04</span>
            <div>
              <h2>Visual preview</h2>
              <p>Choose an illustration style and add an image description.</p>
            </div>
          </div>
          <div className="admin-form-grid">
            <label className="admin-field">
              <span>Thumbnail illustration *</span>
              <select
                onChange={(event) => {
                  const previewType = PREVIEW_TYPES.find(
                    (item) => item === event.currentTarget.value,
                  )
                  if (previewType) setValues({ ...values, previewType })
                }}
                value={values.previewType}
              >
                {PREVIEW_TYPES.map((previewType) => (
                  <option key={previewType} value={previewType}>
                    {previewType === 'weather-check-in'
                      ? 'Cloud and weather'
                      : previewType === 'thought-path'
                        ? 'Thought path'
                          : previewType === 'values-garden'
                            ? 'Growing garden'
                            : previewType === 'creative-drawing'
                              ? 'Creative drawing'
                              : 'Feelings monster'}
                  </option>
                ))}
              </select>
            </label>
            <label className="admin-field">
              <span>Thumbnail / image description *</span>
              <input
                onChange={(event) =>
                  setValues({
                    ...values,
                    thumbnailLabel: event.currentTarget.value,
                  })
                }
                required
                value={values.thumbnailLabel}
              />
            </label>
            <p className="admin-form-help admin-field-full">
              Image upload is not included in this local prototype; the selected
              illustration is used as a safe placeholder.
            </p>
          </div>
        </section>

        <div className="admin-form-footer">
          <a className="admin-secondary-button" href="#admin/library">
            Cancel
          </a>
          <button className="admin-primary-button" type="submit">
            Save as Draft
          </button>
        </div>
      </form>
    </div>
  )
}
