import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {crossGable} from '../../architecture/gable.js'
import {streetRange,stoneLight,projection} from '../../architecture/stoneRange.js'
import {face,pi,sides,stack,arch} from '../../architecture/range.js'
import {facingDepth} from '../../core/facade.js'

const stone=material('rubble','#c3b295'),trim='#ddccad',base=material('ashlar','#a29178')
const lead='#58585a',slate='#5c5852',iron='#2e3231',brick=material('brick','#984f39')
const stucco=material('render','#dfd1bb'),oak='#503829'
const source='OS 1876 in Graham, Oxoniensia 84 (2019), fig. 5, and 25-inch sheet. EA 1m DSM and Earth roof plan. '
const walks='Oxford Heritage Walks 5 pp.13,16–17.'
const inferred='Rear openings, doors, colours and roof vents'

function plane(s,x,z,X,Z){
  const a=(x+X)/2,b=(z+Z)/2
  const f=placed(s.level(a,b),a,b,Math.atan2(z-Z,X-x),0)
  f.w=Math.hypot(X-x,Z-z)
  return f
}
function plot(id,depth,eaves,wall,rise,cover,reference=walks,estimate=inferred){
  return {id:'tower-hill/'+id,period:1907,depth,eaves,wall,roof:{rise,cover},
    source:source+reference,inferred:estimate,gableEnds:sides}
}
function sash(f,id,x,y,width=1.32,height=1.94,lights=3){
  f.opening({id,kind:'sash',x,y,width,height,lights,rows:4})
  f.box(x,y+height/2+.094,.027,width+.24,.151,.175,base)
}
function door(f,x,sill,width,height,paint=oak){
  f.door({id:'entry-'+x,x,sill,width,height,paint,kind:'boarded',paired:width>1.4})
  for(const t of [.24,.77])f.box(x,sill+t*height,.013,width*.89,.076,.057,iron)
  f.box(x,sill-.04,.22,width+.64,.156,.51,base)
}
function boundary(f,depth,h,wall,id){
  const w=f.w
  f.block(0,-depth/2,w,depth)
  f.box(0,h/2-1,-(depth+facingDepth)/2,w,h+2,depth-facingDepth,wall)
  const b=building(f,{...plot(id,depth,h,wall,0,trim),width:w})
  const g=b.elevation('front',f,{base:-2,skin:true})
  g.box(0,h+.063,-depth/2,w,.167,depth+.19,trim)
  return g
}
function dormer(f,id,x,z,width,base,eaves,rise,depth,wall,cover,coping){
  // The sides disappear into the pitch behind the attic sash.
  for(const k of sides)f.box(x+k*(width/2-.069),(base+eaves)/2,z-depth/2,.138,eaves-base,depth,wall)
  return crossGable(f,id,{x,z,width,base,eaves,rise,depth,wall,cover,coping})
}

