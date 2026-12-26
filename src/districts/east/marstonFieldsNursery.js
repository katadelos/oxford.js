import * as T from 'three'
import {run,face,pi,pitch,sides,stack} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {retain} from '../../core/placement.js'
import {parcel,path} from '../../landscape/cover.js'

// 1913. OS 25-inch SP 527 080, no. 121, BM 193.1. Long cross-hatched
// rectangle, two abutting parts of the roadside range, short return and
// detached shed across Oxford Road. Read as glass and a potting yard;
// there is no identification of a nursery business or of its occupants.
const brick=material('brick','#975b42'),lime=material('render','#d4c098')
const slate=material('slate','#696462'),oak='#64513a',cream='#e3dbbf'
const earth={colour:'#9a7b57',height:0,priority:13}
const evidence={period:1913,source:'OS 25-inch Marston and Cherwell sheets, 121, BM 193.1',
  inferred:'Purpose, glazing, materials, doors, heights and working arrangements.'}

// The cart way is on the west side. The lower outshut stops at the
// rear wall, leaving the northern casement clear of the lean-to roof.
function roadside(){
  const f=run(1735.88,-1555.07,1739.96,-1539.81)
  const {front,rear}=streetRange({...evidence,id:'marston/fields/yard',depth:3.33,eaves:3.24,
    wall:lime,roof:{rise:1.36,cover:slate},gableEnds:[-1,1]},f)
  for(const [wall,id,x] of [[front,'north',-6.04],[front,'bench',.83],[front,'south',4.95],[rear,'yard',.27],[rear,'north',5.58]]){
    wall.opening({id,kind:'casement',x,y:1.59,width:1.32,height:1.24,lights:2,rows:3})
    wall.box(x,2.31,.026,1.71,.16,.136,oak)
  }
  front.door({id:'lane',x:-2.63,width:1.07,height:2.02,sill:.14,kind:'boarded',paint:'#405044'})
  rear.door({id:'garden',x:2.83,width:1.06,height:2.05,sill:.23,kind:'boarded',paint:'#515336'})
  stack(f,-.91,4.37,-1.665,2)
  const lean=face(f,4.77,-6.93,pi),d=3.6,w=f.w/2-4.77
  const shed=building(lean,{...evidence,id:'marston/fields/outshut',width:w*2,depth:d,eaves:2.31,wall:brick,
    roof:{type:'lean-to',rise:.79,cover:slate}})
  const yard=shed.elevation('garden',lean,{base:-.7,skin:true})
  yard.block(0,-d/2,w*2,d)
  yard.box(0,.805,-d/2-.08,w*2,3.01,d-.16,brick)
  yard.door({id:'store',x:1.68,width:1.39,height:1.97,sill:.15,kind:'boarded',paired:true,paint:'#62523c'})
  yard.opening({id:'light',x:-1.31,y:1.39,width:1.58,height:1.02,kind:'fixed',lights:3,rows:2})
  const angle=Math.atan2(.79,d)
  yard.box(0,2.7,-d/2,w*2+.22,.12,Math.hypot(d,.79)+.2,slate,0,0,angle)
  yard.box(0,3.135,-d+.03,w*2+.17,.135,.12,'#585858')
  for(const k of sides){
    const end=face(yard,k*(w-.085),-d/2,k*pi/2)
    for(let j=0;j<16;j++){
      const rise=.79*(j+.51)/16
      end.box(k*d*((j+.5)/16-.5),2.3+rise*.5,0,d/16+.004,rise+.05,.17,brick)
    }
    end.box(0,2.67,.095,Math.hypot(d,.79)+.13,.17,.105,oak,0,k*angle)
  }
  path([[1730.5,-1548.1],front.survey(-2.63,0)],1.63,earth)
  path([rear.survey(2.83,0),rear.survey(2.83,5.31),[1749,-1544],[1753,-1541]],1.3,earth)
}

