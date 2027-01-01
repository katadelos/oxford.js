import {retain} from '../core/placement.js'
import {face,gradedSill,groundLevel} from './range.js'
import {material} from './materials.js'
import {clearPane} from './plateGlass.js'
import {caseMoulding,shelfFittings} from './shopJoinery.js'
import {goods} from './shopStock.js'
import {windowDressing} from './shopDisplays.js'
import {shopBlind} from './shopBlind.js'

const brass=material('brass','#b39053')
const black=material('iron','#383532')
const base=material('ashlar','#96856b')
const red=material('brick','#8e4834')

// Lay the actual divisions out in metres, from the shop centreline.
// A fascia, return, lamp, pilaster or blind can run across separately
// dimensioned cases. The timber back is opaque. Each plate receives a
// separate reflective face and clear cheeks at the recess.
export function shopCase(front,id,x,w,{tint,top,rail,depth=.618,lining='#48352a'}){
  const plane=face(front,x,0),f=retain(plane,'shop-case')
  const paint=material('paint',tint)
  const mould=caseMoulding(plane)
  front.part(id,{kind:'shopfront',x,y:top/2,width:w,height:top,projection:depth+.074,tint})
  const edge=(a,b,y)=>mould(tint,[[a,depth],[b,depth]],[
    [y-.047,-.038],[y-.047,.006],[y-.036,.019],[y-.029,.019],
    [y-.024,.033],[y-.014,.041],[y+.004,.041],[y+.008,.032],[y+.011,.032],[y+.014,.027]])
  function head(a,b,name,colour=tint,letters='#dfc995',h=top){
    const u=(a+b)/2,l=b-a,y=(rail+h)/2
    f.box(u,y-.025,depth/2,l,h-rail-.05,depth+.038,paint)
    f.box(u,y,depth+.03,l-.028,h-rail-.051,.038,material('paint',colour))
    if(name)plane.sign(name,u,y-.01,depth+.063,l-.733,h-rail-.262,colour,letters)
    edge(a,b,rail+.023)
    f.box(u,h-.107,depth+.041,l,.037,.102,paint)
    f.box(u,h-.073,depth+.059,l,.033,.124,paint)
    f.box(u,h-.024,depth/2+.049,l,.049,depth+.146,black)
    mould(tint,[[a,depth],[b,depth]],[[h-.193,.039],[h-.174,.046],[h-.174,.06],
      [h-.157,.061],[h-.143,.077],[h-.119,.086],[h-.116,.097],[h-.094,.097]])
    for(const k of [-1,1])f.box(u,y+k*(h-rail-.276)/2,depth+.053,l-.143,.009,.008,brass)
  }
  function pier(u,width,finish=paint,foot=base){
    f.box(u,rail/2,depth/2,width,rail,depth+.084,finish)
    f.box(u,.081,depth/2,width+.036,.536,depth+.151,foot)
    f.obstacle(u,depth/2,width+.036,depth+.151)
    for(const [h,d] of [[.359,.084],[.411,.046],[rail-.182,.03],[rail-.079,.101]])
      f.box(u,h,depth+.026,width+.051,d,.138,finish)
    for(const k of [-1,1]){
      f.box(u+k*(width/2-.038),rail/2+.139,depth+.047,.012,rail-.728,.019,finish)
      for(const y of [.488,rail-.239])f.cyl(u+k*(width/2-.038),y,depth+.06,.006,.008,.009,brass,8,0,Math.PI/2)
    }
  }
  function entry(a,b,{tag='door',fan='square',height=2.307,finish=tint,paired=false}={}){
    const u=(a+b)/2,l=b-a,width=l-.172,sill=gradedSill(front,x+u,width,.079)
    const fanHeight=rail-height-sill-.098
    front.door({id:id+'-'+tag,x:x+u,width,height,sill,z:.087,paired,
      kind:'glazed',trim:finish,paint:finish,fanlight:fan,fanHeight})
    f.obstacle(u,.086,width,.079)
    f.box(u,rail-.032,.134,l,.094,.197,finish)
    f.box(u,sill-.163,depth/2,l,.279,depth+.059,base)
    // Broad stone landing, two iron strips and a brass nosing.
    f.box(u,sill-.019,depth/2,l,.038,depth+.059,'#b6a68b')
    for(const d of [.327,.499])f.box(u,sill+.001,d,l-.092,.004,.015,black)
    f.box(u,sill-.013,depth+.033,l,.026,.01,brass)
    for(const k of [-1,1])f.box(u+k*(l/2-.029),(sill+rail)/2,.094,.069,rail-sill,.144,finish)
  }
  function light(a,b,cuts,{sill=.633,bar=.078,frame=paint,stall=paint,transom,steps=0,
    left=0,right=0,foot=false,trade,shelves=[],spacing=.572,glass=depth}={}){
    const u=(a+b)/2,l=b-a,H=rail-sill
    const axes=[a+left,...cuts,b-right]
    const lower=groundLevel(front,x+u)-.218
    plane.box(u,(rail+sill)/2,.059,l,H,.063,{inset:lining})
    f.box(u,(sill+lower-.057)/2,(depth-.054)/2,l,sill-lower-.057,depth-.036,stall)
    f.obstacle(u,depth/2,l,depth+.059)
    if(!foot){
      f.box(u,.067,depth/2,l,.178,depth+.097,base)
      for(let i=1;i<axes.length;i++){
        const p=(axes[i-1]+axes[i])/2,len=axes[i]-axes[i-1]-.144
        f.box(p,(sill+.094)/2,depth-.013,len,sill-.321,.066,stall)
        for(const k of [-1,1]){
          f.box(p+k*len/2,(sill+.094)/2,depth+.017,.023,sill-.285,.031,stall)
          f.box(p,(sill+.094)/2+k*(sill-.306)/2,depth+.017,len,.021,.031,stall)
        }
      }
    }
    f.box(u,sill-.049,depth/2,l,.096,depth+.126,foot?base:stall)
    edge(a,b,sill)
    const pane=face(plane,0,glass+.13)
    clearPane(pane,u+(left-right)/2,(sill+rail)/2,l-left-right,H)
    for(const [i,v] of axes.entries()){
      f.box(v,(sill+rail)/2,glass,bar,H,.086,frame)
      for(const k of [-1,1])f.box(v+k*bar*.379,(sill+rail)/2,glass+.045,.008,H,.009,frame)
      for(const y of [sill+.061,rail-.087])
        f.box(v,y,glass+.009,bar+.047,.061,.116,frame)
      if(i>0){
        const size=v-axes[i-1],x=v-size/2
        if(transom){
          f.box(x,transom,glass+.008,size,.062,.094,frame)
          f.box(x,transom-.016,glass+.054,size,.009,.012,brass)
          for(let j=1;j<steps;j++)
            f.box(x+size*(j/steps-.5),(transom+rail)/2,glass,.019,rail-transom,.034,frame)
        }
      }
    }
    for(const [end,sign,offset] of [[a,1,left],[b,-1,right]]){
      if(offset===0){
        f.box(end,(sill+rail)/2,glass/2,.052,H,glass+.038,frame)
        continue
      }
      const angle=-sign*Math.atan2(glass-.151,offset),span=Math.hypot(glass-.151,offset)
      const cheek=face(plane,end+sign*offset/2,(glass+.151)/2,angle)
      clearPane(face(cheek,0,.13),0,(sill+rail)/2,span,H)
      if(transom)cheek.box(0,transom,0,span,.059,.066,frame)
      f.box(end,(sill+rail)/2,.158,bar,H,.089,frame)
    }
    const shelf=shelfFittings(plane,trade==='drugs'||trade==='jars')
    const d=l-left-right-.091,centre=u+(left-right)/2
    windowDressing(plane,centre,d,axes.length-1,{trade,shelves:shelves.length})
    for(const [j,y] of shelves.entries()){
      shelf(centre,d,y,j)
      const n=Math.max(1,Math.floor((d-.092)/spacing))
      for(let i=0;i<n;i++)goods(plane,centre+(i+.5-n/2)*spacing,y+.0225,i,j,
        {trade,shelves:shelves.length,spacing})
    }
  }
  function blind(a,b,colour,striped=false,projection=2.04){
    shopBlind(front,{id:id+'-blind',x:x+(a+b)/2,width:b-a,tint:colour,striped,
      head:[rail+.059,depth+.119],pivot:[2.108,depth+.061],rail:[2.491,projection]})
  }
  return {f,plane,head,pier,entry,light,blind}
}

// The iron shoulders spring into a horizontal flat, leaving a
// three-sided little pane in each corner. A separate throat under
// each collar keeps the post legible in silhouette along the glass.
export function shoulder(f,a,b,head,z,paint,drop,flat){
  const r=(b-a-flat)/2
  for(const k of [-1,1]){
    const x=k<0?a:b,y=head-drop
    f.box(x,y,z,.121,.049,.127,paint)
    f.box(x,y-.036,z,.099,.023,.113,paint)
    f.cyl(x,y-.051,z,.047,.032,.039,paint,12)
    const point=t=>[x-k*r*(1-Math.cos(t)),y+drop*Math.sin(t),z]
    for(let i=0;i<17;i++)f.beam(...point(i*Math.PI/34),...point((i+1)*Math.PI/34),.036,paint)
    f.box(x-k*r,head+.079,z,.033,.161,.038,paint)
  }
  f.box((a+b)/2,head,z,flat,.043,.057,paint)
}

export const shopPlinth=red
