import type { Ref } from 'react'
import type { MonsterDesign } from './monsterDesign'

const BODY_PATHS = {
  round:
    'M176 154c9-30 37-49 73-47 34-32 84-10 91 28 45 14 63 58 38 94 18 42 3 84-34 105-8 43-39 65-82 59-42 17-92-4-95-47-39-22-47-65-25-99-17-35-5-76 34-93Z',
  tall:
    'M194 112c22-20 66-21 91-1 35-6 69 14 75 49 26 26 30 66 8 95 20 47-2 91-39 103-13 39-48 59-87 48-38 12-73-10-79-48-39-21-46-64-23-98-15-41 0-80 32-94 1-23 8-42 22-54Z',
  cloud:
    'M174 193c-34-24-25-68 14-77-4-38 38-59 67-35 22-36 74-24 78 17 42-4 60 41 36 70 35 24 30 66-4 86 13 40-19 73-56 67-25 34-72 28-86-8-43 2-65-39-49-69-27-6-38-33-28-51 8-14 16-20 28-20Z',
  angular:
    'M260 103 330 138 375 198 365 276 345 341 289 388 230 386 175 350 145 284 151 206 189 144Z',
} as const

function Tail({ design }: { design: MonsterDesign }) {
  if (design.tail === 'none') return null
  const path =
    design.tail === 'curly'
      ? 'M365 330c39 10 54 35 39 57-10 14-31 10-29-4 1-8 11-11 16-5'
      : design.tail === 'striped'
        ? 'M367 329c46 7 59 31 52 52-5 15-24 20-34 10'
        : 'M367 329c45 13 54 39 37 61'

  return (
    <g fill="none" stroke={design.bodyColor} strokeLinecap="round" strokeWidth="19">
      <path d={path} />
      {design.tail === 'spade' && (
        <path d="m402 380 20-4 10 14-10 14-20-4Z" fill={design.bodyColor} stroke="#465b50" strokeWidth="3" />
      )}
      {design.tail === 'star' && (
        <path d="m409 372 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2Z" fill="#E4C16C" stroke="#465b50" strokeWidth="3" />
      )}
      {design.tail === 'striped' && (
        <path d="m405 356 11 4m-5 17 11 4" stroke="#fffdf8" strokeWidth="5" />
      )}
    </g>
  )
}

function Wings({ design }: { design: MonsterDesign }) {
  if (design.wings === 'none') return null
  const feather = design.wings === 'feather'
  const tiny = design.wings === 'tiny'
  return (
    <g fill={feather ? '#F0D98A' : design.bodyColor} stroke="#465b50" strokeLinejoin="round" strokeWidth="3">
      <path
        d={
          feather
            ? 'M171 251c-40-35-60-29-60-4 0 10 12 16 24 14-21 13-22 32-9 39 15 8 29-2 40-16m183-33c40-35 60-29 60-4 0 10-12 16-24 14 21 13 22 32 9 39-15 8-29-2-40-16'
            : tiny
              ? 'M170 264c-25-31-45-24-39-7 4 11 17 18 29 24-19 3-20 20-6 24 16 5 29-7 39-19m167-22c25-31 45-24 39-7-4 11-17 18-29 24 19 3 20 20 6 24-16 5-29-7-39-19'
              : 'M171 264c-37-48-59-38-49-14 6 14 22 23 37 31-23 6-24 28-7 33 19 6 35-11 47-27m159-23c37-48 59-38 49-14-6 14-22 23-37 31 23 6 24 28 7 33-19 6-35-11-47-27'
        }
      />
      {feather && (
        <>
          <path d="m130 247 30 28m-25 8 27 9m228-45-30 28m25 8-27 9" fill="none" stroke="#9D805C" />
        </>
      )}
    </g>
  )
}

function Arms({ design }: { design: MonsterDesign }) {
  if (design.arms === 'none') return null
  if (design.arms === 'tentacles') {
    return (
      <g fill="none" stroke={design.bodyColor} strokeLinecap="round" strokeWidth="14">
        <path d="M174 289c-33 10-44 24-39 43m39-27c-32 17-31 32-23 43m202-59c33 10 44 24 39 43m-39-27c32 17 31 32 23 43" />
      </g>
    )
  }
  const isLong = design.arms === 'long'
  return (
    <g fill="none" stroke={design.bodyColor} strokeLinecap="round" strokeWidth={isLong ? 18 : 23}>
      <path d={isLong ? 'M174 284c-38 24-42 52-30 72' : 'M177 292c-26 13-31 29-20 42'} />
      <path d={isLong ? 'M346 284c38 24 42 52 30 72' : 'M343 292c26 13 31 29 20 42'} />
      {design.arms === 'fluffy' && (
        <g fill="#fffdf8" stroke="#465b50" strokeWidth="2">
          <circle cx="157" cy="337" r="10" />
          <circle cx="369" cy="337" r="10" />
        </g>
      )}
      {design.arms !== 'fluffy' && (
        <g fill={design.bodyColor} stroke="#465b50" strokeWidth="2">
          <circle cx={isLong ? 144 : 157} cy={isLong ? 356 : 334} r="11" />
          <circle cx={isLong ? 376 : 363} cy={isLong ? 356 : 334} r="11" />
          <path d="M143 336v-8m8 7v-8m202 8v-8m8 9v-8" fill="none" strokeLinecap="round" />
        </g>
      )}
    </g>
  )
}

