import {path,gravel} from '../../landscape/cover.js'
import {building} from '../../architecture/building.js'
import {gableFace} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {face,gradedSill,pitch} from '../../architecture/range.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {Color} from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {plot,oak,lime,brick,tile,stone,dress,pi,sides,slate,stack} from './marstonFabric.js'

// Ranges on the 25-inch Marston sheet. The survey stations in the
// village are ridge centres. Keep the whole section on that datum,
// including the inside of the reveal and the two cut gable leaves.
export function range(s,id,x,z,w,d,a,h,r,c=stone,roof=tile,{room=false,joined=false}={}){
  const f=plot(s,x,z,a),base=-1.18,wall=material(c===brick?'brick':c===lime?'render':'rubble',c)
  const centre=face(f,0,d/2)
  const model=building(centre,{id:'old-marston/'+id,period:1913,
    source:id==='cross-farm'?'POX0013394, POX0589146, HE 1047571':'OS 25-inch Marston SP52 08–09, Oxford appraisal pp.15–23',
    inferred:'Back elevations, joinery, interior and finishes except where noted.',width:w,depth:d,eaves:h,base,wall,
    roof:{rise:r,cover:roof}})
  f.front=model.elevation('front',centre,{skin:true})
  f.rear=model.elevation('rear',face(f,0,-d/2,pi),{skin:true})
  f.ends={}
  for(const k of sides){
    const end=face(f,k*w/2,0,k*pi/2)
    gableFace(end,{width:d-.32,base,eaves:h+.32*r/d,rise:r-.32*r/d,wall})
    f.ends[k]=model.elevation(k<0?'left':'right',end,{width:d-.32,top:h+r})
  }
  f.footprint(0,0,w,d)
  if(room){
    // Continue the facing cut through the inner stone leaf. Keep a
    // jamb under each sill, with neither a backing across the glass
    // nor a collision rectangle over a door or open threshing bay.
    function lining(plane,width){
      lineWall(plane,{width,base,top:h,depth:.252,material:wall})
      plane.beforeBatch(()=>wallPiers(plane,.404,width))
    }
    for(const plane of [f.front,f.rear]){
      plane.through=true
      lining(plane,w)
    }
    for(const k of sides)lining(f.ends[k],d-.824)
    if(room!=='barn'){
      const ceiling=Math.min(2.67,h-.16)
      f.box(0,ceiling,0,w-.73,.13,d-.72,'#c5b798')
      for(let u=-w/2+1;u<w/2-.5;u+=2.23)f.box(u,ceiling-.137,0,.174,.165,d-.72,oak)
      s.box(x,-.067,z,w-.76,.22,d-.76,'#887358',a)
    }
  }else{
    f.block(0,0,w,d,false)
    f.box(0,(h+base)/2,0,w-.32,h-base,d-.32,wall)
  }
  f.width=w;f.depth=d;f.eaves=h;f.rise=r;f.roof=roof;f.wall=wall
  if(!joined)pitch(f,0,h,0,w+.14,d+.17,r,roof,wall,[])
  for(const k of sides){
    f.box(0,h-.048,k*(d/2+.028),w+.18,.097,.119,'#6a5641')
    for(const j of sides)f.beam(k*(w/2+.038),h-.048,j*(d/2+.139),k*(w/2+.038),h+r+.043,0,.116,oak)
  }
  return f
}

export function light(f,x,y,width,height,lights=2,frame=dress,kind='casement',id='light-'+x+'-'+y){
  if(f.through&&y<2.5){
    f.box(x,y-height/2-.046,-.32,width+.129,.081,.32,'#a28b69')
    f.box(x,y+height/2+.087,-.294,width+.42,.165,.257,oak)
  }
  f.opening({id,kind,x,y,width,height,lights,rows:kind==='sash'?4:height>1.14?3:2,
    trim:material(kind==='square'?'ashlar':'paint',frame),glass:material('glass','#394743')})
}
export function entry(f,x,height,paint,width=1.07,kind='boarded'){
  const sill=Math.max(.04,gradedSill(f,x,width,.056))
  f.door({id:'door-'+x,x,width,height,sill,kind,paint,trim:oak,walkThrough:f.through?'left':false})
  f.box(x,sill-.136,.124,width+.24,.26,.45,'#ad9e83')
}

