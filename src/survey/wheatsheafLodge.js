// The lodge room, 1913. x increases southwards, d into the building.
// Use the same centres for the pulled-out chairs and walkable floor.
export const settles=[
  [-5.73,2.94],[-1,5.32],[4.68,3.95],[8.97,3.86]
]
export const sideTables=[
  [-6.44,1.36,1.25],[-5.02,1.36,1.25],
  [-2.875,1.67,1.29],[-1.375,1.67,1.29],[.125,1.67,1.29],[1.25,1.67,.79],
  [3.34,1.36,1.16],[4.73,1.36,1.16]
]
export const chairs=[
  // A straight row facing the windows, with the spare chairs at the end.
  ...Array.from({length:7},(_,i)=>[-3.25+i*.75,4.50,0]),
  [-6.52,4.49,0],[-6,4.49,0],[-5.48,4.49,0],[-4.96,4.49,0],
  [5.29,4.46,0],
  // Leave the centre line and a gap to the inner window seats at x=2.075.
  [-6.48,1.91,.16],[-5.22,1.9,-.11],[-4.7,1.91,.09],
  [-2.86,2.17,-.05],[-1.43,2.16,.09],[.16,2.19,-.07],[1.24,2.15,0],
  [3.3,1.93,.19],[4.62,1.9,-.12]
]
export const lodgeBlocks=[
  ...settles.map(([x,w])=>[x,.657,w,.51]),
  ...sideTables.map(([x,d,w])=>[x,d,w,.52]),
  ...chairs.map(([x,d,a])=>[x,d,.45+.4*Math.abs(a),.45+.4*Math.abs(a)]),
  [-10.1,2.64,.58,.63],[-9.26,2.64,.68,1.56],
  [4.24,4.51,1.55,.72],[4.24,3.88,.54,.38],
  [-8.53,4.59,1.59,.62],[2.59,4.59,1.59,.62],[9.22,1.28,2.35,.68]
]