export function towerHill(s){
  const range=(id,line,...spec)=>streetRange(plot(id,...spec),plane(s,...line))
  const west=plane(s,367.43,525.72,360,526.12)
  const wing=face(west,west.w/2,-7.505,pi/2)
  wing.w=15.01
  const court=streetRange(plot('west',west.w,7.27,stone,3.92,slate),wing).ends[-1]
  for(const u of [-1.56,1.56])for(const y of [1.86,5.34])stoneLight(court,'room-'+u+'-'+y,u,y,1.25,1.67,2)
  stoneLight(court,'attic',0,8.63,.64,1.28,1)
  const wall=boundary(plane(s,380.21,525.41,367.43,525.72),.49,2.76,base,'west-wall')
  door(wall,-3.61,.12,1.47,2.23)
  for(const [x,z,h] of [[368,550,7.6],[374,554,5.86],[363,547,4.3]])tree(s,x,z,h)
  s.box(371,.037,549.6,16.22,.074,12.11,'#788345',.031)

  // Christ Church Cathedral School, H.W. Moore 1892. The middle
  // gable breaks forward. The other two stand back on the pitch.
  const schoolSource="OHC City Engineer's Plan 2013 (Old Series), cited in Oxford Heritage Walks 5 p.13."
  const {front:school,model}=range('school',[343.43,568.59,328.87,566.98],6.18,7.18,brick,3.91,slate,schoolSource)
  for(const u of [-4.6,0,4.6]){
    const centre=u===0,w=centre?4.38:3.17,z=centre?.68:-.27,y=centre?8.15:8.65
    const lower=centre?projection(model,'centre',face(school,0,z),{width:w,base:-1.33,top:y,depth:z,wall:brick}):school
    if(centre)lower.block(0,-z/2,w,z)
    const g=dormer(school,'gable-'+u,u,z,w,centre?y:7.41,y,centre?2.9:2.06,3.17+z,brick,centre?'#7e4639':slate,trim)
    for(const h of [3.42,6.33])lower.box(u,h,.04,centre?w:4.61,.18,.45,base)
    for(const h of [2.04,5.07])stoneLight(lower,'class-'+u+'-'+h,u,h,centre?3.23:2.55,1.81,centre?5:4)
    stoneLight(centre?lower:g,'attic',0,centre?7.19:8.53,centre?3.12:2.21,1.23,centre?5:4)
  }
  for(const k of sides){
    school.box(6.88*k,3.51,.17,.61,7.37,.63,brick)
    school.box(6.88*k,7.15,.13,.79,.23,.77,trim)
  }
  const classes=range('playground',[328.2,573.12,325.85,594.31],14.61,7.78,brick,3.26,'#864934',schoolSource,
    'Playground elevations and roof lights')
  for(const f of [classes.front,classes.rear]){
    for(const y of [.45,3.73,7.12])f.box(0,y,.061,f.w,.19,.29,base)
    for(let i=-2;i<=2;i++){
      const x=i*4.09
      for(const y of [1.92,5.31])stoneLight(f,'class-'+i+'-'+y,x,y,2.36,2.33,4)
      f.box(x-1.83,3.91,.13,.47,8.13,.51,brick)
      if(i%2){
        const g=dormer(f,'gable-'+i,x,.11,2.57,7.25,9.02,1.72,3.19,brick,slate,base)
        stoneLight(g,'attic',0,8.49,1.74,1.14,3)
      }
    }
    for(const u of [-8.94,8.94]){
      f.box(u,9.18,-3.53,.89,5.22,1.36,brick)
      f.box(u,11.69,-3.53,1.24,.27,1.65,trim)
      for(const d of sides)f.cyl(u,12.19,-3.53+d*.35,.18,.206,.81,brick,8)
    }
  }
  const garden=boundary(plane(s,344.05,563.17,329.62,561.6),.41,1.31,brick,'school-wall')
  for(let j=0;j<64;j++)garden.box((j-31.5)*.22,1.72,-.23,.038,.91,.04,iron)
  garden.box(0,2.02,-.23,14.31,.048,.059,iron)
  for(const k of sides){
    garden.box(k*7,1.01,-.21,.58,2.31,.58,brick)
    garden.box(k*7,2.16,-.21,.72,.17,.72,trim)
  }
  tree(s,332,565,4.55)
  tree(s,345.5,582,7.56)

  // No.1 and Slaughter House, HE 1369350. No.2's upper storey was
  // replaced in 1933. The three earlier divisions are conjectural.
  const first=range('brewer-1',[361.49,565.17,350.4,563.99],7.15,7.21,stone,3.71,lead,'NHLE 1369350').front
  const loft=crossGable(first,'gable',{x:-1.57,z:.06,width:4.68,eaves:7.21,rise:3.69,depth:3.63,wall:stone,cover:lead})
  stoneLight(loft,'attic',0,8.29,2.29,1.32,3)
  for(const u of [-4.46,-1.57,2.39]){
    stoneLight(first,'room-'+u,u,5.15,u<-4?1.03:2.41,1.78,u<-4?2:3)
    if(u<-4)door(first,u,.17,1.27,2.49)
    else stoneLight(first,'ground-'+u,u,1.92,2.33,1.67,3)
  }
  const back=range('slaughter-house',[352.89,571.45,351.47,583.78],8.23,7.31,stone,3.8,lead,'NHLE 1369350').front
  for(const u of [-3.96,0,3.96])for(const h of [1.98,5.26])stoneLight(back,'room-'+u+'-'+h,u,h,1.92,1.51,3)
  const second=range('brewer-2',[377.15,566.89,361.49,565.17],7.06,7.11,stone,3.46,slate).front
  const upper=projection(second,'render',face(second,0,.22),{width:second.w,base:3.61,top:7.04,depth:.22,wall:stucco})
  for(let i=-1;i<=1;i++){
    const u=i*5.16
    door(second,u-1.38,.12,1.13,2.4)
    stoneLight(second,'ground-'+i,u+.79,1.81,2.15,1.49,3)
    sash(upper,'room-'+i,u,5.13,1.67,1.97,2)
    const g=dormer(second,'gable-'+i,u,-.06,1.71,6.86,8.32,1.13,1.94,stucco,slate,base)
    sash(g,'attic',0,7.89,1.14,.87,2)
  }
  // Westminster Yard and the lane below it. Disposition follows the map.
  function cottages(x,z,X,Z,d,n,side,col){
    const f=range('court-'+x,side<0?[X,Z,x,z]:[x,z,X,Z],d,5.87,col,1.84,slate).front
    for(let i=0;i<n;i++){
      const u=((i+.5)/n-.5)*f.w
      for(const y of [1.58,4.37])sash(f,'room-'+i+'-'+y,u+.71,y,1.17,1.46,2)
      door(f,u-1.16,.09,.87,2.11)
      if(i%2===1)stack(f,u-f.w/(2*n),7.83,-d/2,2,brick)
    }
  }
  cottages(369.02,576.64,385.85,578.12,5.14,3,-1,stone)
  cottages(356.57,592.19,384.62,593.52,6.53,6,1,stucco)
  cottages(351.14,599.58,384.41,598.01,5.29,7,-1,brick)
  cottages(347.92,639.23,380.31,640.78,6.26,6,-1,stucco)
  cottages(335,650.05,390.89,651.76,6.52,10,-1,brick)
  oldPalace(s)
  // Brewer Street industrial backs. The OS marks malt houses here.
  const {front:malt,ends}=range('malt',[310.63,559.67,287.55,557.18],11.53,7.27,stone,3.79,slate)
  for(const u of [-3.17,0,3.17])stoneLight(ends[-1],'room-'+u,u,5.79,1.68,1.56,2)
  for(let i=-2;i<=2;i++){
    const u=i*4.23
    stoneLight(malt,'loft-'+i,u,5.36,1.67,1.74,2)
    if(i)door(malt,u,.21,1.36,2.57)
    else door(malt,0,.07,3.58,3.41)
  }
  for(const [x,z,X,Z,d,h] of [[304.05,617.63,309.31,571.3,5.76,5.47],
    [258.11,609.43,289.35,609.52,7.41,5.74],[258.14,580.25,259.91,601.98,4.09,4.77],
    [257.69,578.79,279.87,580.12,8.12,5.93],[286.81,557.12,267.57,555.27,8.63,6.24]]){
    const f=range('malt-'+x,[x,z,X,Z],d,h,brick,d*.34,slate).front
    const n=Math.round(f.w/4.13)
    for(let j=0;j<n;j++){
      const u=(j+.5-n/2)*f.w/n
      f.opening({id:'vent-'+j,x:u,y:h-1.06,width:1.24,height:1.23,lights:1,rows:1,kind:'fixed',trim:oak})
      for(let k=-2;k<=2;k++)f.box(u,h-1.06+k*.23,.08,1.34,.11,.17,oak,0,0,.48)
      if(j%3===1)door(f,u,.08,2.22,2.84)
    }
    if(d>7){
      f.box(0,h+.32*d,-d/2,2.03,1.43,2.04,base)
      f.cyl(0,h+.32*d+1.48,-d/2,.32,1.89,1.66,lead,4)
    }
  }
  for(const [x,z,X,Z,h] of [[311.1,618.59,331.58,620.84,2.33],
    [331.49,620.84,336.14,620.99,2.24],[346.38,622.39,383.19,626.73,2.13],
    [346.38,622.39,347.96,603.1,2.07],[383.19,626.73,384.14,614.23,1.82],
    [377.15,566.89,392.42,568.73,2.31],[348.21,637.37,346.05,628,1.94],
    [346.05,628,376.56,631.16,1.96],[331.42,645.23,348,645.95,1.76],
    [316.21,645.42,320.92,645.11,1.62],[329.32,645.09,331.42,645.23,1.62]]){
    boundary(plane(s,x,z,X,Z),.44,h,base,'wall-'+x+'-'+X)
  }
  cottages(336.14,620.99,346.38,622.39,13.71,2,1,stone)
  cottages(373.97,613.81,385.42,613.94,7.84,2,1,brick)
  cottages(251.7,555.47,268.38,556.11,8.05,3,-1,stucco)
  cottages(240.87,554.63,251.7,555.47,8.16,2,-1,stone)
  cottages(243.11,617.01,244.28,564.01,6.22,9,-1,brick)
  cottages(252.39,623.67,276.54,620.31,6.03,5,-1,stucco)
  cottages(277.08,620.57,302.91,622.57,6.68,5,-1,brick)
  const {front:clark,rear:clarkBack}=range('clark',[316.32,635.59,330.6,635.21],10.93,6.74,stucco,2.62,lead)
  for(const k of sides){
    const bay=projection(clark,'bay-'+k,face(clark,k*4.3,1.03),{width:3.87,depth:1.03,base:-1.42,top:6.59,wall:stucco})
    bay.block(0,-.515,3.87,1.03)
    clark.box(k*4.3,6.67,.55,4.21,.25,1.34,lead)
    for(const y of [2.12,5.09]){
      sash(bay,'room-'+y,0,y,2.68,1.91)
      for(const u of [1.69,4.96])sash(clarkBack,'room-'+k*u+'-'+y,k*u,y)
    }
    clark.box(k*1.82,1.21,10.01,.59,2.64,.59,stone)
    clark.box(k*1.82,2.61,10.01,.86,.21,.86,trim)
  }
  door(clark,0,.62,1.34,2.57)
  sash(clark,'landing',0,5.17)
  for(let j=0;j<4;j++)clark.box(0,.07+j*.151,1.43-j*.34,2.17,.19,.58,stone)
  for(const [x,z,h] of [[365,618,5],[376,622,6.19],[318,611,6.22],[330,641,5.69],
    [339,636,4.78],[312,639,6.36],[271,597,6.97],[353.4,614.2,5.4]])tree(s,x,z,h)
}