// At Cross Farm and the Three Horseshoes the ground changes substantially
// along the front. Bed the doorstep at its own jambs and carry the masonry
// on a local timber lintel. Otherwise a continuous course at the head
// borrows the low clearance of the uphill gable across the entire opening.
export function yardEntry(f,x,height,paint,width=1.07){
  const sill=gradedSill(f,x,width,.056),head=sill+height,back=f.cut.leaf+.252
  f.door({id:'door-'+x,x,width,height,sill,kind:'boarded',paint,trim:oak,walkThrough:'left'})
  f.cut(x,sill-.13,width+.24,.26)
  f.box(x,sill-.13,(.349-back)/2,width+.24,.26,back+.349,'#ad9e83')
  f.cut(x,head+.135,width+.38,.27)
  f.box(x,head+.135,-back/2,width+.38,.27,back,oak)
}

// Flush gables on Cross Farm (POX0013394) and half dormers at the Green.
// A vertical cheek dies on the parent slope, the little ridge runs back
// to that same slope. Clip the two pitches together at their true valley.
export function eavesLights(f,bays){
  const {width:w,depth:d,eaves:h,rise:r,roof,wall}=f
  const slope=2*r/d,over=.125
  const wings=[{width:w+.26,depth:d+2*over,y:h-over*slope,rise:r+over*slope}]
  for(const [x,b,n=2,lift=1.09,g=.87] of bays){
    const plane=face(f,x,d/2),head=h+lift,run=lift/slope,end=(lift+g)/slope
    gableFace(plane,{width:b,base:h,eaves:head,rise:g,wall})
    const front=f.front.elevation('dormer-'+x,plane,{width:b,base:h,top:head+g})
    light(front,0,h+lift*.49,b-.27,lift-.16,n)
    for(const k of sides){
      const draw=mouldings(plane,640),cheek=new Color(wall.tint)
      const edge=k*b/2
      draw(cheek,[edge,h,0],[edge,head,0],[edge,h,-run])
      const u=k*(b/2+.034)
      plane.beam(u,head-.047,.075,0,head+g+.055,.075,.107,dress)
      plane.beam(k*(b/2-.06),h,-run,k*(b/2-.06),head,-.04,.127,oak)
    }
    wings.push({width:end+.154,depth:b+.142,y:head-.071*g*2/b,rise:g+.071*g*2/b,
      x,z:d/2+(.154-end)/2,yaw:pi/2})
    plane.box(0,h+.014,.018,b+.05,.076,.139,dress)
  }
  roofPlanes(f,{wings,colour:roof,thickness:.086,flashing:'#776655'})
  f.box(0,h+r+.039,0,w+.32,.136,.201,roof)
}