// A clear working bay and two solid cheeks, west of the carriageway.
function cartHouse(){
  const f=run(1719.68,-1516.11,1716.9,-1524.14)
  const d=4.2,w=f.w,h=2.53,wall=material('rubble','#ad9b7f')
  const b=building(f,{...evidence,id:'marston/fields/carts',width:w,depth:d,eaves:h,wall,
    roof:{type:'pitched',rise:1.46,cover:slate}})
  const front=b.elevation('lane',f)
  f.footprint(0,-d/2,w,d)
  f.box(0,.93,-d+.16,w,3.2,.32,wall)
  f.obstacle(0,-d+.16,w,.32)
  for(const k of sides){
    f.box(k*(w/2-.16),.93,-d/2+.16,.32,3.2,d-.32,wall)
    f.obstacle(k*(w/2-.16),-d/2,.32,d)
    front.part(k<0?'south':'north',{kind:'passage',x:k*w/4,y:1.14,width:w/2-.44,height:2.28})
    f.beam(0,1.72,-.14,k*.83,2.38,-.14,.136,oak)
  }
  f.box(0,1.02,-.14,.217,2.78,.229,oak)
  f.obstacle(0,-.14,.217,.229)
  f.box(0,h-.113,-.14,w,.226,.246,oak)
  f.box(0,h-.127,-d/2,.166,.199,d,oak)
  pitch(f,0,h,-d/2,w,d,1.46,slate,wall)
  parcel([f.survey(-w/2,-d),f.survey(w/2,-d),f.survey(w/2,3.91),f.survey(-w/2,4.4)],earth)
  path([f.survey(2,0),f.survey(2,5),[1732,-1525]],2.81,earth)
}

