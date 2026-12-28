import {building} from '../../architecture/building.js'
import {face} from '../../architecture/range.js'
import {marketFront} from './marketFront.js'
import {marketCorners} from './marketCorner.js'
import {marketStalls} from './marketStalls.js'
import {marketRoofs} from './marketRoof.js'
import {marketZero} from './marketZero.js'
import {marketClock} from './marketClock.js'
import {marketSouth} from './marketSouth.js'
import {avenues,partitions,ranges} from './marketPlan.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {timber as member} from '../../architecture/craft/timber.js'
import {site} from '../../core/site.js'
import {marketGrid,marketAngle,aisles,north,edge,tileTop,channelOffset} from '../../survey/marketSurvey.js'
import {grid,world} from '../../survey/southRoads.js'
import {heightAt,gradeTerrain} from '../../landscape/terrain.js'
import * as THREE from 'three'

// One sill datum across the market tiles. Limit the grading to this plot
// and blend over two terrain cells outside the entrances.
export function marketFloor(){
  const [a,b]=marketGrid(0,35),datum=heightAt(...world(a,b))
  const c=Math.cos(marketAngle),t=Math.sin(marketAngle)
  gradeTerrain(350,160,460,317,(x,z,h)=>{
    const [A,B]=grid(x,z)
    const u=c*(A-a)+t*(B-b),v=35-t*(A-a)+c*(B-b)
    const dist=Math.max(Math.abs(u)-edge,v-51.6,north(u)-v)
    return THREE.MathUtils.lerp(datum,h,THREE.MathUtils.smoothstep(dist,4,12))
  })
}

// 1909, after Bruton's extension to Market Street. Oxford City Council,
// Covered Market Heritage Statement (2015), figs 7–9, 12–16, 18, 21–24.
// Compare the 1898–1900 OS block with Graham's plan before the 1986
// Golden Cross opening. Stall divisions and stock are interpretive.
export function hall() {
  marketFloor()
  marketHall()
  marketStalls()
  marketCorners()
  marketRoofs()
  marketFront()
  marketSouth()
  marketClock()
  marketZero()
}