function Legs({ design }: { design: MonsterDesign }) {
  if (design.legs === 'none') return null
  const springy = design.legs === 'springy'
  const long = design.legs === 'long'
  const many = design.legs === 'many'
  return (
    <g fill="none" stroke={design.bodyColor} strokeLinecap="round" strokeWidth={long ? 20 : 23}>
      {many && <path d="M211 380 188 432m117-52 23 52" />}
      <path
        d={
          springy
            ? 'M219 381c-16 18 12 20-4 36s12 18-5 34m94-70c16 18-12 20 4 36s-12 18 5 34'
            : long
              ? 'M222 381v63m76-63v63'
              : 'M222 381v44m76-44v44'
        }
      />
      <path d="M205 443c8 5 19 5 27 0m55 0c8 5 19 5 27 0" />
    </g>
  )
}

function TopParts({ design }: { design: MonsterDesign }) {
  if (design.hornsEars === 'none') return null
  if (design.hornsEars === 'round-ears') {
    return (
      <g fill={design.bodyColor} stroke="#465b50" strokeWidth="3">
        <circle cx="177" cy="159" r="23" />
        <circle cx="343" cy="159" r="23" />
        <circle cx="177" cy="159" r="10" fill="#E5AA9D" stroke="none" />
        <circle cx="343" cy="159" r="10" fill="#E5AA9D" stroke="none" />
      </g>
    )
  }
  const pointy = design.hornsEars === 'pointy-ears'
  const curved = design.hornsEars === 'curved-horns'
  return (
    <g fill={pointy ? design.bodyColor : '#E5AA6D'} stroke="#465b50" strokeLinejoin="round" strokeWidth="3">
      <path
        d={
          curved
            ? 'M192 153c-27-33-9-56 18-34 12 10 8 24 2 32m96 2c27-33 9-56-18-34-12 10-8 24-2 32'
            : pointy
              ? 'M175 169 161 108l54 35m153 26 14-61-54 35'
              : 'M206 141c-15-48 3-71 22-32l12 29m42 3c15-48-3-71-22-32l-12 29'
        }
      />
    </g>
  )
}

function Face({ design }: { design: MonsterDesign }) {
  const eyeCenters =
    design.eyes === 'none'
      ? []
      : design.eyes === 'three'
        ? [205, 260, 315]
        : [222, 298]
  return (
    <g stroke="#40574c" strokeLinecap="round" strokeLinejoin="round">
      {eyeCenters.map((x, index) => {
        const y = design.eyes === 'three' ? 230 : 245
        if (design.eyes === 'sleepy') {
          return (
            <path
              d={`M${x - 14} ${y}q14 15 28 0`}
              fill="none"
              key={`${x}-${index}`}
              strokeWidth="6"
            />
          )
        }
        if (design.eyes === 'wink' && index === 1) {
          return (
            <path
              d={`M${x - 14} ${y}q14 15 28 0`}
              fill="none"
              key={`${x}-${index}`}
              strokeWidth="6"
            />
          )
        }
        return (
          <g key={`${x}-${index}`}>
            <ellipse
              cx={x}
              cy={y}
              fill="#fffdf8"
              rx={design.eyes === 'wide' ? 19 : 14}
              ry={design.eyes === 'wide' ? 22 : 17}
              strokeWidth="2"
            />
            <circle cx={x + 2} cy={y + 3} r="6" fill="#40574c" stroke="none" />
            <circle cx={x + 4} cy={y + 1} r="2" fill="#fffdf8" stroke="none" />
          </g>
        )
      })}
      {design.mouth === 'smile' && (
        <path d="M231 310q29 29 58 0" fill="none" strokeWidth="6" />
      )}
      {design.mouth === 'toothy' && (
        <g>
          <path d="M223 300q37 44 74 0v15q-37 26-74 0Z" fill="#fffdf8" strokeWidth="3" />
          <path d="M244 304v13m16-13v13" fill="none" stroke="#a4a49a" strokeWidth="2" />
        </g>
      )}
      {design.mouth === 'tongue' && (
        <g>
          <path d="M231 302q29 28 58 0v11q-29 24-58 0Z" fill="#fffdf8" strokeWidth="3" />
          <path d="M250 315q15-2 18 10 1 11-10 11-12-3-8-21Z" fill="#D98591" strokeWidth="2" />
        </g>
      )}
      {design.mouth === 'surprised' && (
        <ellipse cx="260" cy="313" rx="14" ry="20" fill="#fffdf8" strokeWidth="3" />
      )}
    </g>
  )
}

