import * as T from 'three'
import {building} from '../../architecture/building.js'
import {crossGable} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {face,run,stack,iron,trim,slate,pi,sides} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {facingDepth} from '../../core/facade.js'

// Gloucester Green immediately before the new school. OS 1:2500 revision
// 1900, Oxford Archaeology, Worcester Street Car Park, fig.10. The later
// bus station sheet has already lost the buildings on the Red Lion island.
const plan='OS 1900, Worcester Street Car Park, fig.10. '
const rubble=material('rubble','#b7a688'),lime=material('render','#cebea1')
const brick=material('brick','#925640'),stock=material('brick','#aa7453')
const stone=material('ashlar','#c5b69a'),green='#324b40',oak='#564435',tile='#815044'

function light(f,id,x,y,width,height,lights=2,rows=4,kind='sash',paint=trim){
  f.opening({id,x,y,width,height,kind,lights,rows,trim:paint,sill:stone})
}

function gutter(f,h,x){
  f.box(0,h-.057,.151,f.w+.09,.103,.127,iron)
  f.cyl(x,h/2,.13,.058,.058,h,iron,8)
  f.cyl(x,h-.2,.13,.123,.064,.214,iron,8)
  for(let y=.58;y<h-.58;y+=2.36)f.box(x,y,.089,.175,.055,.184,iron)
}

// Honey's account reproduced in Oxford Drinker 129 p.24 describes a blue
// pig in stained glass, framed in wood. The lead lines, ironwork and the
// animal's outline are a reconstruction. Both sides share one glass panel.
function pigSign(f){
  const x=-1.42,y=3.76,z=1.36
  f.part('pig-sign',{kind:'sign',x,y,z,width:.15,height:1.16,projection:2.12})
  f.box(x,4.75,1.05,.066,.087,2.16,iron)
  f.beam(x,5.29,.04,x,4.75,1.93,.05,iron)
  for(const k of sides){
    f.box(x,y+k*.57,z,.136,.106,1.53,oak)
    f.box(x,y,z+k*.71,.136,1.08,.104,oak)
    f.box(x,4.55,z+k*.49,.031,.39,.036,{ornament:iron})
  }
  const quad=mouldings(f),leaded=new T.Color('#33403e'),blue=new T.Color('#305678')
  const pane=new T.Color('#c6caa9'),rim=new T.Color('#aa8b49')
  const at=(u,v)=>[x,y+v,z+u]
  quad(pane,at(-.665,-.529),at(.665,-.529),at(.665,.529),at(-.665,.529))
  for(const k of sides){
    const p=(u,v)=>[x+k*.012,y+v,z+u]
    const bar=(a,b,c,d,w,col)=>{
      const t=w/Math.hypot(c-a,d-b),u=(d-b)*t,v=(a-c)*t
      quad(col,p(a+u,b+v),p(a-u,b-v),p(c-u,d-v),p(c+u,d+v))
    }
    for(const j of sides){
      bar(-.65,j*.462,.65,j*.462,.023,rim)
      bar(j*.605,-.51,j*.605,.51,.021,rim)
      for(const i of sides)bar(i*.604,j*.12,i*.25,j*.46,.009,leaded)
    }
    const hide=[[-.55,-.07],[-.44,.065],[-.38,.17],[-.41,.296],[-.26,.202],
      [-.11,.235],[.147,.218],[.353,.17],[.441,.046],[.398,-.124],[.303,-.162],
      [.17,-.176],[-.151,-.18],[-.329,-.137],[-.526,-.161]]
    for(let i=0;i<hide.length;i++)quad(blue,p(0,0),p(...hide[i]),p(...hide[(i+1)%hide.length]))
    for(const u of [-.26,.26])quad(blue,p(u-.057,-.15),p(u+.062,-.15),p(u+.018,-.295),p(u-.056,-.295))
    bar(.396,.088,.489,.194,.018,blue)
    bar(.487,.207,.553,.139,.016,blue)
    quad(pane,[x+k*.022,y+.034,z-.388],[x+k*.022,y+.054,z-.366],[x+k*.022,y+.008,z-.35])
  }
}