// One transparent skin. The high lights pivot under the ridge cap so
// an open sash actually exposes the house to the air. Both eaves retain
// a continuous sill below the short glazing bars.
function glasshouse(){
  const f=run(1751.47,-1542.58,1755.64,-1543.43)
  const depth=20.9,half=f.w/2,h=2.09,rise=1.09,top=h+rise,sill=.69
  const b=building(f,{...evidence,id:'marston/fields/glasshouse',width:f.w,depth,eaves:h,wall:brick,
    roof:{type:'pitched',rise,cover:material('glass','#afc6bc')}})
  const members=retain(f,'glazing bars'),pots=retain(f,'potted plants')
  const blade=mouldings(f,72),greens=['#587344','#769343','#98aa57'].map(c=>new T.Color(c))
  f.footprint(0,-depth/2,f.w,depth)
  const vertices=[],indices=[]
  function pane(a,c,d,e){
    const i=vertices.length/3
    vertices.push(...a,...c,...d)
    indices.push(i,i+1,i+2)
    if(e){
      vertices.push(...e)
      indices.push(i,i+2,i+3)
    }
  }
  for(const k of sides){
    const x=k*half
    const side=b.elevation(k<0?'west':'east',face(f,x,-depth/2,k*pi/2),{width:depth})
    side.part('lights',{kind:'glazing',x:0,y:(h+sill)/2,width:depth,height:h-sill})
    f.box(x-.112*k,.07,-depth/2,.224,sill*2-.14,depth,brick)
    f.obstacle(x-.112*k,-depth/2,.224,depth)
    for(const y of [sill,h])f.box(x-.055*k,y,-depth/2,.196,.129,depth+.12,cream)
    pane([x,sill,0],[x,h,0],[x,h,-depth],[x,sill,-depth])
    const r=x*.54,hinge=top-.54*rise
    members.box(x,1.446,-depth/2,.051,.043,depth,cream)
    members.box(r,hinge,-depth/2,.074,.077,depth+.12,cream)
    pane([x,h,0],[r,hinge,0],[r,hinge,-depth],[x,h,-depth])
    for(let i=0;i<=36;i++){
      const z=-depth*i/36,bar=i%4?.046:.085
      members.box(x,(h+sill)/2,z,.079,h-sill,bar,cream)
      members.beam(x,h,z,r,hinge,z,bar,cream)
      if(!i)continue
      const end=-depth*(i-1)/36
      const vent=k>0&&(i===6||i===7||i===22||i===23)
      const X=vent?Math.sign(x)*Math.hypot(r,top-hinge):r,Y=vent?top:hinge
      pane([0,top,z],[X,Y,z],[X,Y,end],[0,top,end])
      members.beam(0,top,z,X,Y,z,bar,cream)
      if(vent){
        members.beam(0,top,end,X,Y,end,.048,cream)
        members.beam(X,Y,z,X,Y,end,.049,cream)
        members.beam(r,hinge,z,X,Y,z,.021,'#343937')
      }
    }
    members.beam(0,top,0,r,hinge,0,.082,cream)
    // Narrow boarded staging on trestles, with a broad earth aisle.
    const u=k*1.29
    f.obstacle(u,-10.49,.98,18.17)
    f.box(u,.802,-10.49,.98,.114,18.17,oak)
    for(let i=0;i<10;i++){
      const z=-1.54-i*1.99
      for(const j of sides)f.box(u+j*.386,.25,z,.094,1.05,.096,oak)
      f.box(u,.716,z,.97,.094,.117,oak)
      if((i+k)%4===1)continue
      for(let n=0;n<4;n++){
        const p=z-.39+.296*n
        pots.cyl(u,.942,p,.119,.075,.175,'#a35938',8)
        pots.cyl(u,1.026,p,.128,.126,.035,'#b66840',8)
        pots.cyl(u,1.043,p,.108,.108,.008,'#532f21',8)
        if(n===3)continue
        // Each blade cups along the vein. Short inner leaves stand up
        // above the outer rosette, just overhanging the clay rim.
        for(let l=0;l<7;l++){
          const a=l*2.4+i+n,x=Math.cos(a),y=Math.sin(a)
          const r=(l<5?.143:.06)*(1-.078*n),h=(l<5?.119:.22)*(1-.085*n)
          const mid=[u+x*r*.54,1.05+h*.68,p+y*r*.54],tip=[u+x*r,1.04+h,p+y*r]
          for(const j of sides)blade(greens[(l+i+(j<0?1:0))%3],
            [u,1.04,p],[u+x*r*.48+y*j*.047,1.05+h*.81,p+y*r*.48-x*j*.047],tip,mid)
        }
      }
    }
  }
  f.box(0,top+.022,-depth/2,.14,.128,depth+.21,cream)
  for(const z of [0,-depth]){
    const entrance=z===0
    const end=b.elevation(entrance?'door':'back',face(f,0,z,entrance?0:pi))
    pane([-half,h,z],[0,top,z],[half,h,z])
    f.box(0,h,z,f.w,.116,.111,cream)
    for(let j=-3;j<=3;j++){
      const l=rise*(1-Math.abs(j/4))
      members.box(half*j/4,h+l/2,z,.053,l,.057,cream)
    }
    const opening=entrance?.59:0
    for(const k of sides){
      const a=k*opening,x=k*half,w=half-opening,m=(a+x)/2
      f.box(m,.07,z+(entrance?-.107:.107),w,sill*2-.14,.214,brick)
      f.obstacle(m,z+(entrance?-.107:.107),w,.214)
      f.box(m,sill,z,w,.103,.111,cream)
      pane([a,sill,z],[x,sill,z],[x,h,z],[a,h,z])
      for(let j=1;j<4;j++)members.box(a+k*w*j/4,(h+sill)/2,z,.052,h-sill,.076,cream)
    }
    if(entrance)end.door({id:'garden',width:1.18,height:2.03,sill:.039,z:0,kind:'boarded',walkThrough:'left',paint:'#476454'})
    else f.box(0,(sill+h)/2,z,.071,h-sill,.089,cream)
  }
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  shape.setIndex(indices)
  shape.computeVertexNormals()
  const glass=new T.MeshPhongMaterial({color:'#b6d5cf',specular:'#fff8db',shininess:41,
    side:T.DoubleSide,opacity:.254,transparent:true,depthWrite:false})
  glass.forceSinglePass=true
  f.add(new T.Mesh(shape,glass))
  parcel([[-half,-depth],[half,-depth],[half,0],[-half,0]].map(p=>f.survey(...p)),earth)
  path([[1729,-1537],[1743,-1537],[1754,-1541],f.survey(0,0)],2.5,earth)
}

export function marstonNursery(){
  roadside()
  glasshouse()
  cartHouse()
}
