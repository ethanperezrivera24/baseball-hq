/* The muscle picture: front and back, drawn as one half and mirrored. */
const Body = (() => {
  const SHAPE = 'M0 44L10 46C10 56 12 62 20 66C32 70 46 71 54 78C64 86 67 100 67 114C71 126 73 138 72 150C78 166 81 184 83 202C87 209 89 220 86 229C83 237 77 238 74 231C71 225 70 216 70 208C63 192 57 176 55 160C52 150 50 141 48 131C47 147 43 161 40 174C39 186 42 196 46 208C53 228 54 252 50 276C48 288 47 296 48 306C51 322 49 342 43 360C41 374 40 384 41 394C45 402 51 408 51 413C47 417 32 417 27 413C25 404 26 392 26 382C22 364 19 344 20 324C20 312 19 302 18 292C13 270 7 244 4 222L0 217Z';
  const FRONT = {
    traps: ['M11 52C13 61 21 66 33 70C27 72 20 72 13 73C10 67 10 59 11 52Z'],
    frontdelts: ['M37 71C52 72 64 84 64 105C63 113 59 116 55 113C51 101 45 90 35 80C33 76 34 72 37 71Z'],
    chest: ['M2 79C12 74 26 74 33 82C42 90 49 101 51 111C43 121 25 125 10 121C4 118 2 113 2 106Z'],
    biceps: ['M55 118C61 114 66 117 67 125C70 136 70 147 67 154C62 157 58 151 56 143C53 134 52 125 55 118Z'],
    forearms: ['M58 159C64 162 69 160 71 156C77 172 80 187 81 200C78 205 74 205 72 202C66 188 60 174 58 159Z'],
    abs: ['M2 127C8 126 13 126 17 128L17 141L2 141Z', 'M2 144L17 144L17 158L2 158Z', 'M2 161L17 161L17 176L2 176Z', 'M2 179L17 179C17 192 11 204 2 211Z'],
    obliques: ['M21 128C31 127 40 124 46 120C46 136 42 152 38 168C36 178 36 185 38 191C33 195 28 199 22 202C20 196 20 188 20 180Z'],
    quads: ['M43 205C52 227 52 253 48 276C46 287 41 290 39 284C36 262 37 232 43 205Z', 'M39 203C35 230 34 260 36 285C32 288 29 281 28 272C24 250 22 227 26 207C30 203 35 201 39 203Z', 'M24 251C26 265 28 277 33 289C31 299 23 297 21 288C18 276 19 262 24 251Z'],
    adductors: ['M22 209C19 224 20 240 22 248C18 254 17 262 17 269C12 252 7 234 4 220C10 217 16 214 22 209Z'],
    calves: ['M45 303C50 322 48 341 42 356C39 342 38 322 40 306C41 301 44 300 45 303Z', 'M23 305C29 311 30 331 28 352C23 344 20 325 23 305Z'],
    shins: ['M32 305C37 312 37 338 36 374L31 374C32 346 32 325 32 305Z']
  };
  const BACK = {
    traps: ['M1 48L9 51C11 62 22 68 37 72C28 78 20 87 14 99C10 113 6 126 1 137Z'],
    reardelts: ['M41 72C55 74 64 86 65 105C62 112 57 111 53 106C48 97 42 90 32 85C34 79 37 74 41 72Z'],
    upperback: ['M30 88C40 91 48 98 52 110C48 118 40 120 30 116C24 113 19 110 16 105C18 97 23 91 30 88Z'],
    lats: ['M13 111C22 120 38 125 50 119C49 138 44 157 38 173C26 166 10 152 5 135C8 127 11 119 13 111Z'],
    triceps: ['M56 114C63 113 68 120 68 130C71 142 70 151 67 157C61 155 56 147 54 135C53 126 53 119 56 114Z'],
    forearms: ['M58 159C64 162 69 160 71 157C77 172 80 187 81 200C78 205 74 205 72 202C66 188 60 174 58 159Z'],
    lowerback: ['M2 143C8 157 22 168 36 176C30 181 20 184 12 188C6 186 2 181 2 174Z'],
    glutes: ['M2 191C12 185 30 180 40 183C46 195 49 209 47 220C37 233 14 235 3 225Z'],
    hamstrings: ['M47 227C52 246 51 267 47 286C43 295 38 290 37 280C34 262 34 247 35 234C40 233 44 230 47 227Z', 'M32 236C32 254 33 272 35 288C31 297 24 293 22 284C16 264 10 246 7 231C14 236 24 238 32 236Z'],
    calves: ['M36 303C42 298 48 304 49 314C50 330 47 347 41 358C37 346 35 322 36 303Z', 'M33 303C34 322 34 343 32 356C26 347 20 328 21 312C22 303 29 299 33 303Z'],
    shins: ['M32 362L40 362C38 374 37 384 37 394L30 394C30 384 29 374 29 364Z']
  };
  const PLAIN = '<path class="cold" d="M74 208C77 207 80 206 81 205C85 211 86 220 84 227C82 233 78 234 76 229C73 223 73 215 74 208Z"/><path class="cold" d="M31 398L39 398C42 404 48 409 48 412C44 414 33 414 29 411C28 407 29 402 31 398Z"/>';
  const NECK = '<path class="cold" d="M1 52C4 52 7 51 8 50C8 58 8 66 10 73L1 76Z"/>';
  const WORKS = {
    lower: ['quads', 'glutes', 'hamstrings', 'adductors', 'calves', 'lowerback', 'abs', 'obliques'],
    upper: ['chest', 'frontdelts', 'reardelts', 'upperback', 'lats', 'traps', 'triceps', 'biceps'],
    full: ['quads', 'glutes', 'chest', 'frontdelts', 'triceps', 'lats', 'upperback', 'biceps', 'abs', 'obliques']
  };
  const SAY = {
    lower: 'Quads, glutes, hamstrings, inner thighs, calves, lower back and core',
    upper: 'Chest, shoulders, upper back, lats, traps, biceps and triceps',
    full: 'Quads, glutes, chest, front shoulders, back, biceps, triceps and core'
  };
  const side = (set, on, x, extra = '') => {
    const half = `<path class="base" d="${SHAPE}"/>` + Object.entries(set).map(([k, list]) => list.map((d) => `<path class="${on.includes(k) ? 'hot' : 'cold'}" d="${d}"/>`).join('')).join('') + PLAIN + extra;
    return `<g transform="translate(${x} 0)"><ellipse class="base" cx="0" cy="27" rx="17" ry="22"/><ellipse class="cold" cx="0" cy="27" rx="14" ry="19"/><g>${half}</g><g transform="scale(-1 1)">${half}</g></g>`;
  };
  const draw = (type) => `<svg class="body" viewBox="0 0 390 442" role="img" aria-label="Muscles worked: ${SAY[type]}">${side(FRONT, WORKS[type], 95, NECK)}${side(BACK, WORKS[type], 295)}<text x="95" y="438">Front</text><text x="295" y="438">Back</text></svg>`;
  return { draw, SAY };
})();