// Bellamy's lettering lies below the loft window, on the gable
// itself. The eaves either side fall below the top of the board.
function dormer(f,market){
  const w=market?3.68:3.12,d=market?2.99:1.75,eaves=6.67,rise=market?2.28:1.97
  const wall=market?rubble:lime
  const g=crossGable(f,'dormer',{x:0,z:.19,width:w,base:5.53,eaves,rise,depth:d,wall,cover:slate,coping:oak})
  for(const k of sides){
    g.box(k*(w/2-.072),6.1,-(d+facingDepth)/2,.144,1.14,d-facingDepth,wall)
  }
  light(g,'loft',0,6.99,1.49,.97,3,3,'casement',green)
  if(market){
    g.box(0,5.89,.071,3.21,1.06,.147,oak)
    g.sign('BLUE PIG',0,6.05,.155,3.07,.57,green,'#ecdaa3',0,{font:'roman',style:'oak'})
    g.box(0,6.46,.106,3.32,.087,.243,oak)
  }
}

function bluePig(base){
  // Bellamy looks across the pens at what the catalogue calls the
  // back. Retain Honey's two west doors. The roof storey is within
  // the steep pitch, with one broad light directly below the sign.
  const {front:f,ends}=streetRange({
    id:'gloucester-green/blue-pig',
    depth:5.63,eaves:5.78,wall:rubble,roof:{rise:3.18,cover:slate},gableEnds:sides,period:1900,
    source:plan+'Bellamy POX0102986 (1900), signed gable and stonework. Oxford Drinker 129 p.24 quoting Honey on the two doors and glass pig.',
    inferred:'Bay widths, roof pitch, joinery, lower openings obscured by market buildings and placement of glass sign.'
  },base)
  f.course({y:.187,height:.55,z:.012,depth:.131,material:stone})
  for(const k of sides){
    f.door({id:k<0?'north-door':'south-door',x:k*2.29,width:.983,height:2.16,sill:.116,
      paint:green,trim,kind:'panelled',fanlight:'square',fanHeight:.364})
    light(f,'bar-'+k,k*.83,1.691,1.39,1.818,3,4,'fixed',green)
    f.box(k*.83,.47,.025,1.45,.42,.139,green)
    for(let i=-1;i<=1;i++)f.box(k*.83+i*.45,.47,.101,.38,.292,.046,'#283e35')
    stack(f,k*2.57,8.76,-2.83,2,brick)
  }
  light(f,'chamber',0,4.48,1.84,1.31,3,3,'casement')
  const court=ends[-1]
  court.door({id:'yard-door',x:-1.65,width:1.03,height:2.04,paint:green,kind:'boarded'})
  light(court,'pantry',.94,1.94,1.28,1.17,3,3,'casement')
  light(court,'stair',-1.65,3.94,.84,1.22)
  light(court,'parlour',.94,4.39,1.26,1.51)
  light(court,'attic',.32,6.81,1.06,1.16)
  const end=ends[1]
  for(const [i,y] of [1.7,4.39,6.81].entries())
    light(end,'return-'+i,0,y,i===2?.897:1.37,i===2?.99:1.592,2,i===2?2:4)
  for(const k of sides)end.beam(k*2.85,5.76,.061,0,8.94,.061,.143,oak)
  gutter(f,5.78,f.w/2-.184)
  dormer(f,true)
  pigSign(f)
}

// Bellamy POX0102986, left of the Blue Pig. The lower corner
// block has a hip and a blank upper panel over the broad sash.
function corner(f){
  const w=2.8,d=3.24,h=4.86,wall=material('render','#ae9980')
  const b=building(f,{id:'gloucester-green/island-green',period:1900,width:w,depth:d,eaves:h,
    wall,roof:{kind:'hipped',rise:1.15,cover:slate},source:plan+'Bellamy POX0102986, 1900.',
    inferred:'Division from north range, height, colour, yard door and return glazing.'})
  f.block(0,-d/2,w,d)
  f.box(0,(h-.8)/2,-d/2,w-2*facingDepth,h+.8,d-2*facingDepth,wall)
  const front=b.elevation('front',f,{base:-.8,skin:true})
  light(front,'sash',0,1.54,1.56,1.42,3,3)
  for(const k of sides){
    const side=b.elevation(k>0?'yard':'party',face(f,k*w/2,-d/2,k*pi/2),{width:d,base:-.8,skin:true})
    if(k>0)light(side,'upper',0,3.66,.91,1.05)
  }
  const rear=b.elevation('rear',face(f,0,-d,pi),{base:-.8,skin:true})
  rear.door({id:'yard',width:.94,height:2.04,kind:'boarded',paint:green})
  light(rear,'stair',0,3.53,.86,.96)
  front.course({y:2.61,height:.13,z:.044,depth:.125,material:oak})
  gutter(front,h,-1.28)
  const quad=mouldings(f,3200),roof=new T.Color(slate)
  for(const k of sides){
    const a=[-k*(w/2+.12),h,-d/2+k*(d/2+.12)],c=[-a[0],h,a[2]]
    const peak=[0,h+1.15,-d/2+k*(d-w)/2]
    quad(roof,a,c,peak)
    quad(roof,c,[-a[0],h,-d-a[2]],[0,peak[1],-d-peak[2]],peak)
    for(const p of [a,c])f.beam(...p,...peak,.086,iron)
  }
}