// Rose Place, 1907. POX0251521 (c.1908) gives the return and garden
// gate. POX0064498 shows the three lower oriels between the projecting
// shop and the two narrower west gables. POX0078776 (1901) confirms
// the flat shop roof. Omit the reinstated windows in POX0410035.
function oldPalace(s){
  const wood='#503e32',plaster=material('render','#d4c6aa'),joinery=material('wood',wood)
  const ref='NHLE 1369422, OHC POX0251521, POX0064498 and POX0078776.'
  const p=plane(s,402.74,635.18,381.27,634.43)
  const spec=plot('palace',7.85,9.62,plaster,2.82,lead,ref,'Shop depth and fittings, rear, bracket carving and colours')
  const {front:f,ends,rear}=streetRange({...spec,gableWall:stone},p)
  const main=(f.w-5.66)/5
  const positions=Array.from({length:7},(_,i)=>i<5?(i+.5)*main-f.w/2:f.w/2-(6.5-i)*2.83)
  // Jetty the two storeys on separate footprints. Three brackets
  // carry each of the five principal oriels, two under the western pair.
  for(const upper of [false,true]){
    const z=upper?.47:.255,baseY=upper?6.32:3.15,top=upper?9.62:6.32
    const g=projection(f,upper?'second':'first',face(f,0,z),{width:f.w,depth:z,base:baseY,top,wall:plaster})
    g.box(0,baseY,.033,f.w,.147,.22,wood)
    for(const [i,x] of positions.entries()){
      if(!upper&&i<2)continue
      const older=i>=5,y=upper?8.02:4.91,w=older?1.63:2.08,lights=older?3:4
      if(i===6){
        if(upper)stoneLight(g,'west',x,y,w,1.71,3,1,{trim:joinery})
        continue
      }
      const faces=g.bay({id:'oriel-'+i,x,width:w,projection:.53,lights,joinery:'casement',rows:5,
        y,height:1.87,base:y-1.043,top:y+1.083,surround:joinery,trim:joinery})
      for(const q of faces)q.box(0,y+.156,.037,q.w+.052,.089,.09,wood)
      for(const j of older?[-1,1]:[-1,0,1]){
        const u=x+j*w*.38
        g.beam(u,y-1.59,.02,u,y-1.062,.528,.138,wood)
        g.box(u,y-1.277,.086,.157,.49,.171,wood)
        g.ball(u,y-1.159,.355,.115,.139,.119,wood)
        if(!upper&&i===2)g.box(u,y-1.096,.5,.159,.144,.076,wood)
      }
      if(!older){
        for(const k of sides){
          arch(g,x+k*(w/2+.23),y+.74,.213,.208,.043,.067,wood)
          g.ball(x+k*(w/2+.437),y+.71,.059,.061,.106,.069,wood)
        }
        // Repeated lozenges on the plaster between the projecting boxes.
        const u=x+w/2+.47
        for(let j=0;j<3;j++)for(const k of sides){
          const v=baseY+.168+j*.893
          g.beam(u,v,.016,u+k*.357,v+.441,.016,.033,base)
          g.beam(u+k*.357,v+.441,.016,u,v+.882,.016,.033,base)
        }
      }
    }
  }
  for(const [i,x] of positions.entries()){
    const earlier=i>=5,width=earlier?2.83:main
    crossGable(f,'gable-'+i,{x,z:.52,width,base:9.53,eaves:9.62,rise:earlier?2.19:2.84,
      depth:4.44,wall:plaster,cover:lead,coping:wood})
    if(i===2||i===4)f.door({id:'entry-'+i,x,width:1.19,height:2.11,fanHeight:.47,fanlight:'square',paint:oak})
    else if(i>1)stoneLight(f,'ground-'+i,x,1.77,1.83,1.67,3,1,{trim:joinery})
    for(const y of [1.74,4.98,8.16])sash(rear,'back-'+i+'-'+y,-x,y,1.21,1.63)
  }
  for(const i of [1,4,6])stack(f,positions[i],12.39,-4.21,3,brick)

  // The shop is on the footprint of the missing pair of first-floor
  // oriels. Its north face and the garden boundary share one line.
  const width=main*2,shop=face(f,(width-f.w)/2,2.26)
  const b=building(shop,{...plot('palace-shop',2.26,6.45,stucco,0,lead,ref,'Shop fittings and frontage depth'),width})
  shop.box(0,2.52,-1.13,width-2*facingDepth,7.86,2.26-2*facingDepth,stucco)
  shop.block(0,-1.13,width,2.26)
  const bar=b.elevation('front',shop,{base:-1.41,skin:true})
  for(const k of sides){
    const g=b.elevation(k<0?'street':'garden',face(shop,k*width/2,-1.13,k*pi/2),{width:2.26,base:-1.41,skin:true})
    if(k<0)g.opening({id:'display',kind:'fixed',x:0,y:1.64,width:1.78,height:1.94,lights:3,rows:3,trim:joinery})
    sash(bar,'room-'+k,k*1.61,4.71,1.18,1.81,2)
  }
  bar.opening({id:'display',kind:'fixed',x:-.85,y:1.67,width:3.87,height:1.98,lights:6,rows:3,trim:joinery})
  bar.door({id:'entry',x:1.99,width:1.17,height:2.12,kind:'glazed',paint:wood,fanlight:'square',fanHeight:.43})
  bar.box(0,2.97,.082,width,.44,.23,wood)
  bar.box(0,6.48,-1.13,width+.24,.19,2.51,lead)
  // Pre-1952 east end. Keep the stepped outline and single lights.
  const end=ends[-1]
  end.box(0,10.14,.086,end.w,.97,.38,stone)
  for(let i=0;i<7;i++)end.box(0,10.65+i*.27,.13,6.67-i*.69,.29,.31,stone)
  end.box(0,12.41,.19,2.74,.23,.42,trim)
  for(const u of [-2.36,0,2.36])stoneLight(end,'attic-'+u,u,8.38,.61,1.24,1)
  stoneLight(end,'middle',0,5.06,2.66,2.16,4)
  for(const k of sides)stoneLight(end,'ground-'+k,k*1.77,1.72,2.16,1.64,3)
  const [a,b1]=shop.survey(width/2,0)
  const garden=boundary(plane(s,392.42,632.29,381.22,631.61),.41,1.96,brick,'palace-wall')
  door(garden,-3.48,.07,1.31,1.83,'#867961')
  const rail=boundary(plane(s,a,b1,392.42,632.29),.27,.42,stone,'palace-rail')
  const n=Math.round(rail.w/.174)
  for(let j=0;j<n;j++){
    const u=((j+.5)/n-.5)*rail.w
    rail.box(u,1.23,-.14,.046,1.61,.06,iron)
    rail.cyl(u,2.11,-.14,.008,.081,.22,iron,4)
  }
  for(const y of [.68,1.79])rail.box(0,y,-.14,rail.w,.069,.08,iron)
  for(const k of sides)rail.box(k*rail.w/2,1.13,-.14,.42,2.33,.48,stone)
}
