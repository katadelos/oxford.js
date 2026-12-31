import {aisles,edge,north,tileLevel} from '../../survey/marketSurvey.js'

// World (0,0) falls in the second avenue at (-2.430,7.450).
// Keep the service stair, aisle routes and crossing roofs in this frame.
// Fictional private stair between two stalls in the second aisle.
export const stairDoor=13.81,stairEntry=[aisles[1]+2.34,stairDoor]
export const partitions=[-edge,-11,2.55,15.4,edge]
export const depth=(x,d)=>Math.abs(partitions[aisles.indexOf(x)+(d>0?1:0)]-x)
export const shopDepth=(x,d)=>Math.min(depth(x,d),edge-x*d-.2)-2.5
export const trussCount=len=>Math.max(1,Math.round(len/3))
const cream='#eedbb7'

// Counter stock and paint are conjectural except for Clark's display.
export const trades=[
  [['#abb5ab','#617f80'],'#234b59'], // fish
  [['#b83a27','#96b742','#ef9230'],'#284936'], // fruit
  [['#ae5442','#883530'],cream], // butcher
  [['#e3a85a','#b36d37'],'#583b29'], // bread
  [['#f6d586','#eac773'],'#36495b'], // dairy
  [['#ffd789','#dd6086','#ef5346'],'#4a3347'], // flowers
  [['#507c34','#95af5b','#df8039'],'#344435'] // vegetables
]
// Longitudinal ridges terminate at the transepts. The 1839 iron U
// wraps the New Market. To its east the crossing is six metres north.
// Lengthen the skew apron where a square end would pierce the
// street wall. Set the western toe in by its stone facing depth.
// A deeper seat would put the dairy door behind the third aisle post.
const firstFrame=row=>Math.max(north(aisles[row])+2.3,north(partitions[row])+.16)
// [north, south, ridge, eaves, framing], in metres above the flags.
export const avenues=[
  [[firstFrame(0),-37,6.85,5.65,'fish'],[-31,-7,7.94,6.38,'wyatt'],[-1,27,8.22,6.64,'gallery']],
  [[firstFrame(1),-37,7.14,5.78,'fish'],[-31,-13,8.16,6.59,'wyatt'],[-7,27,8.62,7,'gallery']],
  [[firstFrame(2),-37,8.79,7.05,'king'],[-31,-13,8.81,7.05,'king'],[-7,27,8.72,7.03,'gallery']],
  [[firstFrame(3),-37,9.11,7.25,'queen'],[-31,-13,9.06,7.28,'queen'],[-7,27,7.17,5.88,'low']]
]
// Distinct blocks arranged around the New Court and the 1774 market.
// Individual subdivisions are estimates where the OS hatches the whole plot.
export const blocks=[
  [[0],[0],[1,1,6],[6,1,6],[3,3,4,1,6],[2,2,4,3,5]],
  [[0],[0],[6,6,5],[5,5,1],[2,2,2,2,4],[4,2,2,2,4]],
  [[6,1],[4,4],[2,2,4],[2,2,2],[3,2,2,2,4],[2,2,2,4,3]],
  [[5,6],[6,1],[4,2,2],[2,2,2],[2,2,4,1,3],[2,2,3,5,6]]
]

export function* ranges(){
  for(const [row,x] of aisles.entries())for(const d of [-1,1]){
    const back=depth(x,d),start=north(x+(d<0?-back:2.3))+.54
    const cross=row===0||row===1&&d<0?-4:-10
    const lots=[[start,-36.6],[-31.4,cross-2.75],[cross+2.75,27.45]]
    for(const [j,[a,b]] of lots.entries()){
      yield {x,d,row,j,back,start,a,b,plan:blocks[row][j*2+(d>0?1:0)],splayed:j>0&&back>5}
    }
  }
}

export const splay=1.06
export function* stalls(){
  let n=0
  for(const {x,d,row,j,a,b,plan,splayed} of ranges()){
    const inset=splayed?splay:0
    let at=a+inset
    for(const [i,k] of plan.entries()){
      const to=i===plan.length-1?b-inset:a+(i+1)*(b-a)/plan.length
      const stair=row===1&&j===2&&d===1
      const left=stair&&i===3?stairDoor+.82:at
      const right=stair&&i===2?stairDoor-.82:to
      const id=row===1&&j===2&&d<0&&i===2?'clark':
        stair&&i===2?'butcher':row===3&&j===0&&d>0&&i===0?'sash':'stall-'+n
      const corner=splayed?(i===0?-d:i===plan.length-1?d:0):0
      yield {x,d,k,id,corner,z:(left+right)/2,len:right-left}
      at=to
      n++
    }
  }
}

// Council Heritage Statement pp.17,23. The individual stair positions
// are conjectural. Use the four wide middle shops below the 1881 gallery.
export const hasRoom=bay=>bay.x===aisles[0]&&bay.z>0&&!bay.corner&&(bay.k===3||bay.k===4)
export const flight={base:tileLevel,rise:2.8,run:3.16,count:15,width:.98,centre:2.37}
export const upperShops=[...stalls()].filter(hasRoom)

export function shopEntry(bay){
  const {x,d,k,len,z,id,corner}=bay
  if(id!=='sash'&&!(x===aisles[3]&&z< -45)&&k!==3&&k!==4)return
  // Keep the entrance away from the splay and from the nearest iron
  // column. On the short eastern side the door opens beside the case.
  const [start,end]=avenues[aisles.indexOf(x)].find(([a,b])=>z>=a&&z<=b)
  const pitch=2*(end-start)/trussCount(end-start)
  const offset=len/2-.81
  const gap=u=>{
    const t=z+d*u-start
    return Math.abs(t-Math.round(t/pitch)*pitch)
  }
  // The north end of the sash case backs against the open gate leaf.
  const side=id==='sash'?1:corner?-corner:gap(offset)>=gap(-offset)?1:-1
  const inset=gap(side*offset)<.56?.48:0
  return {side,inset,x:side*(offset-inset),width:1.04}
}