// Fig. 10, east of the cattle pens. On the roughly 300 by 480 pixel
// island in the enlarged crop the court breaks the west side between
// 190 and 320 down. Its east wall is halfway across. Keep the opening
// rather than continuing the PH north to the tenements. The later
// omnibus-station sheet retains only the street edges here.
function island(){
  const base=run(84.73,60.79,86.32,78.37)
  // Local distances south along the lane, then east into the plot.
  const at=(south,east,yaw=0)=>face(base,south-base.w/2,-east,yaw)
  const width=8.71,cut=11.49,cap=3.04
  function range(id,p,w,depth,eaves,rise,wall,cover,gableEnds){
    p.w=w
    return streetRange({id:'gloucester-green/island-'+id,depth,eaves,wall,
      roof:{rise,cover},gableEnds,source:plan+'Island by the PH on Red Lion Square.',
      period:1900,inferred:'Court boundary, tenement divisions, roof forms and joinery.'},p)
  }
  const pub=at((base.w+cut)/2,0)
  pub.w=base.w-cut
  bluePig(pub)

  const north=range('north',at(0,width/2,-pi/2),width,cap,6.12,1.61,brick,slate,sides)
  const n=north.front
  n.door({id:'door',x:2.96,width:1.02,height:2.08,paint:green})
  for(const x of [-2.88,-.96,.91])light(n,'ground-'+x,x,1.64,1.13,1.45)
  for(const x of [-2.88,-.96,.91,2.96])light(n,'upper-'+x,x,4.59,1.04,1.39)
  for(const k of sides)light(north.ends[k],'return',0,4.59,1.08,1.42)
  light(north.rear,'court',-.49,4.63,.69,1.14)
  gutter(n,6.12,-4.09)
  stack(n,-2.16,7.59,-cap/2,2,brick)

  corner(at((cap+5.84)/2,0))
  const shed=range('washhouse',at(7.21,1.02,pi/2),2.04,1.37,2.86,.92,rubble,slate,[-1])
  shed.front.door({id:'washhouse',width:.91,height:1.99,paint:oak,kind:'boarded'})
  shed.ends[-1].course({y:.27,height:.62,z:.011,depth:.091,material:stone})

  const east=range('east',at((cap+cut)/2,width,pi),cut-cap,4.23,6.76,1.94,lime,tile)
  const e=east.front,r=east.rear
  e.door({id:'door',x:-3.21,width:.97,height:2.12,paint:oak})
  for(const x of [-1.24,.89,3.04])light(e,'ground-'+x,x,1.65,1.19,1.46)
  for(const x of [-3.21,-1.24,.89,3.04])light(e,'upper-'+x,x,5.07,1.11,1.48)
  gutter(e,6.76,3.94)
  stack(e,.02,8.52,-2.12,2,brick)
  r.door({id:'court',x:.39,width:.94,height:2.05,paint:green,kind:'boarded'})
  light(r,'scullery',-1.66,1.84,.91,1.06,2,3,'casement')
  light(r,'kitchen',2.16,1.74,1.14,1.45)
  for(const x of [-2.46,.39,2.52])light(r,'room-'+x,x,5.12,1.06,1.37)
  gutter(r,6.76,-3.81)

  // Minn POX0102982 (13 June 1913, thumbnail only), looking
  // from the south-east. Pale wall and a centred gable facing the
  // lane. The small print does not resolve the door joinery.
  const tail=range('square',at((base.w+cut)/2,width,pi),pub.w,width-5.63,5.78,2.96,lime,slate,[-1])
  tail.front.door({id:'door',width:1.02,height:2.17,paint:green,fanlight:'square',fanHeight:.32})
  for(const x of [-1.91,1.91]){
    light(tail.front,'ground-'+x,x,1.69,1.07,1.49)
    light(tail.front,'upper-'+x,x,4.38,1.06,1.43)
  }
  light(tail.front,'landing',0,4.38,.91,1.19)
  for(const y of [1.74,4.38])light(tail.ends[-1],'return-'+y,0,y,1.08,1.39)
  gutter(tail.front,5.78,-2.83)
  dormer(tail.front,false)
}