// The cross avenues are the host for the independent ranges. Their
// lights stop where a longitudinal roof rises through the same plane.
export function marketHall(){
  const s=site(0,35,...marketGrid(0,35),marketAngle)
  const model=building(s,{id:'covered-market/hall',period:1909,width:2*edge,depth:83,eaves:10.12,
    wall:'#d5c19d',source:'Oxford City Council Heritage Statement, figs 8–9, 14, 23.',
    inferred:'Tile module, grille intervals, transept structure and side walls.',
    outline:[[-edge,35],[edge,35],[edge,north(edge)],[-edge,north(-edge)]].map(p=>s.survey(...p))})
  const aisle=model.elevation('front',face(s,aisles[1],10.6),{width:5.1,top:8.62})
  aisle.part('table',{kind:'display',x:-1.52,y:.51,width:1.03,height:1,depth:1})
  aisle.part('cycle',{kind:'cycle',x:1.86,y:.56,width:.6,height:1.12,depth:1.8})
  const iron='#344641', oak='#805337', cream='#eedbb7', stone='#d5c19d', slate='#525658'
  const sides=[-1,1], pi=Math.PI
  // Council fig. 23, the clay tiles and channel beneath No. 98. Extend
  // that fragment across the hall on an estimated one-foot module.
  const tile=new THREE.MeshLambertMaterial({color:'#b37e67'})
  tile.defines={QUARRY_FLOOR:1}
  const cuts=[-edge,edge]
  for(const x of aisles)for(const side of sides){
    for(const dx of [-1.66,-.096,0,.096,1.66])cuts.push(x+side*(channelOffset+dx))
  }
  const stations=[...new Set(cuts.map(x=>Math.round(1000*x)/1000))].sort((a,b)=>a-b)
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(edge*2,83,stations.length-1,3),tile)
  const {position,uv}=floor.geometry.attributes
  for(let i=0;i<position.count;i++){
    const u=stations[i%stations.length],z=[north(u),31,32,35][Math.floor(i/stations.length)]
    position.setXYZ(i,u,-z,tileTop(u,z))
    uv.setXY(i,(edge+u)/.305,(35-z)/.305)
  }
  floor.geometry.computeVertexNormals()
  floor.rotation.x=-pi/2
  floor.receiveShadow=true
  s.add(floor)

  // Sawdust lies thickest at the counters, scuffed through along the
  // walking line (Taunt HT11025). One shared scatter for the meat aisles.
  let grain=1909
  const random=()=> (grain=grain*16807%2147483647)/2147483647
  const dust=document.createElement('canvas')
  dust.width=256;dust.height=1024
  const ctx=dust.getContext('2d')
  for(let i=0;i<5000;i++){
    const x=random()*256,y=random()*1024
    ctx.globalAlpha=Math.min(1,y/95,(1024-y)/95)*(.017+Math.abs(x-128)/446)
    ctx.fillStyle=i%3?'#ebd2a2':'#caa670'
    ctx.beginPath()
    ctx.ellipse(x,y,random()*17,random()*10,random()*pi,0,2*pi)
    ctx.fill()
  }
  for(let i=0;i<18000;i++){
    const x=random()*256
    ctx.globalAlpha=.17+Math.abs(x-128)/320
    ctx.fillStyle=i%2?'#fae5ba':'#9e7957'
    ctx.fillRect(x,random()*1024,1.3,.8)
  }
  // Feather the edges where the boards stand clear of the floor.
  ctx.globalAlpha=1
  ctx.globalCompositeOperation='destination-in'
  for(const [x,y] of [[256,0],[0,1024]]){
    const fade=ctx.createLinearGradient(0,0,x,y)
    for(const t of [0,.09,.91,1])fade.addColorStop(t,t===0||t===1?'transparent':'black')
    ctx.fillStyle=fade
    ctx.fillRect(0,0,256,1024)
  }
  for(const side of sides)ctx.clearRect(128+(side*channelOffset-.104)*256/4.66,0,.208*256/4.66,1024)
  const scatter=new THREE.CanvasTexture(dust)
  scatter.userData.local=true
  scatter.colorSpace=THREE.SRGBColorSpace
  // Follow the actual tile facets on each side of the drain. The
  // three stretches lie entirely north of the level passage sills.
  const across=stations.map(u=>u-aisles[1]).filter(u=>Math.abs(u)<2.33)
  across.unshift(-2.33)
  across.push(2.33)
  const bed=new THREE.PlaneGeometry(4.66,18,across.length-1,1)
  for(let i=0;i<bed.attributes.position.count;i++){
    const dx=across[i%across.length]
    bed.attributes.position.setX(i,dx)
    bed.attributes.position.setZ(i,tileTop(aisles[1]+dx,11)+.0015)
    bed.attributes.uv.setX(i,.5+dx/4.66)
  }
  bed.computeVertexNormals()
  const litter=new THREE.Mesh(bed,
    new THREE.MeshLambertMaterial({map:scatter,transparent:true,depthWrite:false}))
  litter.rotation.x=-pi/2
  litter.receiveShadow=true
  for(const x of aisles.slice(1)){
    const mat=litter.clone()
    mat.position.set(x,0,x===aisles[1]?11:8)
    s.add(mat)
  }
  for(const x of aisles)for(const d of sides){
    const u=x+channelOffset*d,start=north(u)+.5,end=31
    // The trough lies below the tile shoulders. The grating bears on
    // two clay rebates, with the dark channel visible between the bars.
    s.box(u,.003,(start+end)/2,.15,.015,end-start,'#523b30')
    for(const k of sides)s.box(u+k*.092,.008,(start+end)/2,.044,.018,end-start,'#995e43')
    for(let v=start+2;v<end-.24;v+=5.4){
      s.box(u,.01,v,.145,.006,.45,'#312e28')
      for(let j=-3;j<=3;j++)s.box(u,.019,v+j*.062,.16,.01,.027,{ornament:'#756e5d'})
    }
  }

  for(const {x,d,back,a,b} of ranges()){
    const width=back-2.3
    s.footprint(x+d*(back-width/2),(a+b)/2,width,b-a)
  }

  const glass=new THREE.MeshBasicMaterial({color:'#cfdfdf',side:THREE.DoubleSide,transparent:true,opacity:.28,depthWrite:false})
  // Flat panes never expose both sides to the same camera.
  glass.forceSinglePass=true
  function panes(x,y,z,w,h,angle){
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h,Math.ceil(w/2),1),glass)
    m.rotation.y=angle
    m.position.set(x,y,z)
    s.add(m)
  }
  const lining='#bb7152',timber='#e1c8a3',cast='#ece3ce'
  for(const [row,x] of aisles.entries()){
    // Lead aprons carry the square ends of the roofs to the oblique
    // building line. A single mesh includes the triangular infill cheeks.
    const left=partitions[row],right=partitions[row+1]
    const [end,,ridge,eaves]=avenues[row][0]
    const vertices=[]
    for(const [l,r,y,h] of [[left,x-3,4.4,4.4],[x-3,x,eaves,ridge],[x,x+3,ridge,eaves],[x+3,right,4.4,4.4]]){
      const a=[l,y-.25,north(l)],b=[r,h-.25,north(r)],c=[r,h,end],d=[l,y,end]
      vertices.push(...a,...b,...c,...a,...c,...d)
      // Keep the apron behind the cut ashlar and clerestory glazing.
      // Its old coplanar face sealed the Venetian lights above gate one.
      const L=north(l)+.32,R=north(r)+.32
      vertices.push(l,y-.25,L,r,h-.25,R,r,3.61,R,l,y-.25,L,r,3.61,R,l,3.61,L)
    }
    for(const u of [x-3,x+3])vertices.push(u,eaves-.25,north(u),u,eaves,end,u,4.4,end,
      u,eaves-.25,north(u),u,4.4,end,u,4.15,north(u))
    const sheet=new THREE.BufferGeometry()
    sheet.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
    sheet.computeVertexNormals()
    const flashing=new THREE.Mesh(sheet,new THREE.MeshLambertMaterial({color:slate,side:THREE.DoubleSide}))
    flashing.castShadow=flashing.receiveShadow=true
    s.add(flashing)
  }
  // Cross roofs and the short northward step at the second avenue.
  for(const [z,left,right,ridge] of [[-34,-edge,edge,8.54],[-4,-edge,-4.25,7.98],[-10,-7.25,edge,10.12],[30,-edge,edge,8.49]]){
    const mid=(left+right)/2,w=right-left,base=ridge-1.61
    const lantern=z===-4,paint=lantern?cast:timber
    roofPlanes(s,{wings:[{x:mid,z,y:base+.085,width:w,depth:6,rise:ridge-base}],
      thickness:.17,colour:slate,lining:lantern?oak:lining})
    for(const d of sides){
      s.box(mid,ridge-1.03,z+d*1.45,w,.155,.145,paint,0,0,d*.493)
      s.box(mid,base,z+d*3,w,.21,.17,paint)
      s.box(mid,5.17,z+d*3,w,.21,.23,paint)
      // The ends of the avenues already supply glass and muntins.
      // Run the lantern lights only over exposed sections of each side.
      const v=z+d*3
      function light(a,b,sill=5.17,pitch=0){
        if(b-a<.05||base-sill<.05)return
        panes((a+b)/2,(base+sill)/2,v,b-a,base-sill,0)
        const n=Math.ceil((b-a)/(lantern?.72:1.35))
        for(let j=0;j<=n;j++){
          const bottom=sill+pitch*Math.min(j,n-j)*(b-a)/n
          if(bottom<base)s.box(a+j*(b-a)/n,(base+bottom)/2,v,.079,base-bottom,.13,paint)
        }
      }
      let at=left
      for(const [i,x] of aisles.entries()){
        if(x+3<=left||x-3>=right)continue
        const section=avenues[i].find(([a,b])=>a===v||b===v)
        if(!section)continue
        light(at,x-3)
        const [,,peak,plate]=section
        light(x-3,x+3,plate,(peak-plate)/3)
        at=x+3
      }
      // At the elbow the taller east roof shares three metres of this wall.
      light(at,lantern&&d<0?right-3:right)
    }
    // Close the strip between the stall lofts and the glazed lantern.
    // Leave the full arch open where the longitudinal roofs meet it.
    for(const [i,x] of aisles.entries()){
      for(const d of sides){
        const a=Math.max(left,d<0?partitions[i]:x+3)
        const b=Math.min(right,d<0?x-3:partitions[i+1])
        if(b<=a)continue
        for(const k of sides){
          s.box((a+b)/2,4.8,z+k*3,b-a,.84,.15,oak)
          for(let j=0;j<4;j++)s.box((a+b)/2,4.55+.17*j,z+k*2.9,b-a,.073,.13,cream,0,0,k*.6)
        }
      }
    }
    const count=Math.ceil(w/3.65)
    for(let j=0;j<=count;j++){
      const u=left+j*w/count
      member(s,[u,5.19,z-3.09],[u,5.19,z+3.09],{colour:paint,width:.14,depth:.16,stop:0})
      s.box(u,(5.19+ridge)/2,z,.12,ridge-5.19,.12,paint)
      for(const d of sides){
        s.beam(u,base-.15,z+d*3,u,ridge-.15,z,.15,paint)
        s.beam(u,5.23,z,u,ridge-(lantern?1.48:.98),z+d*(lantern?2.5:1.5),lantern?.044:.137,paint)
        s.box(u,(base+5.19)/2,z+d*3,.14,base-5.19,.15,paint)
      }
    }
    s.box(mid,ridge,z,w,.14,.18,'#776256')
    for(const u of [left,right]){
      s.gable(u,base,z,.19,1.61,6,oak)
      panes(u,(base+4.35)/2,z,6,base-4.35,pi/2)
      for(let i=-5;i<=5;i++)s.box(u,(base+4.35)/2,z+i*.58,.21,base-4.35,.084,cream)
      for(const d of sides)s.beam(u,base,z+d*3,u,ridge,z,.18,cream)
    }
  }
  // The inside elbow of the stepped crossing has a short lean-to
  // over the last return of the New Market.
  s.box(-9.13,4.85,-10,3.84,.15,6.16,slate,0,.29)
  s.box(-10.94,4.12,-10,.16,.88,6.15,oak)
  // The lane between Cornmarket and the west wall was still a blind yard.
  for(const d of sides){
    const x=d*(edge-.09),start=north(x)
    s.box(x,2.2,(35+start)/2,.18,4.4,35-start,stone)
    s.block(x,(35+start)/2,.18,35-start)
    s.box(x,4.4,(35+start)/2,.44,.19,35-start,slate)
    for(let v=start+1;v<34;v+=5.76){
      s.box(x+d*.14,2.16,v,.31,4.48,.53,'#a16b54')
      s.box(x+d*.17,4.42,v,.4,.18,.63,stone)
      s.box(x+d*.23,2.21,v+.32,.11,4.46,.11,iron)
      for(const h of [.56,2.94,4.19])s.box(x+d*.24,h,v+.32,.16,.076,.16,iron)
      if(v>30)continue
      s.box(x+d*.09,3.52,v+2.73,.1,.85,2.24,'#403b31')
      for(let k=0;k<6;k++)s.box(x+d*.16,3.15+k*.144,v+2.73,.13,.07,2.26,oak,0,d*.48)
      s.box(x+d*.15,3.04,v+2.73,.33,.13,2.49,stone)
    }
  }
  s.box(-14,6.62,26,1.33,5.74,1.54,'#954f37')
  s.box(-14,9.56,26,1.62,.27,1.78,'#aa7654')
  for(const d of sides)s.cyl(-14+d*.35,10,26,.2,.26,.74,'#995835')
  carrier(aisle,1.86,0)
  clarkTable(aisle,-1.52,.04)
}