// Long yards (OS plots 64, 76, 89, 92, 95 and 101). Large opposed
// threshing doors on the broad ranges are inferred, as are their
// braced principals and purlins. Short returns house smaller stalls.
export function wagonBay(f,u,width,h,open){
  const top=h-.26,half=width/2,id='cartway-'+u
  f.aperture({x:u,width,base:-.15,top,part:id,through:open})
  f.part(id,{kind:'passage',x:u,y:top/2,width,height:top})
  f.box(u,top+.102,.014,width+.57,.214,.33,oak)
  for(const k of sides){
    const x=u+k*(half+.076)
    f.box(x,top/2-.081,.03,.149,top+.172,.213,oak)
    f.box(x,.168,.031,.224,.478,.283,'#b3a081')
    const leaf=face(f,u+k*half,open?.188:-.069,open?-k*1.37:0)
    const length=half-.018
    const a=-k*length/2
    leaf.box(a,top/2,0,length,top-.044,.081,'#6c5138')
    for(let i=1;i<Math.round(length/.19);i++){
      leaf.box(-k*length*i/Math.round(length/.19),top/2,.044,.017,top-.048,.009,'#3b3025')
    }
    for(const y of [.24,top*.55,top-.22]){
      leaf.box(a,y,-.07,length,.124,.066,oak)
      leaf.box(a*.57,y,.053,length*.55,.079,.028,'#39362e')
    }
    leaf.beam(-k*.08,.3,-.113,-k*(length-.11),top-.28,-.113,.098,'#8c704f')
    if(open)leaf.obstacle(a,0,length,.141)
  }
}
// A shallow range has room for side-by-side stalls. Let each short
// bay have a half door with its own hinges, and a high vent over the
// manger. The wider return beyond the last division is left blind.
function stalls(f){
  const {width:w,eaves:h,front:p}=f
  const count=Math.max(1,Math.floor(w/4.58)),span=w/count
  const top=Math.min(2.22,h-.27)
  for(let i=0;i<count;i++){
    const u=span*(i+.5)-w/2,k=i%2?-1:1,x=u-k*span*.185
    const width=Math.min(1.38,span*.382)
    p.aperture({x,width,base:.038,top,part:'stall-'+i})
    p.part('stall-'+i,{kind:'entrance',x,y:top/2,width,height:top})
    for(const [sill,head] of [[.039,1.226],[1.239,top]]){
      p.box(x,(head+sill)/2,-.093,width,head-sill,.108,'#775e42')
      for(let j=1;j<7;j++)p.box(x+width*(j/7-.5),(head+sill)/2,-.036,.013,head-sill,.01,oak)
      for(const v of [sill+.147,head-.135]){
        p.box(x-k*width*.257,v,-.017,width*.55,.057,.042,'#393629')
        p.cyl(x-k*width*.505,v,.001,.028,.03,.178,'#403327',6)
      }
    }
    p.box(x,top+.08,.008,width+.34,.18,.23,oak)
    p.box(x,1.22,.017,width+.048,.054,.141,'#9f855d')
    const vent=u+k*span*.241
    if(span<3.5)continue
    const base=h-1.23
    p.aperture({x:vent,base,top:h-.43,width:.789,part:'vent-'+i})
    p.box(vent,base+.4,-.146,.79,.8,.034,'#2a2720')
    for(let j=0;j<5;j++)p.box(vent,base+j*.152+.068,-.044,.792,.068,.176,oak,0,0,.56)
    p.box(vent,h-.364,.006,1.052,.145,.187,'#b7a388')
  }
}
export function barn(s,x,z,w,d,a,h,roof='#816958'){
  const open=w>=9.75&&d>4.1&&(w>14||d>5.57)
  const rise=d*(d>8?.32:.408)
  const f=range(s,'yard/'+x+'-'+Math.abs(z),x,z,w,d,a,h,rise,stone,roof,{room:open?'barn':false})
  const b=Math.min(w*.48,h>3.6?3.94:h>3?3.06:2.29)
  if(open||w<4.22)wagonBay(f.front,0,b,h,open)
  else stalls(f)
  if(open){
    wagonBay(f.rear,0,b,h,true)
    const bays=Math.ceil(w/4.5)
    for(let i=1;i<bays;i++){
      const u=w*(i/bays-.5)
      if(Math.abs(u)<b/2+.13)continue
      f.box(u,h-.166,0,.203,.245,d-.31,oak)
      f.box(u,h+rise*.49,0,.136,rise,.164,oak)
      for(const k of sides){
        f.beam(u,h-.142,k*(d/2-.26),u,h+rise-.16,0,.169,oak)
        f.beam(u,h-1.05,k*(d/2-.35),u,h-.19,k*(d/2-1.18),.132,oak)
      }
    }
    for(const k of sides)f.box(0,h+rise/2-.183,k*d/4,w-.31,.149,.168,oak)
    path([f.point(0,d/2+1.6),f.point(0,-d/2-1.62)],b-.27,gravel)
  }
  if(open)for(const k of sides){
    const u=k*w*.351
    light(f.front,u,h*.56,.94,.79,2,oak)
    f.box(u,h*.56+.48,d/2+.03,1.26,.153,.193,oak)
  }
  for(const k of sides)if(d>4.26){
    const g=f.ends[k]
    for(const u of [-.99,.99]){
      g.aperture({x:u,width:.121,base:h-1.18,top:h-.35})
      g.box(u,h-.765,-.14,.117,.826,.03,'#2f3028')
    }
    if(!open&&h<3.21)continue
    g.aperture({width:1.02,base:h-.14,top:h+.75})
    g.box(0,h+.303,-.113,1.02,.89,.067,oak)
    for(const j of sides)g.box(0,h+.305+j*.259,-.048,.991,.079,.076,'#392e23')
  }
  return f
}