// South of the main aisle. The inner rectangle and outer pen boundary on
// the 1900 plan match the long, top-lit room and lower skirt in Aerofilms
// EPW024628 (1928). Leave the covered walk outside the core accessible.
function settlingRoom(){
  const f=run(20.44,89.79,31.35,90.63),w=f.w,d=7.34,h=4.97,rise=2.22
  const b=building(f,{id:'gloucester-green/settling-room',period:1900,width:w,depth:d,eaves:h,
    wall:stock,source:plan+'Taunt POX0116265 (1890–1900), POX0087580, east hip and verandah. Oxford Civic Society, Changing Oxford, p.35, settling room.',
    inferred:'Height from east bay proportions, other elevations, lantern construction, paint and doors.',
    roof:{kind:'hipped',rise,cover:slate}})
  f.box(0,(h-.62)/2,-d/2,w-2*facingDepth,h+.62,d-2*facingDepth,stock)
  const a=8.18,c=5.75
  // The OS hatch extends to the covered perimeter. Only the room
  // and the individual posts below obstruct the public walk.
  f.footprint(0,-d/2,2*a,2*c)
  f.block(0,-d/2,w,d,false)
  b.part('canopy',{kind:'canopy',x:0,y:2.96,width:a*2,depth:c*2,height:.57})
  // Open hipped apron and four upper roof pitches. The two rings meet at
  // the wall, leaving a band of fixed lights above the canopy on all sides.
  const quad=mouldings(f,3200),roof=new T.Color(slate),edge=new T.Color(iron)
  function ring(x,z,y){
    return [[-x,y,-d/2+z],[x,y,-d/2+z],[x,y,-d/2-z],[-x,y,-d/2-z]]
  }
  const edgeLow=ring(a,c,2.675),edgeHigh=ring(a,c,2.786)
  const neck=ring(w/2-.03,d/2-.03,3.24)
  const eaves=ring(w/2+.22,d/2+.22,h+.07)
  f.box(0,h+.027,-d/2,w+.44,.093,d+.44,green)
  const ridge=ring((w-d)/2,0,h+rise)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    quad(edge,edgeLow[i],edgeLow[j],edgeHigh[j],edgeHigh[i])
    quad(roof,edgeHigh[i],edgeHigh[j],neck[j],neck[i])
    if(i%2)quad(roof,eaves[i],eaves[j],ridge[j])
    else quad(roof,eaves[i],eaves[j],ridge[j],ridge[i])
    f.beam(...eaves[i],...ridge[i],.107,iron)
    f.beam(...edgeHigh[i],...neck[i],.079,iron)
  }
  f.box(0,h+rise,-d/2,w-d+.1,.132,.154,iron)
  // The short end faces the camera across the eastern pens. A little
  // triangular vent breaks the near hip below the ridge lantern.
  const end=w/2-1.12,base=h+.07+(rise-.07)*1.34/(d/2+.22)
  const toe=[end,base,-d/2-.54],heel=[end,base,-d/2+.54]
  const apex=[end,base+.49,-d/2],back=[end-.49*(d/2+.22)/(rise-.07),base+.49,-d/2]
  quad(edge,toe,heel,apex)
  for(const point of [toe,heel]){
    quad(roof,point,apex,back)
    f.beam(...point,...apex,.077,green)
  }
  f.beam(...toe,...heel,.067,green)
  const y=h+rise,z=-d/2
  b.part('lantern',{kind:'lantern',x:0,y:y+.91,z,width:1.21,depth:1.21,height:1.82})
  f.box(0,y+.035,z,1.03,.77,1.03,green)
  f.box(0,y+.407,z,1.15,.102,1.15,iron)
  f.box(0,y+.775,z,.92,.65,.92,'#3d4543')
  for(const k of sides){
    for(const j of sides)f.box(k*.46,y+.775,z+j*.46,.087,.68,.087,green)
    f.box(0,y+.775,z+k*.47,.046,.68,.051,green)
    f.box(k*.47,y+.775,z,.051,.68,.046,green)
  }
  f.box(0,y+1.142,z,1.19,.11,1.19,green)
  // Batch the cap and pointer with the roof. Retain the fine ironwork
  // at close range even on mobile.
  const rim=ring(.643,.643,y+1.197),peak=[0,y+1.94,z]
  for(let i=0;i<4;i++)quad(roof,rim[i],rim[(i+1)%4],peak)
  const vane={ornament:iron}
  f.box(0,y+2.39,z,.048,1.12,.048,vane)
  f.box(0,y+2.72,z,1.04,.037,.039,vane)
  f.box(-.39,y+2.72,z,.237,.166,.042,vane)
  quad(edge,[.36,y+2.62,z],[.62,y+2.72,z],[.36,y+2.82,z])
  for(const k of sides){
    const g=k===1?f:face(f,0,-d,pi)
    const side=face(f,k*w/2,-d/2,k*pi/2)
    for(const [name,p,width,n] of [[k===1?'south':'front',g,w,5],[k===1?'east':'west',side,d,3]]){
      const s=b.elevation(name,p,{width,base:-.62,skin:true})
      s.course({y:.17,height:.51,z:.024,depth:.106,material:stone})
      s.box(0,h-.061,.077,width+.27,.129,.232,green)
      const bays=n===3?6:8,spacing=(width-.3)/bays
      for(let i=0;i<bays;i++){
        const x=(i-(bays-1)/2)*spacing
        light(s,'clerestory-'+i,x,3.987,spacing-.186,1.052,2,2,'fixed',green)
      }
      // The pale tablet is legible as a shape only.
      if(name==='east')s.box(0,4.722,.081,.715,.346,.121,stone)
      for(let i=0;i<n;i++){
        const x=(i-(n-1)/2)*(width-.3)/n
        if(i===2&&n===5){
          s.door({id:'entry',width:1.62,height:2.327,sill:.087,paired:true,kind:'glazed',paint:green})
          s.box(0,2.525,.045,1.985,.139,.248,stone)
        }else light(s,'sash-'+i,x,1.644,1.281,1.531,3,4,'sash',green)
      }
    }
    // Posts sit inside the drip line. Corners belong to the long sides.
    for(const [p,half,z,n] of [[g,a-.28,c-d/2-.27,5],[side,c-.27,a-w/2-.28,3]]){
      p.box(0,2.649,z,half*2+.13,.183,.154,green)
      const start=n===5?0:1
      for(let i=start;i<=n-start;i++){
        const x=(2*i/n-1)*half
        p.cyl(x,1.284,z,.066,.094,2.646,green,8)
        p.cyl(x,.124,z,.135,.152,.347,iron,8)
        p.cyl(x,2.465,z,.165,.078,.208,green,8)
        p.obstacle(x,z,.235,.235)
        for(const j of sides)if(i+j>=0&&i+j<=n)
          p.beam(x,2.107,z,x+.537*j,2.59,z,.068,{ornament:green})
      }
    }
  }
}