// Taunt HT11025. The board leans against the small trestle, clear
// of the iron column. Interpret the ledge behind it as a cutting table.
function clarkTable(s,x,z){
  const white={ornament:'#ece1c6'},ink='#29221f'
  s.box(x,.87,z-.36,1.02,.073,.79,white)
  for(const d of [-1,1]){
    for(const k of [-1,1])s.box(x+d*.411,.44,z-.36+k*.31,.062,.85,.069,white)
    s.box(x,.77,z-.36+d*.31,.91,.13,.048,white)
  }
  s.box(x,.946,z-.36,.71,.079,.51,'#b69061')
  s.box(x,.452,z+.113,.91,.84,.039,white,0,0,-.19)
  const board=document.createElement('canvas')
  board.width=280;board.height=256
  const face=board.getContext('2d')
  face.fillStyle='#ece1c6'
  face.fillRect(0,0,280,256)
  face.fillStyle=ink
  face.textAlign='center'
  face.font='bold 74px sans-serif'
  for(const [i,text] of ['R E A L','OXFORD','SAUSAGES'].entries())
    face.fillText(text,140,73+i*80,262)
  const map=new THREE.CanvasTexture(board)
  map.colorSpace=THREE.SRGBColorSpace
  const label=new THREE.Mesh(new THREE.PlaneGeometry(.9,.83),new THREE.MeshBasicMaterial({map}))
  label.rotation.x=-.19
  label.position.set(x,.456,z+.136)
  s.add(label)
  s.block(x,z-.26,1.01,.96,false)
}

