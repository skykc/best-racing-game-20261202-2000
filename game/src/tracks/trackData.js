// APEX RUSH — the three tracks. Each is a named, memorable shape with its own
// corners, surface and light: control points are smoothed into a closed loop.
export const TRACKS = [
  {
    id: 'senja',
    name: 'TELUK SENJA',
    tagline: 'Sunset coast — fast sweepers, one hairpin that punishes late braking',
    theme: 'sunset',
    ground: '#c98a3d',
    groundAlt: '#b57a33',
    asphalt: '#3a3f4a',
    curbA: '#e8e8e8',
    curbB: '#c0392b',
    crowd: '#ffe9b0',
    corners: '2 hairpins · 4 sweepers · 1 chicane',
    lengthLabel: '4,2 km',
    difficulty: '★ ★ ☆',
    points: [
      [300, 420], [640, 260], [1080, 210], [1520, 260], [1930, 420],
      [2160, 720], [2080, 1060], [1780, 1300], [1320, 1330], [1050, 1180],
      [880, 1360], [520, 1300], [300, 1020], [240, 700],
    ],
  },
  {
    id: 'kabut',
    name: 'HUTAN KABUT',
    tagline: 'Twisty forest — blind crests, S-curves, brake early or kiss the trees',
    theme: 'forest',
    ground: '#2e5d33',
    groundAlt: '#27522c',
    asphalt: '#33373f',
    curbA: '#f0f0f0',
    curbB: '#e67e22',
    crowd: '#d6ffd6',
    corners: '3 hairpins · 5 S-curves · 1 carousel',
    lengthLabel: '3,8 km',
    difficulty: '★ ★ ★',
    points: [
      [420, 320], [820, 210], [1180, 300], [1120, 620], [1420, 660],
      [1760, 520], [2080, 680], [2140, 1000], [1840, 1240], [1420, 1140],
      [1240, 1330], [820, 1300], [540, 1080], [380, 820], [620, 620], [480, 470],
    ],
  },
  {
    id: 'neon',
    name: 'KOTA NEON',
    tagline: 'Night city — 90° walls, chicanes, headlights and full-send straights',
    theme: 'night',
    ground: '#151a26',
    groundAlt: '#10141f',
    asphalt: '#2c2f3a',
    curbA: '#00e5ff',
    curbB: '#ff2e88',
    crowd: '#9ff3ff',
    corners: '4 right-angles · 2 chicanes · 1 long straight',
    lengthLabel: '4,5 km',
    difficulty: '★ ★ ☆',
    points: [
      [380, 360], [900, 300], [1420, 300], [1900, 360], [2140, 640],
      [2080, 1010], [1820, 1260], [1240, 1300], [700, 1260], [360, 1020],
      [300, 660], [430, 470],
    ],
  },
];
export function getTrack(id) {
  return TRACKS.find((t) => t.id === id) || TRACKS[0];
}
