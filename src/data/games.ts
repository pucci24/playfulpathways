import type { TherapeuticGame } from '../types/game'

export const sampleGames: TherapeuticGame[] = [
  {
    id: 'feelings-weather-report',
    title: 'Feelings Weather Report',
    shortDescription:
      'Use a weather map to notice, name, and talk about emotions without judging them.',
    description:
      'Players choose weather that matches how they feel, then explore what might be influencing that forecast. The activity makes room for mixed feelings and lets each person choose how much to share.',
    modalities: ['Social-Emotional Learning', 'Mindfulness', 'Psychoeducation'],
    goals: ['Emotional identification', 'Emotional regulation', 'Communication'],
    ageGroups: ['Children (6–8)', 'Preteens (9–12)', 'Adolescents (13–17)'],
    durationMinutes: 10,
    formats: ['Individual', 'Group'],
    difficulty: 'Gentle start',
    playMode: 'Therapist-guided',
    skills: ['emotion naming', 'body cues', 'self-awareness', 'check-in'],
    therapistInstructions: [
      'Invite the player to choose a weather symbol or make up their own.',
      'Ask what they notice in their body or surroundings, without requiring an explanation.',
      'Reflect their words and offer a pass option at each step.',
    ],
    clientInstructions:
      'Choose a weather symbol for your character. You can share as much or as little as you like.',
    thumbnailLabel: 'A gentle cloud with small raindrops',
    activityContent:
      'Step 1: Choose a weather symbol. Step 2: Notice what might be shaping the forecast. Step 3: Choose one small thing that could make the day feel easier.',
    previewType: 'weather-check-in',
    status: 'approved',
    createdAt: '2026-10-12T10:00:00.000Z',
    lastUpdated: '2026-12-08T15:20:00.000Z',
  },
  {
    id: 'thought-detective',
    title: 'The Thought Detective',
    shortDescription:
      'Follow a situation, a thought, and the evidence to find a more balanced perspective.',
    description:
      'A guided thought-mapping activity that helps players separate what happened from the story their mind tells about it. Players can keep their example fictional or choose a low-stakes everyday situation.',
    modalities: ['CBT', 'Psychoeducation'],
    goals: [
      'Anxiety management',
      'Depression',
      'Coping skills',
      'Problem-solving',
      'Self-esteem',
    ],
    ageGroups: [
      'Preteens (9–12)',
      'Adolescents (13–17)',
      'Young adults (18–24)',
      'Adults (25+)',
    ],
    durationMinutes: 15,
    formats: ['Individual', 'Group'],
    difficulty: 'Growing challenge',
    playMode: 'Therapist-guided',
    skills: ['thoughts and feelings', 'perspective-taking', 'evidence-checking'],
    therapistInstructions: [
      'Choose a neutral or low-intensity example together; players may pass or use a fictional character.',
      'Map the situation, first thought, feeling, and available evidence.',
      'Invite a balanced alternative, rather than forcing a positive interpretation.',
    ],
    clientInstructions:
      'Help a fictional character look at a tricky moment from more than one angle.',
    thumbnailLabel: 'Three connected thought-path stepping stones',
    activityContent:
      'Choose a fictional situation. Name one thought the character might have. Collect clues for and against that thought. Come up with another possibility the character could consider.',
    previewType: 'thought-path',
    status: 'pending-review',
    createdAt: '2026-11-02T10:00:00.000Z',
    lastUpdated: '2026-12-09T14:10:00.000Z',
  },
  {
    id: 'reset-station',
    title: 'Reset Station',
    shortDescription:
      'Build a personal menu of grounding choices for moments that feel like too much.',
    description:
      'Players explore a set of simple pause-and-notice options and choose which ones feel comfortable. It is designed to support choice and agency: no one has to close their eyes, focus on their body, or use a particular strategy.',
    modalities: [
      'DBT',
      'Mindfulness',
      'Trauma-Informed Interventions',
      'Psychoeducation',
    ],
    goals: [
      'Emotional regulation',
      'Distress tolerance',
      'Impulse control',
      'Anger management',
      'Coping skills',
    ],
    ageGroups: [
      'Children (6–8)',
      'Preteens (9–12)',
      'Adolescents (13–17)',
      'Young adults (18–24)',
      'Adults (25+)',
    ],
    durationMinutes: 8,
    formats: ['Individual'],
    difficulty: 'Gentle start',
    playMode: 'Therapist-guided',
    skills: ['grounding', 'self-soothing', 'choice-making', 'pause'],
    therapistInstructions: [
      'Preview each option and invite the player to select, adapt, or skip it.',
      'Keep the activity collaborative; stop or switch options if anything feels uncomfortable.',
      'Ask which choice they might want to remember, without asking them to commit to using it.',
    ],
    clientInstructions:
      'Explore a few gentle pause ideas. You can choose one, change it, or skip it.',
    thumbnailLabel: 'A cloud and two calming raindrops',
    activityContent:
      'Look through the pause options. Pick one that feels comfortable, or make up your own. Try it briefly, then decide whether you would keep, change, or skip it.',
    previewType: 'weather-check-in',
    status: 'draft',
    createdAt: '2026-11-20T10:00:00.000Z',
    lastUpdated: '2026-12-06T09:30:00.000Z',
  },
  {
    id: 'values-compass',
    title: 'Values Compass',
    shortDescription:
      'Choose what matters and turn it into one small, personally meaningful next step.',
    description:
      'A reflective activity for exploring values across different parts of life. Players choose their own direction and pace, then identify a realistic action that fits what matters to them.',
    modalities: ['ACT', 'Motivational Interviewing', 'Solution-Focused Therapy'],
    goals: [
      'Resilience',
      'Self-esteem',
      'Problem-solving',
      'Communication',
      'Depression',
    ],
    ageGroups: [
      'Adolescents (13–17)',
      'Young adults (18–24)',
      'Adults (25+)',
    ],
    durationMinutes: 20,
    formats: ['Individual'],
    difficulty: 'Growing challenge',
    playMode: 'Therapist-guided',
    skills: ['values clarification', 'goal-setting', 'choice', 'reflection'],
    therapistInstructions: [
      'Offer several life areas as prompts, while leaving room for the player to add their own.',
      'Use open questions and avoid ranking or prescribing their values.',
      'Help scale a chosen action until it feels specific and doable to the player.',
    ],
    clientInstructions:
      'Choose something that matters to your character and imagine one small next step.',
    thumbnailLabel: 'A small garden with a growing plant',
    activityContent:
      'Choose a value card or add your own. Pick a life area where it matters. Plan one small action that could express that value this week.',
    previewType: 'values-garden',
    status: 'approved',
    createdAt: '2026-10-29T10:00:00.000Z',
    lastUpdated: '2026-12-05T11:00:00.000Z',
  },
  {
    id: 'story-bridge',
    title: 'The Story Bridge',
    shortDescription:
      'Create a character and explore the strengths, helpers, and hopes in their story.',
    description:
      'Players invent a character facing a change or challenge and build a story about what helps them along the way. Fictional characters offer distance and choice; players decide whether to connect the story to their own lives.',
    modalities: ['Narrative Therapy', 'Play Therapy', 'Social-Emotional Learning'],
    goals: [
      'Grief and loss',
      'Resilience',
      'Self-esteem',
      'Emotional identification',
    ],
    ageGroups: [
      'Children (6–8)',
      'Preteens (9–12)',
      'Adolescents (13–17)',
      'Adults (25+)',
    ],
    durationMinutes: 20,
    formats: ['Individual', 'Group'],
    difficulty: 'Gentle start',
    playMode: 'Therapist-guided',
    skills: ['storytelling', 'strengths-spotting', 'meaning-making', 'hope'],
    therapistInstructions: [
      'Let the player choose the character, setting, and kind of challenge.',
      'Ask what the character already knows, what support they want, and what they would like next.',
      'Avoid interpreting the story for the player; let them decide what, if anything, it means.',
    ],
    clientInstructions:
      'Create a character and decide what happens in their story. You are the storyteller.',
    thumbnailLabel: 'A storybook path with a bridge',
    activityContent:
      'Create a character. Choose a change they are facing. Add a helper, a strength, and one possible next chapter. You decide whether the story connects to real life.',
    previewType: 'values-garden',
    status: 'pending-review',
    createdAt: '2026-11-08T10:00:00.000Z',
    lastUpdated: '2026-12-03T13:45:00.000Z',
  },
  {
    id: 'boundary-garden',
    title: 'The Boundary Garden',
    shortDescription:
      'Practice noticing preferences and choosing kind, clear words for everyday boundaries.',
    description:
      'Players tend an imaginary garden by deciding what they want to welcome, limit, or keep private. Optional scenario cards offer low-pressure communication practice and room to try different responses.',
    modalities: ['Play Therapy', 'CBT', 'Social-Emotional Learning'],
    goals: [
      'Boundaries',
      'Communication',
      'Social skills',
      'Problem-solving',
      'Self-esteem',
    ],
    ageGroups: [
      'Preteens (9–12)',
      'Adolescents (13–17)',
      'Young adults (18–24)',
      'Adults (25+)',
    ],
    durationMinutes: 15,
    formats: ['Individual', 'Group'],
    difficulty: 'Growing challenge',
    playMode: 'Therapist-guided',
    skills: ['assertive communication', 'preferences', 'role-play', 'consent'],
    therapistInstructions: [
      'Let players choose a fictional or everyday scenario with a comfortable level of difficulty.',
      'Model more than one respectful way to express a limit or preference.',
      'Emphasize that people can change their minds and that safety takes priority over completing a scenario.',
    ],
    clientInstructions:
      'Imagine a garden with things you want to welcome, limit, or keep private.',
    thumbnailLabel: 'A leafy garden with a small boundary path',
    activityContent:
      'Choose what your character would like to welcome into their garden. Pick something they want to keep private. Practice one kind, clear sentence they could use.',
    previewType: 'values-garden',
    status: 'archived',
    createdAt: '2026-10-04T10:00:00.000Z',
    lastUpdated: '2026-11-28T16:30:00.000Z',
  },
  {
    id: 'coping-backpack',
    title: 'The Coping Backpack',
    shortDescription:
      'Collect a flexible set of coping ideas for different situations and energy levels.',
    description:
      'Players sort strategy cards into “might help,” “not for me,” and “maybe later.” The goal is to notice options and personal preferences, not to find one perfect coping skill.',
    modalities: ['DBT', 'Mindfulness', 'Psychoeducation'],
    goals: [
      'Coping skills',
      'Anxiety management',
      'Emotional regulation',
      'Distress tolerance',
    ],
    ageGroups: [
      'Early childhood (3–5)',
      'Children (6–8)',
      'Preteens (9–12)',
      'Adolescents (13–17)',
      'Young adults (18–24)',
      'Adults (25+)',
    ],
    durationMinutes: 10,
    formats: ['Individual', 'Group'],
    difficulty: 'Gentle start',
    playMode: 'Independent play',
    skills: ['self-awareness', 'coping choices', 'flexibility', 'self-advocacy'],
    therapistInstructions: [
      'For younger players, review cards together and use simple picture or word choices.',
      'Allow players to reject any option without needing to explain why.',
      'Check whether a chosen idea is safe and appropriate for the current setting.',
    ],
    clientInstructions:
      'Collect a few ideas your character might use when they want a little support.',
    thumbnailLabel: 'A colorful backpack with helpful idea cards',
    activityContent:
      'Sort the idea cards into “might help,” “not for me,” and “maybe later.” Pick one idea your character would like to remember. You can change your mind.',
    previewType: 'weather-check-in',
    status: 'approved',
    createdAt: '2026-10-14T10:00:00.000Z',
    lastUpdated: '2026-12-09T08:25:00.000Z',
  },
  {
    id: 'small-steps-trail',
    title: 'The Small Steps Trail',
    shortDescription:
      'Break a hoped-for change into manageable steps and notice what support could help.',
    description:
      'Players pick a goal that matters to them, sketch a trail of small steps, and consider likely bumps in the path. They can revise the destination or choose a smaller first step at any time.',
    modalities: [
      'Solution-Focused Therapy',
      'CBT',
      'Motivational Interviewing',
      'ACT',
    ],
    goals: [
      'Resilience',
      'Problem-solving',
      'Self-esteem',
      'Coping skills',
      'Depression',
    ],
    ageGroups: [
      'Adolescents (13–17)',
      'Young adults (18–24)',
      'Adults (25+)',
    ],
    durationMinutes: 25,
    formats: ['Individual', 'Group'],
    difficulty: 'Deep dive',
    playMode: 'Therapist-guided',
    skills: ['goal-setting', 'planning', 'strengths-spotting', 'help-seeking'],
    therapistInstructions: [
      'Ask permission before helping to break the player’s goal into smaller steps.',
      'Explore exceptions, resources, and supports while keeping the player in charge of the plan.',
      'Treat changing the goal or pausing as valid choices, not as failure.',
    ],
    clientInstructions:
      'Help your character choose a destination and make a trail of small steps.',
    thumbnailLabel: 'A path winding toward a sunny hill',
    activityContent:
      'Choose a goal for your character. Draw or name a small first step. Add one helper or resource they might use. Change the destination whenever you like.',
    previewType: 'thought-path',
    status: 'draft',
    createdAt: '2026-11-25T10:00:00.000Z',
    lastUpdated: '2026-12-10T12:15:00.000Z',
  },
  {
    id: 'creative-drawing-studio',
    title: 'Creative Drawing Studio',
    shortDescription:
      'Explore marks, colors, shapes, and textures in an open-ended digital studio.',
    description:
      'A flexible art-based activity where players can draw, experiment with tools, or simply explore color and movement. There is no model to copy and no single right result; players choose what their artwork means and whether they want to share it.',
    modalities: ['Art-based intervention', 'Mindfulness', 'Play Therapy'],
    goals: [
      'Emotional expression',
      'Self-expression',
      'Relaxation',
      'Creativity',
      'Emotional regulation',
    ],
    ageGroups: [
      'Early childhood (3–5)',
      'Children (6–8)',
      'Preteens (9–12)',
      'Adolescents (13–17)',
      'Young adults (18–24)',
      'Adults (25+)',
    ],
    durationMinutes: 20,
    formats: ['Individual', 'Group'],
    difficulty: 'Gentle start',
    playMode: 'Therapist-guided',
    skills: ['art-making', 'self-expression', 'sensory exploration', 'choice'],
    therapistInstructions: [
      'Invite the player to explore tools and materials without prescribing a subject or outcome.',
      'Let the player decide whether they want to describe, keep, change, or share their artwork.',
      'Avoid assigning meaning to colors, marks, or images; ask permission before offering reflections.',
    ],
    clientInstructions:
      'Choose a tool and color and make anything you like. You can draw, explore marks, or just experiment—there is no right picture.',
    thumbnailLabel: 'A colorful open drawing canvas with a paintbrush',
    activityContent:
      'Choose a drawing tool, adjust its thickness, and explore colors, shapes, and stickers. You can undo, redo, clear the canvas, or download your picture at any time.',
    previewType: 'creative-drawing',
    category: 'Creative and Art-Based Games',
    experience: 'drawing-studio',
    status: 'approved',
    createdAt: '2026-12-10T20:01:00.000Z',
    lastUpdated: '2026-12-10T20:01:00.000Z',
  },
  {
    id: 'build-a-feelings-monster',
    title: 'Build a Feelings Monster',
    shortDescription:
      'Invent a one-of-a-kind character by mixing and matching shapes, features, and details.',
    description:
      'A playful character-building activity that supports open-ended exploration of feelings and self-expression. Players choose every feature and decide for themselves what their monster represents. No color or body part has a fixed emotional meaning.',
    modalities: ['Play-based intervention', 'Play Therapy', 'Art-based intervention'],
    goals: [
      'Emotional identification',
      'Emotional expression',
      'Emotional awareness',
      'Self-expression',
      'Creativity',
    ],
    ageGroups: [
      'Early childhood (3–5)',
      'Children (6–8)',
      'Preteens (9–12)',
      'Adolescents (13–17)',
      'Young adults (18–24)',
      'Adults (25+)',
    ],
    durationMinutes: 20,
    formats: ['Individual', 'Group'],
    difficulty: 'Gentle start',
    playMode: 'Therapist-guided',
    skills: ['character creation', 'emotion naming', 'imagination', 'choice'],
    therapistInstructions: [
      'Let the player choose features and meanings; do not interpret a color or feature for them.',
      'Offer the optional prompts only if they fit the player and the moment; passing is always okay.',
      'Support imaginative distance by allowing the monster to represent a made-up character or feeling.',
    ],
    clientInstructions:
      'Choose parts to build a monster that is yours. You decide what it looks like and what it means.',
    thumbnailLabel: 'A friendly customizable monster with mix-and-match features',
    activityContent:
      'Choose a body, colors, face, limbs, and details. Try a surprise combination, undo a change, or start over. Optional reflection prompts are there if you want them.',
    previewType: 'feelings-monster',
    category: 'Creative and Art-Based Games',
    experience: 'feelings-monster',
    status: 'approved',
    createdAt: '2026-12-10T20:01:00.000Z',
    lastUpdated: '2026-12-10T20:01:00.000Z',
  },
  {
    id: 'emotion-explorer',
    title: 'Emotion Explorer',
    shortDescription:
      'Explore gentle emotion-themed zones with a customizable creature, collecting calm essence and discovering peaceful places.',
    description:
      'A Phaser-based exploratory game where players customize a creature, visit emotion-themed zones, and work through supportive vignettes. There are no timers, no fail states, and no punishment — only gentle exploration at the player\u2019s own pace.',
    modalities: ['Play Therapy', 'Social-Emotional Learning', 'Mindfulness'],
    goals: ['Emotional identification', 'Emotional awareness', 'Emotional regulation', 'Self-expression'],
    ageGroups: ['Early childhood (3–5)', 'Children (6–8)', 'Preteens (9–12)', 'Adolescents (13–17)'],
    durationMinutes: 15,
    formats: ['Individual'],
    difficulty: 'Gentle start',
    playMode: 'Independent play',
    skills: ['emotion naming', 'self-awareness', 'choice-making', 'creature customization'],
    therapistInstructions: [
      'Let the player choose zones and explore at their own pace.',
      'Use the creature customization as a conversation starter about feelings.',
      'Offer to pause and discuss after each situation, but never require it.',
    ],
    clientInstructions:
      'Customize your creature, then explore the zones. Tap the feeling stone to start a quiet moment.',
    thumbnailLabel: 'A gentle creature in a calm garden',
    activityContent:
      'Customize your creature. Visit emotion-themed zones from the hub. Tap the feeling stone in each zone to explore a gentle vignette. Collect calm essence and unlock creature parts as you go.',
    previewType: 'emotion-explorer',
    category: 'Creative and Art-Based Games',
    experience: 'emotion-explorer',
    status: 'draft',
    createdAt: '2026-12-11T09:00:00.000Z',
    lastUpdated: '2026-12-11T09:00:00.000Z',
  },
]

export const DEMO_ONLY_NOTICE =
  'All included games are fictional. Status labels demonstrate the workflow and do not indicate clinical review or approval for actual client use.'