// Carrier's cycle beside the butcher's counter, Taunt HT11025. The frame
// board is left unlettered as the delivery address is indistinct.
function carrier(s,x,z){
  const tyre={ornament:'#302d28'},frame={ornament:'#293e38'},rim={ornament:'#b7ac99'}
  const tube=(a,b,c,d,w=.034)=>s.beam(x,b,z+a,x,d,z+c,w,frame)
  for(const offset of [-.54,.54]){
    const v=z+offset
    const spoke=t=>[x,.388+.346*Math.cos(t),v+.346*Math.sin(t)]
    for(let j=0;j<24;j++){
      const a=spoke(j*Math.PI/12),b=spoke((j+1)*Math.PI/12)
      s.beam(...a,...b,.042,tyre)
      if(j%2===0)s.beam(x,.388,v,...a,.009,rim)
    }
    s.cyl(x,.388,v,.054,.054,.12,rim,10,Math.PI/2)
  }
  tube(-.54,.388,-.39,1.05)
  tube(-.41,.86,.29,.86)
  tube(-.41,.78,.11,.344)
  tube(.11,.344,.54,.388)
  tube(.54,.388,.32,1)
  tube(.11,.344,.32,1)
  s.cyl(x,.344,z+.11,.098,.098,.07,tyre,12,Math.PI/2)
  s.box(x,1.01,z+.33,.18,.064,.28,{ornament:'#6c4431'})
  s.box(x,1.07,z-.39,.58,.036,.04,rim)
  for(const d of [-1,1])s.box(x+d*.28,1.07,z-.32,.044,.05,.18,tyre)
  s.box(x,.718,z-.071,.052,.22,.51,'#e6d6b0')
  s.block(x,z,.38,1.75,false)
}
