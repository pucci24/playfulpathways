// Turns Kite's activities into the library's catalog, so there's one list to keep up.
// Runs by itself before `npm run dev` and `npm run build`.
//
// Kite holds the activity (title, wording, ages, minutes, guidance). This file adds only
// what the library's filters need: goals, modalities and format. A new Kite activity
// needs a line in TAGS below; the build stops and says so if it's missing.
import { writeFileSync } from 'node:fs'
import { BANDS, WORKSHEETS, catById, sheetFor, bandsOf, bestBand } from '../public/kite/js/worksheets.js'

const M = {
  cbt: 'CBT', dbt: 'DBT', act: 'ACT', play: 'Play Therapy', mind: 'Mindfulness', mi: 'Motivational Interviewing',
  nar: 'Narrative Therapy', sol: 'Solution-Focused Therapy', sel: 'Social-Emotional Learning', psy: 'Psychoeducation',
  tra: 'Trauma-Informed Interventions', art: 'Art-based intervention', pbi: 'Play-based intervention',
}
const G = {
  name: 'Emotional identification', reg: 'Emotional regulation', anx: 'Anxiety management', dep: 'Depression', est: 'Self-esteem',
  cope: 'Coping skills', tol: 'Distress tolerance', imp: 'Impulse control', com: 'Communication', soc: 'Social skills',
  prob: 'Problem-solving', bou: 'Boundaries', loss: 'Grief and loss', ang: 'Anger management', res: 'Resilience',
  exp: 'Emotional expression', aware: 'Emotional awareness', self: 'Self-expression', relax: 'Relaxation', create: 'Creativity',
}

// id: [modalities, goals, works in a group?]
const TAGS = {
  'all-about-me': ['play sel', 'self est com', 1],
  'family-animals': ['play art nar', 'self exp com', 0],
  'feelings-check-in': ['sel psy', 'name aware', 1],
  'feelings-faces': ['sel psy', 'name aware', 1],
  'weather-report': ['mind sel', 'name aware reg', 1],
  'feelings-monster': ['play art nar', 'name exp create self', 1],
  'body-map': ['cbt psy mind', 'name aware reg', 0],
  'feelings-heart': ['art play', 'name exp aware', 1],
  'mood-week': ['cbt psy', 'aware dep', 0],
  'activity-planner': ['cbt', 'dep cope', 0],
  'thoughts-feelings-actions': ['cbt psy', 'aware anx dep', 0],
  'thought-detective': ['cbt', 'anx dep cope prob', 0],
  'helpful-unhelpful': ['cbt', 'anx dep est', 1],
  'problem-solver': ['cbt sel', 'prob cope', 1],
  'worry-monster': ['nar cbt art', 'anx exp cope', 0],
  'problem-size': ['sel cbt', 'reg prob imp', 1],
  'circles-of-control': ['cbt act', 'anx cope res', 1],
  'brave-ladder': ['cbt', 'anx res', 0],
  'worry-time': ['cbt', 'anx cope', 0],
  'anger-iceberg': ['cbt psy', 'ang aware name', 1],
  'anger-volcano': ['cbt psy', 'ang reg aware', 1],
  'turtle-time': ['sel', 'ang imp reg', 1],
  'wise-mind': ['dbt', 'reg tol imp', 0],
  stoplight: ['sel cbt', 'imp prob ang', 1],
  'opposite-action': ['dbt', 'reg tol', 0],
  'stress-bucket': ['cbt psy', 'cope anx aware', 1],
  'coping-toolbox': ['cbt psy', 'cope reg', 0],
  'coping-bingo': ['cbt sel', 'cope reg', 1],
  'five-senses': ['mind dbt tra', 'anx tol relax', 1],
  'balloon-breathing': ['mind', 'relax anx reg', 1],
  'reset-station': ['dbt mind tra', 'reg tol imp cope', 0],
  'safe-place': ['tra mind', 'relax tol cope', 0],
  'muscle-squeeze': ['mind cbt', 'relax anx', 1],
  'bedtime-plan': ['cbt psy', 'relax cope', 0],
  'sensory-likes': ['psy sel', 'reg aware cope', 0],
  'my-day': ['sel psy', 'reg cope', 0],
  friendship: ['sel', 'soc com', 1],
  'dear-man': ['dbt', 'com bou', 0],
  'i-messages': ['sel', 'com soc ang', 1],
  'my-space': ['sel psy', 'bou soc com', 1],
  'big-changes': ['nar cbt', 'loss res exp', 0],
  'two-homes': ['nar art', 'loss exp cope', 0],
  'story-bridge': ['nar play', 'res loss exp self', 1],
  remembering: ['nar art', 'loss exp', 0],
  'helping-hand': ['psy tra', 'cope com', 0],
  'safety-plan': ['tra psy', 'cope tol', 0],
  'strengths-shield': ['nar sel', 'est res', 1],
  'three-good-things': ['cbt mind', 'dep res', 1],
  'values-compass': ['act', 'est self', 0],
  'magic-wand': ['sol', 'prob self', 0],
  'kind-to-myself': ['cbt mind', 'est dep', 0],
  'my-goal': ['mi sol', 'prob res est', 0],
  'draw-guess': ['play pbi', 'exp soc create', 1],
  'talk-tower': ['play pbi', 'com soc exp', 1],
  'feelings-match': ['play pbi', 'name aware', 1],
  'kite-trail': ['play pbi sel', 'name cope com', 1],
  charades: ['play pbi', 'name exp soc', 1],
  'squiggle-game': ['play art', 'self exp create', 0],
  'free-draw': ['art play', 'self exp create relax', 1],
}
const AGES = {
  little: ['Early childhood (3–5)', 'Children (6–8)'],
  kid: ['Children (6–8)', 'Preteens (9–12)'],
  teen: ['Preteens (9–12)', 'Adolescents (13–17)'],
}
const DEEP = new Set(['brave-ladder', 'remembering', 'big-changes', 'safety-plan', 'two-homes'])
const GENTLE = new Set(['know', 'play', 'calm'])
const NAMED = { breathe: 'A breathing guide', guided: 'Timed steps to follow together', monster: 'A build-your-own monster', drawguess: 'Secret cards and a drawing board', charades: 'Secret cards to act out', tower: 'A tower of question blocks', match: 'A set of cards to pair up', trail: 'A game board with cards' }

