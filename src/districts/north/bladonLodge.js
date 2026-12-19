import {site} from '../../core/site.js'
import {door,face,opening,pi,pitch,run,shell,sides,stack,wall} from '../central/highSouthStone.js'
import {tree} from '../../landscape/trees.js'

// OS 25 inch SP 447 150, Bladon Lodge and the gates at BM 253.4.
// West Oxfordshire, Bladon Conservation Area Character Appraisal, p.7,
// records the view up Park Lane through these gates. EA 1 m DSM/DTM
// E444690–444950 N214930–215120: lodge ridge 9 m, lower annexe west.
// Compare the stone walls, hood moulds, dormers and two end stacks in
// the Blenheim Palace Gate Lodge letting photograph (1394387587954536380).
// Attribution to this particular entrance uncertain. Ironwork inferred.
const stone='#bfaf92',dress='#dac9aa',roof='#7a7363',iron='#353933'
const paint='#e4dfcb',brick='#995b42'
function gateLodge(){
  const f=run(-6252.6,-8528.4,-6246.1,-8539.1)
  const back=shell(f,5.79,5.8,3.13,stone,roof)
  for(const k of sides){
    opening(f,k*3.54,4.15,1.89,1.31,3,1,dress)
    f.box(k*3.54,4.99,.16,2.38,.14,.35,dress)
    opening(back,k*3.54,4.07,1.38,1.24,2,1)
    opening(back,k*3.54,1.71,1.38,1.4,2,1)
    stack(f,k*5.56,9.11,-2.89,3,brick)
    const end=face(f,k*f.w/2,-2.89,k*pi/2)
    opening(end,-1.32,4.05,.79,1.16,1,2)
  }
  opening(f,-3.54,1.79,1.83,1.31,3,1)
  door(f,.38,1.19,2.45,iron)
  f.box(.38,2.78,.39,1.93,.13,.94,roof)
  for(const k of sides)f.beam(.38+k*.68,2.28,.07,.38+k*.68,2.73,.73,.093,iron)
  for(const x of [-3.44,-.05,3.34]){
    const dormer=face(f,x,-.61)
    dormer.box(0,6.93,-.74,1.61,1.41,1.52,stone)
    opening(dormer,0,6.99,1.17,1,2,1,paint)
    pitch(face(dormer,0,-.86,pi/2),0,7.64,0,2.06,1.75,.53,roof,stone)
  }
  const shed=run(-6256.2,-8525.1,-6253.8,-8528.97)
  shell(shed,4.09,2.97,1.57,stone,roof)
  opening(shed,0,1.64,1.32,1.07,2,1)
  const gate=site(0,0,-6244.7,-8545.3,-.45)
  for(const k of sides){
    const x=k*2.85
    gate.block(x,0,.94,.94)
    for(let i=0;i<10;i++)gate.box(x,.06+i*.32,0,1.03,.311,1.03,i%2?stone:'#b6a88e')
    for(const y of [.18,2.79,3.2])gate.box(x,y,0,1.26,.19,1.26,dress)
    gate.cyl(x,3.46,0,.23,.39,.37,dress,12)
    gate.ball(x,3.85,0,.39,.39,.39,dress)
    for(const y of [.29,1.64,1.94])gate.box(k*2.39,y,-1.16,.067,.079,2.35,iron)
    for(let j=0;j<14;j++){
      const z=-.17*j
      gate.box(k*2.39,1.18,z,.043,1.95,.043,iron)
      gate.cyl(k*2.39,2.21,z,.006,.071,.21,iron,5)
    }
    gate.beam(k*2.39,.29,0,k*2.39,1.92,-2.31,.067,iron)
    gate.obstacle(k*2.39,-1.15,.1,2.34)
  }
  wall(-6242,-8546.6,-6234.2,-8551.1,1.89,stone)
  wall(-6247.5,-8544,-6250.6,-8540.6,1.71,stone)
  wall(-6256.3,-8526,-6266.5,-8510,1.68,stone)
}

// OS plots 2, 4a and west of 237. Retain the break at the old quarry.
// Plan divisions and surviving roof heights guide the cottages. Window
// positions and the use of the small lean-tos remain conjectural.
function cottages(ends,n,d,h,r,tile=roof){
  const f=run(...ends),rear=shell(f,d,h,r,stone,tile),w=f.w/n
  for(let i=0;i<n;i++){
    const x=(i+.5)*w-f.w/2,k=i%2?-1:1
    const small=w<4.85
    door(f,x-k*w*.246,.91,2.24,i%2?'#5d4036':'#364d42')
    opening(f,x+k*w*.161,1.46,small?.86:1.38,1.26,2,2,paint)
    opening(f,x+k*w*.091,h-.88,small?.9:1.23,1.06,2,1,paint)
    for(const y of [1.42,h-.93])opening(rear,x,y,1.11,1.02,2,1)
    if(i%2===0)stack(f,x+w*.39,h+r-.46,-d/2,2,brick)
  }
  for(const k of sides){
    const end=face(f,k*f.w/2,-d/2,k*pi/2)
    opening(end,0,h-.85,1.19,1.08,2,1)
    for(const j of sides)end.beam(j*d*.52,h-.04,.08,0,h+r+.07,.08,.139,'#69493a')
  }
}
export function bladonLodge(g){
  gateLodge()
  cottages([-6214.7,-8473.2,-6228.4,-8494.9],3,4.46,4.01,2.14)
  cottages([-6205,-8464.3,-6215.2,-8456.5],2,5.49,4.55,2.51)
  cottages([-6135.8,-8490.1,-6130.3,-8505],2,6.07,3.87,1.84,'#645e54')
  cottages([-6122.5,-8531.4,-6116.4,-8539.8],1,7.16,4.11,2.17)
  cottages([-6083.5,-8572.7,-6066.1,-8598.1],7,6.02,4.16,2.38)
  for(const ends of [[-6131,-8509,-6134.8,-8511.1],[-6137.2,-8511.9,-6142,-8514.5],
    [-6098.4,-8591.4,-6093,-8599.4],[-6092.1,-8600.3,-6086.9,-8606.9],
    [-6187.4,-8545.76,-6185.7,-8554.7],[-6191.7,-8542.2,-6184.4,-8541.7],
    [-6177.5,-8550.8,-6174.6,-8557],[-6159.6,-8531.7,-6158.4,-8538.2],
    [-6126.9,-8543.1,-6131.5,-8546.4],[-6136.1,-8552.1,-6140.7,-8555.2]]){
    const f=run(...ends)
    shell(f,3.24,2.28,1.09,stone,roof)
    door(f,0,1.07,2.05,iron)
  }
  for(const [x,z,h] of [[-6269,-8547,13],[-6273,-8549,11],[-6237,-8514,10],
    [-6223,-8517,9],[-6202,-8518,11],[-6199,-8533,12],[-6173,-8552,8]]){
    tree(g,x,z,h,x)
  }
}
