import {bondRun,brickPanel,flatArch} from '../architecture/masonry/brickwork.js'
import {red,stone,buff,blue} from './kebleDetail.js'

// Wallingford Croft's gauged headers. With three courses to two
// headers, a stepped line advances four headers over three courses
// to form a diamond. Start each return at the last header of the face.
const palette={r:red,c:stone,b:blue,o:buff}
const gauge=.076,header=.114
function lozenges(f,left,right,beds,phase=0){
  const rows=7
  const width=right-left
  const pattern=Array.from({length:rows},(_,j)=>{
    const offset=Math.round(Math.abs(j-(rows-1)/2)*4/3)
    return Array.from({length:8},(_,i)=>{
      const d=Math.abs((i+phase)%8-4)
      return d===offset?'c':d===offset+1?'o':d===4&&j===3?'b':'r'
    }).join('')
  })
  // One repeat contains four complete diamonds. End the last panel
  // on the measured jamb, even when it cuts through a header.
  const span=32*header,count=width>=2*span?Math.floor(width/span):0
  const positions=[]
  for(const y of beds)for(let i=0;i<count;i++)positions.push({x:left+(i+.5)*span,y})
  if(count)brickPanel(f,{pattern,palette,width:span,rows,positions})
  const tail=width-count*span
  if(tail>.001)brickPanel(f,{pattern,palette,width:tail-.0001,rows,
    positions:beds.map(y=>({x:right-tail/2,y}))})
  return phase+Math.round(width/header)
}

// Stop before the sills and the projecting weathering. A separate
// insert for each uninterrupted stretch keeps tall landings clear.
export function frieze(f,left=-f.w/2,right=f.w/2){
  const width=right-left,x=(left+right)/2
  brickPanel(f,{width,rows:4,pattern:['R','bcrc','Or','R'],palette,
    positions:[{x,y:2.95},{x,y:9.34}]})
  lozenges(f,left,right,[5.977])
}

export function heads(f,stations){
  for(const n of [1,2,3]){
    const positions=stations.filter(([,lights,door])=>lights===n&&!door).map(([x])=>({x,y:2.775}))
    if(positions.length)flatArch(f,{width:n*.67+.12,positions,field:red,brick:'#b86544',rows:2,camber:.017})
  }
}

// Clip the brick count to the smaller width at the upper bed of
// each course. The centre joint stays on the apex of the gable.
export function head(f,x,w,y,rise){
  for(let j=0;(j+1)*gauge<rise;j+=3){
    const n=Math.floor(w/2*(1-(j+3)*gauge/rise)/header)
    if(n<=0)break
    const phase=(4-n%4+2*(j/3%2))%4
    const pattern='ccrrccrr'.slice(phase,phase+4)
    brickPanel(f,{surface:true,width:n*2*header,rows:3,palette,pattern:[pattern],positions:[{x,y:y+j*gauge}]})
  }
}

// Landow 3d. The two clock diapers each span five diamonds. Half a
// brick at each arris continues on the cheek. The long wall's courses
// use a separate setting-out and stop against the base of the tower.
const diamonds=Array.from({length:9},(_,j)=>Array.from({length:8},(_,i)=>{
  const d=Math.abs(i-4)-Math.abs(j-4)
  return d===0?'c':d===1?'o':i===0&&j===4?'b':'r'
}).join(''))

export function clockBond(sides){
  const faces=sides.map(f=>({f})),pitch=sides[1].w/40
  bondRun(faces,{palette,header:pitch,phase:pitch/2,pattern:diamonds,
    beds:[7.687,13.106],course:.072})
  // Pale headers at the transoms. The taller bed crosses the
  // lower landing, with single courses higher up.
  bondRun(faces,{palette,header:pitch,pattern:['CC','CC','CC','CC'],beds:[4.238],reveal:.066})
  bondRun(faces,{palette,header:pitch,pattern:['coro'],beds:[5.852,9.472,10.672],reveal:.066})
}

export function dormerBond([left,f,right],eaves,rise){
  const a=f.w/2
  // In plate 3d the gable's chequers continue into the blue rakes.
  // Ten squares across the spring, with the middle header on axis.
  const pattern=Array.from({length:Math.ceil(rise/gauge)},(_,i)=>Math.floor(i/3)%2?'cccrrr':'rrrccc')
  bondRun([{f}],{palette,pattern,beds:[eaves],header:f.w/30,
    rake:[[-a,eaves],[0,eaves+rise],[a,eaves]]})
  bondRun([{f:left},{f},{f:right}],{palette,pattern:['CC','CC','CC'],
    beds:[10.28,11.16,12.01],reveal:.065})
}

export function puseyFrieze(f,left=-f.w/2,right=f.w/2){
  const faces=[{f,left,right}]
  bondRun(faces,{palette,beds:[2.95,9.34],pattern:['RRRRRR','bcrcbcrcbcrc','OrOrOrOr','RRRRRR']})
  bondRun(faces,{palette,beds:[5.977],pattern:diamonds,course:.065})
}
