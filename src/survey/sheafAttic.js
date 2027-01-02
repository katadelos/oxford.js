// Wheatsheaf, Riach 1864_002 A existing, sheet 3. The two bedrooms
// and sitting room share the ridge passage. Its northern length shifts
// to the front of the stair for headroom. Furniture positions inferred.
// Positive d is away from the yard. Jamb stations are clear openings.
export const well={a:1.176,b:6.224,front:2.85,back:4.03}
export const crossWalls=[
  [-5.68,.24,5],[-1.91,.24,4.99,3.184,1.035],[.105,1.778,2.531],
  [2.191,.24,1.778],[4.603,.24,1.778],[6.431,.24,5,2.302,.926]
]
export const longWalls=[
  [2.531,-1.91,.105,-.446,.965],
  [1.778,.105,4.603,3.493,1.015],[1.778,4.603,6.431,5.567,.946]
]
function strips(rows,cross){
  return rows.flatMap(([at,a,b,door,w])=>
    (w?[[a,door-w/2],[door+w/2,b]]:[[a,b]]).map(([p,q])=>cross?
      [at,(p+q)/2,.127,q-p]:[(p+q)/2,at,q-p,.127]))
}
export const beds=[[-4.58,2.241,1.351],[-1.249,1.466,1.026]]
export const chests=[[-2.269,1.472,.96],[1.743,1.225,.798]]
export const atticBlocks=[...strips(crossWalls,true),...strips(longWalls,false),
  ...beds.map(([x,d,w])=>[x,d,w+.073,1.976]),
  ...chests.map(([x,d,w])=>[x,d,.503,w]),
  [-3.558,2.904,.442,.415],[2.627,1.152,.702,1.096],[4.036,.703,.955,.575],
  [5.526,.795,1.541,.712],[4.873,1.42,.414,.512],
  [9.466,3.777,1.966,.786],[8.925,1.486,1.834,.931],
  [6.968,3.736,.817,1.582],[7.705,3.669,.436,.452],[11.019,2.448,.555,1.516]
]
