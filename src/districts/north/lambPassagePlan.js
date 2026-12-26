// The inn's axis is set by its frontage, not by the garden wall opposite.
// North and south edges of the paved way, in survey metres. The first
// section is the east face of the covered way. The last is perpendicular
// to the first carriageway station in Museum Road.
const w=Math.hypot(.9,9.35)
function inn(d,x){
  return [208.42+(9.35*d+.9*x)/w,-281.125+(-.9*d+9.35*x)/w]
}
function mouth(d){
  const r=d/Math.hypot(16,8.3)
  return [262+8.3*r,-278.6+16*r]
}
// OS XXXIII.15.12 (1876), POX0582097. Register from the coachway to
// the west corner of the racquet courts. Keep the two independent bends
// by the posts, adjusting for the model's shallower bearing at St Giles.
// Compare SJCA BUNDLE12/TP583 (1938) for the continued line of passage.
export const passageSections=[
  // Carry the last 34 cm beneath the return of the south jamb.
  [inn(6.12,1.20),inn(6.12,4.77)],
  [inn(10.15,1.20),inn(10.15,4.82)],
  [inn(10.16,.34),inn(10.18,4.82)],
  [inn(13.096,.34),inn(13.096,4.849)],
  [inn(18.55,.34),[227.64,-277.99]],
  [inn(23.15,.34),[232.32,-278.35]],
  [inn(30,.34),[239.18,-278.84]],
  [[244.15,-285.29],[244.97,-279.12]],
  [[253.61,-287.93],[250.64,-279.32]],
  [[255.27,-284.43],[253.62,-279.15]],
  [[256.48,-282.53],[255.84,-278.70]],
  [[257.46,-281.51],[257.12,-278.03]],
  [[258.62,-281.00],[258.16,-276.89]],
  [[259.71,-280.83],[259.12,-275.20]],
  [mouth(-2.70),mouth(2.70)]
]