function Accessory({ design }: { design: MonsterDesign }) {
  if (design.accessory === 'none') return null
  if (design.accessory === 'glasses') {
    return (
      <g fill="none" stroke="#52665B" strokeWidth="5">
        <circle cx="222" cy="245" r="23" />
        <circle cx="298" cy="245" r="23" />
        <path d="M245 244h30" />
      </g>
    )
  }
  if (design.accessory === 'crown') {
    return (
      <path
        d="m214 145 5-39 27 23 15-35 16 35 28-23 5 39Z"
        fill="#E4C16C"
        stroke="#465b50"
        strokeLinejoin="round"
        strokeWidth="3"
      />
    )
  }
  if (design.accessory === 'bow') {
    return (
      <g fill="#D98569" stroke="#465b50" strokeWidth="3">
        <path d="M339 180c26-20 42-14 35 4-5 12-23 15-35 12m0 0c-26 20-42 14-35-4 5-12 23-15 35-12Z" />
        <circle cx="339" cy="190" r="6" fill="#E4C16C" />
      </g>
    )
  }
  return (
    <path
      d="M188 345q72 34 144 0l-7 26q-65 28-130 0Z"
      fill="#D98569"
      stroke="#465b50"
      strokeWidth="3"
    />
  )
}

export default function MonsterIllustration({
  design,
  svgRef,
  className = '',
}: {
  design: MonsterDesign
  svgRef?: Ref<SVGSVGElement>
  className?: string
}) {
  const bodyPath = BODY_PATHS[design.bodyShape]
  return (
    <svg
      aria-labelledby="monster-title monster-description"
      className={className}
      ref={svgRef}
      role="img"
      viewBox="0 0 520 520"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title id="monster-title">Your feelings monster</title>
      <desc id="monster-description">
        A customizable monster. Its colors and features have no fixed meaning.
      </desc>
      <rect fill={design.background} height="520" width="520" />
      <circle cx="84" cy="96" fill="#fffdf8" opacity=".42" r="28" />
      <circle cx="438" cy="416" fill="#fffdf8" opacity=".38" r="38" />
      <path
        d="M105 398c66-30 243-30 310 0"
        fill="none"
        stroke="#fffdf8"
        strokeLinecap="round"
        strokeWidth="5"
        opacity=".65"
      />
      <Tail design={design} />
      <Wings design={design} />
      <Legs design={design} />
      <TopParts design={design} />
      <Arms design={design} />
      <defs>
        <clipPath id="monster-body-clip">
          <path d={bodyPath} />
        </clipPath>
      </defs>
      <path d={bodyPath} fill={design.bodyColor} stroke="#465b50" strokeWidth="4" />
      {design.pattern !== 'none' && (
        <g clipPath="url(#monster-body-clip)" opacity=".34">
          {design.pattern === 'spots' &&
            [
              [188, 206],
              [330, 205],
              [184, 322],
              [325, 337],
              [268, 366],
            ].map(([x, y]) => (
              <circle cx={x} cy={y} fill="#fffdf8" key={`${x}-${y}`} r="12" />
            ))}
          {design.pattern === 'stripes' && (
            <path
              d="M133 210h260m-270 52h270m-260 52h250m-230 52h210"
              fill="none"
              stroke="#fffdf8"
              strokeLinecap="round"
              strokeWidth="16"
            />
          )}
          {design.pattern === 'stars' &&
            [
              [188, 206],
              [330, 205],
              [184, 322],
              [325, 337],
              [268, 366],
            ].map(([x, y]) => (
              <path
                d={`m${x} ${y - 12} 4 9 10 2-7 7 2 10-9-5-9 5 2-10-7-7 10-2Z`}
                fill="#fffdf8"
                key={`${x}-${y}`}
              />
            ))}
        </g>
      )}
      <Face design={design} />
      {design.decoration === 'freckles' && (
        <g fill="#465b50" opacity=".62">
          <circle cx="193" cy="290" r="3" />
          <circle cx="207" cy="297" r="3" />
          <circle cx="327" cy="290" r="3" />
          <circle cx="313" cy="297" r="3" />
        </g>
      )}
      {design.decoration === 'cheeks' && (
        <g fill="#D98591" opacity=".62">
          <ellipse cx="194" cy="286" rx="16" ry="8" />
          <ellipse cx="326" cy="286" rx="16" ry="8" />
        </g>
      )}
      {design.decoration === 'sparkles' && (
        <g fill="#fffdf8" fontFamily="sans-serif" fontSize="30" fontWeight="700">
          <text x="164" y="220">✦</text>
          <text x="342" y="300">✧</text>
          <text x="322" y="190">✦</text>
        </g>
      )}
      <Accessory design={design} />
      <g fill="#465b50">
        <circle cx="213" cy="148" r="3" />
        <circle cx="307" cy="148" r="3" />
      </g>
    </svg>
  )
}
