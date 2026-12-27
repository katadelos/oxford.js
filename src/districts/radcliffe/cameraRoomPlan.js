import {aisle,gallery,south,cut} from './cameraFloor.js'

const {PI,sin,cos}=Math
export const sides=[-1,1]

// Lower Camera c.1905. Clark pp.78–79 and Legg, Underground Bookstore
// and Old Bodleian Access Project, pp.191–92: closed bookstack. K.A.
// Manley on Nicholson, "tram-lines" for 76 dwarf cases. Neither the
// spacing nor the distribution survives in these accounts. Straight runs
// leave working room for the cases to slide, and a clear way to the stair.
export const runs=[],walls=[],piers=[]
export const pitch=1.008
for(const k of sides)for(const [x,n] of [[1.29,9],[3.06,7],[4.68,4]])runs.push([k*x,0,0,n])
for(let i=-3;i<=4;i++){
  const t=i*PI/4,a=t+PI/8
  piers.push([7.38*sin(a),7.38*cos(a),a])
  if(i===4)continue
  for(const k of sides){
    runs.push([10.66*sin(t)+1.52*k*cos(t),10.66*cos(t)-1.52*k*sin(t),t,i%2?3:2])
    for(let j=0;j<2;j++){
      const b=t+k*(.197+.115*j)
      walls.push([12.63*sin(b),12.63*cos(b),b])
    }
  }
}
export function storeBlocks(f){
  for(const k of sides)f.obstacle(k*1.866,-7.143,2.206,.49)
  for(const [x,z,a,n] of runs)f.obstacle(x,z,.632,n*pitch,a)
  for(const [x,z,a] of walls)f.obstacle(x,z,1.46,.45,a)
  for(const [x,z,a] of piers)f.obstacle(x,z,1.59,2.68,a)
}

export const half=PI/8,sector=2*half
export const centre=7.84,width=1.96,depth=1.58,edge=7.48
export function galleryBlocks(f,upper){
  for(let i=0;i<8;i++){
    const a=i*sector,b=a+half
    f.obstacle(centre*sin(b),centre*cos(b),width,depth,b)
    upper.obstacle(centre*sin(b),centre*cos(b),width-.12,depth-.1,b)
    if(i===4)continue
    for(let j=-1;j<=1;j++){
      const t=a+j*.185
      upper.obstacle(edge*sin(t),edge*cos(t),1.48,.19,t)
    }
  }
  for(const k of sides){
    f.obstacle(k*1.59,-7.34,1.66,.29)
    const a=PI+k*half
    for(const level of [f,upper])level.obstacle(10.65*sin(a),10.65*cos(a),.22,4.8,a)
  }
}

// Clark, A Bodleian Guide for Visitors (1906), pp.38, 79. Four cases for
// the duplicate catalogue, 48 places under the gallery, 30 on it. The
// grouping is inferred. Keep the floor between door and portrait clear.
// Gibbs III, IV, XIV give the returns and divisions of the wainscot presses.
// The gallery opened to readers in 1889. Electricity came in 1905.
export const cabinets=[],tables=[],presses=[]
export const desk=south-cut-1.33,screen=south-cut-.17,deskWidth=2.07
for(const x of sides)for(const z of sides)cabinets.push({x:x*1.85,z:z*2.24})
for(let bay=-3;bay<=3;bay++){
  const a=bay*PI/4
  if(bay)tables.push({a,bay})
  // Three straight carcasses take up the arc on either side of each
  // window, leaving a wide stile against the architrave.
  for(const side of sides)for(let j=0;j<3;j++)presses.push(a+side*(.145+j*.098))
}

export function table(upper){
  return upper?{y:gallery,r:10.02,length:2.61}:{y:aisle,r:9.83,length:3.4}
}

// The same layout also runs when the city was loaded from packed meshes.
export function readingBlocks(f,upper){
  for(const g of [f,upper]){
    const {r,length}=table(g===upper)
    for(const {a} of tables)g.obstacle(r*sin(a),r*cos(a),2.24,length,a)
    for(const a of presses)g.obstacle(12.65*sin(a),12.65*cos(a),1.25,.52,a)
  }
  for(const {x,z} of cabinets)f.obstacle(x,z,1.27,2.74)
  f.obstacle(0,desk,deskWidth,.79)
  f.obstacle(0,desk+.65,.49,.54)
  f.obstacle(0,screen,2.92,.13)
}