function mortuary(){
  const {front:f,rear,ends}=streetRange({
    id:'gloucester-green/mortuary',period:1900,from:[18.92,104.27],to:[29.74,105.31],
    depth:7.01,eaves:3.91,wall:brick,roof:{rise:2.27,cover:slate},gableEnds:sides,
    source:plan+'Mortuary label and hatching on the south boundary of the pens.',
    inferred:'Gabled roof, vents, high-level windows, materials and boarded doors.'})
  f.door({id:'double',sill:.068,width:2.29,height:2.838,paint:oak,kind:'boarded',paired:true,trim:stone})
  f.box(0,3.058,.029,2.78,.233,.261,stone)
  for(const k of sides){
    for(const wall of [f,rear])light(wall,'high-'+k,k*3.37,2.52,1.359,1.139,3,3,'casement',green)
    const end=ends[k]
    light(end,'high',0,2.52,1.359,1.139,3,3,'casement',green)
    end.part('vent',{kind:'vent',x:0,y:4.63,width:1.324,height:.856})
    end.cut(0,4.63,1.324,.856)
    end.box(0,4.63,-.131,1.323,.855,.024,iron)
    for(let i=-3;i<=3;i++)end.box(0,4.63+i*.116,-.028,1.328,.04,.192,oak,0,0,.49)
    for(const j of sides)end.beam(j*3.537,3.85,.084,0,6.135,.084,.131,trim)
  }
  for(const s of [f,rear]){
    s.course({y:.123,z:.016,height:.484,depth:.118,material:stone})
    s.box(0,3.46,.019,s.w,.117,.178,stock)
    gutter(s,3.91,-s.w/2+.19)
  }
}

export function greenFront(){
  island()
  settlingRoom()
  mortuary()
}