// The small cottage schedules are estimates from the measured length
// between party lines. Keep a single room and stair side on narrow plots.
// Contrast the red brick pairs with the older, lower limestone ranges.
export function cottage(s,x,z,w,d,a,h=4.7,kind='stone',units=1){
  const red=kind==='brick',reed=kind==='thatch'
  const wall=red?brick:kind==='lime'?lime:stone
  const roof=red?slate:reed?'#92774d':'#826c56'
  const rise=d*(red?.33:reed?.56:.412)
  const f=range(s,'cottage/'+x+'-'+Math.abs(z),x,z,w,d,a,h,rise,wall,roof)
  const u=w/units,bays=Math.max(2,Math.round(u/3.1))
  if(red){
    for(const plane of [f.front,f.rear]){
      plane.course({y:.19,height:.41,depth:.099,material:'#804235'})
      for(const y of [h-.26,h-.093])plane.course({y,height:.117,depth:.123,material:'#b27855'})
    }
  }
  if(reed)for(const k of sides){
    f.box(0,h-.089,k*(d/2+.081),w+.32,.329,.371,roof)
    f.box(0,h+rise*.51,k*d/4,w+.3,.297,Math.hypot(d/2,rise)+.37,roof,0,0,k*Math.atan2(rise,d/2))
  }
  for(let i=0;i<units;i++){
    const c=(i+.5)*u-w/2,door=bays===2?i%2:Math.floor(bays/2)
    for(let j=0;j<bays;j++){
      const b=u/bays,p=c+b*(j+.5-bays/2)
      if(j===door){
        entry(f.front,p,Math.min(2.04,h-.38),red?'#34483d':oak,Math.min(b*.62,1.04),red?'panelled':'boarded')
        if(reed||kind==='lime'){
          f.box(p,2.34,d/2+.339,1.65,.11,.97,slate,0,0,.36)
          for(const k of sides)f.beam(p+k*.569,1.78,d/2,p+k*.569,2.15,d/2+.71,.082,oak)
        }
      }else{
        light(f.front,p,1.36,Math.min(b*.69,red?1.21:1.45),1.32,red?2:3,dress,red?'sash':'casement')
        light(f.rear,-p,1.4,Math.min(1.12,b*.62),1.16)
        if(!red)f.box(p,2.11,d/2,.01+Math.min(b*.84,1.78),.171,.166,oak)
      }
      if(h>3.92)light(f.front,p,h-1.06,1.11,1.14,2,dress,red?'sash':'casement')
      if(h>4.32)light(f.rear,-p,h-1.16,1.08,1.12)
    }
    if(i%2===0)stack(f,Math.min(w/2-.62,c+u/2-.48),h+rise)
  }
  return f
}

// Room divisions have not been recovered. A low settle, a deal table
// and a short counter describe a tap room without attaching a particular
// interior or brewery to any of the four public houses.
export function taproom(f,bar,table,hearth){
  const d=f.depth,w=f.width,z=-d/2+.89
  const b=face(f,bar,z)
  b.box(0,.527,0,3.11,.988,.523,oak)
  b.box(0,1.031,0,3.24,.094,.658,'#926848')
  b.obstacle(0,0,3.11,.523)
  for(let i=-2;i<=2;i++){
    b.box(i*.584,.526,.26,.503,.756,.037,'#724e34')
    b.box(i*.584,.526,.28,.413,.664,.021,'#67462d')
  }
  b.box(0,.14,.315,3.17,.153,.139,'#492f1d')
  for(const y of [1.39,1.88]){
    b.box(0,y,-.336,2.97,.074,.23,'#835e40')
    for(const x of [-1.29,1.29])b.beam(x,y-.205,-.421,x,y-.03,-.249,.057,oak)
  }
  for(const x of [-.442,-.207,.029,.264]){
    b.cyl(x,1.154,-.119,.026,.031,.219,'#947037',8)
    b.cyl(x,1.274,-.119,.031,.047,.123,'#40312b',8)
  }
  const t=face(f,table,-.32)
  for(const k of sides){
    t.box(k*.226,.788,0,.44,.067,1.791,'#946943')
    for(const j of sides)t.box(k*.329,.393,j*.674,.094,.749,.083,oak)
    t.box(k*.837,.477,0,.342,.093,1.885,'#775239')
    for(const j of sides)t.box(k*.837,.246,j*.67,.284,.412,.125,oak)
  }
  t.obstacle(0,0,2.02,1.88)
  const end=face(f,hearth*(w/2-.406),0,-hearth*pi/2)
  end.box(0,1.27,.21,1.94,2.55,.39,'#ab9475')
  end.box(0,.591,.43,1.24,1.121,.064,'#251e19')
  end.box(0,1.236,.45,1.71,.158,.26,oak)
  end.box(0,.073,.6,1.82,.112,.673,'#766656')
  end.obstacle(0,.363,1.94,.726)
}