const words = (list, from, id) => list.split(' ').map((k) => from[k] ?? stop(`${id} has an unknown tag "${k}"`))
const stop = (message) => { console.error(`Catalog: ${message}. See tools/build-catalog.mjs.`); process.exit(1) }
const parts = (blocks) => blocks.flatMap((b) => {
  if (b.blocks) return parts(b.blocks)
  if (NAMED[b.type]) return [NAMED[b.type]]
  if (b.items && b.type === 'fields') return b.items.map((i) => i.label)
  return b.label ? [b.label] : []
})

const ids = new Set(WORKSHEETS.map((w) => w.id))
for (const id of Object.keys(TAGS)) if (!ids.has(id)) stop(`"${id}" has tags but isn't in Kite any more`)

const catalog = WORKSHEETS.map((w) => {
  const tags = TAGS[w.id] ?? stop(`"${w.id}" needs tags`)
  const s = sheetFor(w, bestBand(w, 'kid'))
  const bands = bandsOf(w)
  const names = [...new Set(BANDS.filter((b) => bands.includes(b.id)).map((b) => sheetFor(w, b.id).title))]
  return {
    id: w.id, kiteId: w.id, title: s.title, emoji: s.emoji, accent: catById[w.cat].color, category: catById[w.cat].name,
    kind: w.cat === 'play' || w.id === 'feelings-monster' ? 'Game' : 'Worksheet',
    otherTitles: names.filter((n) => n !== s.title),
    shortDescription: s.intro, description: s.guide.why, approach: s.approach,
    modalities: words(tags[0], M, w.id), goals: words(tags[1], G, w.id),
    ageGroups: [...new Set(BANDS.filter((b) => bands.includes(b.id)).flatMap((b) => AGES[b.id]))],
    ages: `${Math.min(...BANDS.filter((b) => bands.includes(b.id)).map((b) => b.min))}–${Math.max(...BANDS.filter((b) => bands.includes(b.id)).map((b) => b.max))}`,
    durationMinutes: typeof s.minutes === 'number' ? s.minutes : 20,
    formats: tags[2] ? ['Individual', 'Group'] : ['Individual'],
    difficulty: DEEP.has(w.id) ? 'Deep dive' : GENTLE.has(w.cat) ? 'Gentle start' : 'Growing challenge',
    therapistInstructions: s.guide.how.split(/(?<=[.!?]) (?=[A-Z])/),
    clientInstructions: s.intro,
    contents: [...new Set(parts(s.blocks))].slice(0, 9),
  }
})
const out = new URL('../src/data/kite-catalog.json', import.meta.url)
writeFileSync(out, `${JSON.stringify(catalog, null, 1)}\n`)
console.log(`Catalog: ${catalog.length} activities from Kite`)
