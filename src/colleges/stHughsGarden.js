import {Color} from 'three'
import {placed,retain} from '../core/placement.js'
import {mouldings} from '../architecture/nearby.js'
import {material} from '../architecture/materials.js'

const paint=material('paint','#e0d8bd'),iron='#393933',landing=2.70
const shutter=material('paint','#665f47')

function light(f,id,x,y,width,height,stone,pitch=0){
  const span=width+pitch
  for(const side of pitch?[-1,1]:[0]){
    const name=side?id+(side<0?'-left':'-right'):id
    f.opening({id:name,x:x+side*pitch/2,y,width,height,kind:'sash',lights:1,rows:2,trim:paint,sill:stone})
  }
  if(pitch)f.box(x,y,.012,pitch-width,height,.074,stone)
  f.box(x,y+height/2+.075,0,span+.27,.15,.14,stone)
  for(const k of [-1,1]){
    const jamb=x+k*(span/2+.057)
    f.box(jamb,y,.012,.114,height,.074,stone)
    for(const offset of [-.31,.31])f.box(jamb+k*.092,y+height*offset,.012,.07,.24,.074,stone)
  }
}

// The shutters are hung at the outer jambs of each group. The two
// singles between the gables have only a west leaf in the old views.
function leaf(f,x,side){
  const middle=x+side*.34
  f.box(middle,8.34,.104,.66,2.08,.075,shutter)
  for(const y of [7.37,8.34,9.31])f.box(middle,y,.15,.66,.102,.034,shutter)
  const hinge=retain(f,'shutter-hinges')
  for(const y of [7.56,9.12]){
    hinge.box(x,y,.05,.075,.1,.13,iron)
    hinge.cyl(x,y,.115,.026,.026,.21,iron,6)
    hinge.box(x+.14*side,y,.151,.28,.045,.024,iron)
  }
}

function rail(f,x,z,X,Z,y,Y=y){
  const bars=Math.ceil(Math.hypot(X-x,Z-z)/.15)
  for(const h of [.12,.94])f.beam(x,y+h,z,X,Y+h,Z,.049,iron)
  for(let i=0;i<=bars;i++){
    const t=i/bars,w=i===0||i===bars?.055:.023
    // Socket the bar into the tread even at the bottom of a riser.
    const socket=y===Y?.02:.18
    f.box(x+(X-x)*t,y+(Y-y)*t+(.96-socket)/2,z+(Z-z)*t,w,.96+socket,w,iron)
  }
}

// W&W p32 marks the rightmost dining room light as a partly infilled
// door. The Davis view gives the direction of descent. The exact going,
// landing bearings and the section of the ironwork are inferred.
function gardenStair(f,x,stone){
  f.door({id:'lawn-door',x,width:.86,sill:landing,height:2.36,fanlight:'square',
    fanHeight:.61,kind:'glazed',paint,trim:paint})
  const left=x-.75,head=x+1.26,count=16,going=.29,step=landing/count,foot=head+(count-1)*going
  f.part('stone-flight',{kind:'stair',x:(left+foot)/2,y:landing/2,width:foot-left,height:landing,depth:1.52})
  f.obstacle((left+foot)/2,.76,foot-left,1.52)
  f.box((left+head)/2,landing-.115,.76,head-left,.23,1.52,stone)
  for(const u of [left+.14,head-.14])f.box(u,landing/2-.3,1.30,.28,landing+.14,.36,stone)
  for(let i=1;i<count;i++){
    const y=landing-step*i,u=head+(i-.5)*going
    f.box(u,y/2-.15,.76,going,y+.08,1.49,stone)
    f.box(u,y-.055,.76,going+.04,.11,1.54,stone)
  }
  const guard=retain(f,'stone-flight')
  rail(guard,left,.08,left,1.45,landing)
  rail(guard,left,1.45,head,1.45,landing)
  for(const z of [.08,1.45])rail(guard,head,z,foot,z,landing,step)
}

function groundBay(f,spec){
  const {x,width,frontWidth,projection:d}=spec
  const a=width/2,b=frontWidth/2
  const [,left,right]=f.bay(spec)
  f.footprintPolygon([[x-a,0],[x-b,d],[x+b,d],[x+a,0]])
  f.obstacle(x,d/2,frontWidth,d)
  for(const cant of [left,right])cant.obstacle(0,-.07,cant.w,.14)
}

// Plan p25 shows two lights across the face and one on either cant.
// W&W pp31–32 record the balcony and the later spiral stair at its side.
// The basement lights are estimated from the altered elevation.
function drawingRoom(f,x,stone){
  groundBay(f,{id:'drawing-room',x,width:4.66,frontWidth:2.50,projection:1.56,
    surround:stone,base:-.65,top:6.58,courses:[2.65,6.12,6.58],trim:paint,
    lights:2,aperture:.86,returnAperture:.85,mullion:.13,
    tiers:[{y:1.25,height:1.47},{y:4.37,height:2.66}]})
  const door=x+3.42
  f.door({id:'balcony-door',x:door,width:.87,sill:landing,height:2.34,
    fanlight:'square',fanHeight:.63,kind:'glazed',trim:paint,paint})
  light(f,'below-balcony',door,1.25,.79,1.43,stone)
  const left=x+2.15,right=door+.78
  f.box((left+right)/2,landing-.10,.5,right-left,.2,1,stone)
  const balcony=retain(f,'balcony')
  for(const u of [door-.68,door+.68])balcony.beam(u,1.92,0,u,landing-.18,.78,.118,iron)
  for(const u of [left+.04,right-.04])rail(balcony,u,.04,u,.95,landing)
  rail(balcony,left+.04,.95,right-.04,.95,landing)
}

// Davis, W&W p26: a single hipped skirt across the two projections,
// lost on addition of the sun room. Cant angles and divisions estimated.
function doubleBay(f,stone,slate){
  for(const [id,x] of [['west',-2.325],['east',2.475]]){
    groundBay(f,{id:id+'-bay',x,width:4.26,frontWidth:2.37,projection:1.25,
      base:-.68,top:3.04,lights:2,aperture:.91,returnAperture:.78,
      y:1.59,height:2.34,surround:stone,trim:paint})
  }
  const quad=mouldings(f),cover=new Color(slate.tint??slate)
  const a=[-4.61,3.10,0],b=[-4.61,3.10,1.44],c=[4.76,3.10,1.44],d=[4.76,3.10,0]
  const l=[-3.17,3.64,0],r=[3.32,3.64,0]
  quad(cover,a,b,l)
  quad(cover,b,c,r,l)
  quad(cover,c,d,r)
  f.box(.075,3.055,1.4,9.38,.12,.105,slate)
  for(const u of [a,d])f.box(u[0],3.055,.72,.105,.12,1.44,slate)
  f.beam(...b,...l,.067,slate)
  f.beam(...c,...r,.067,slate)
}

export function gardenFront(p,villa,extension,{stone,slate,red}){
  // W&W pp25–26 (tennis photograph and Davis postcard) both look
  // towards the house from the garden. The surveyed levels on p32
  // distinguish the old floor lines from those of the 1894 addition.
  const v=villa.elevation('garden',placed(p,-6.4,5.9,0,0),{width:15.8,skin:true})
  drawingRoom(v,-5.05,stone)
  // Three tall openings to the dining room. Two singles at service level.
  light(v,'dining',3.28,4.37,.86,2.66,stone,1.08)
  gardenStair(v,4.9,stone)
  for(const [i,u] of [2.74,4.90].entries())light(v,'service-'+i,u,1.25,.94,1.43,stone)
  // First floor west to east: pair, two separate singles, pair.
  light(v,'west-chamber',-5.05,8.34,.82,2.06,stone,.98)
  light(v,'dressing-room',.02,8.34,.82,2.06,stone)
  light(v,'east-chamber-single',2.44,8.34,.82,2.06,stone)
  light(v,'east-chamber',5.45,8.34,.82,2.06,stone,.98)
  leaf(v,-3.98,1)
  for(const u of [-.56,1.86,4.38])leaf(v,u,-1)
  leaf(v,6.52,1)
  v.cyl(1.18,4.65,.105,.063,.063,9.56,iron,8)
  for(const y of [2.59,6.56])v.course({y,height:.13,depth:.11,material:red})

  const link=extension.elevation('stair-link',placed(p,3.075,5.9,0,0),{width:3.15,top:11.78,skin:true})
  for(const [i,x] of [-.78,.78].entries()){
    light(link,'landing-'+i,x,5.22,.66,1.74,stone)
    light(link,'upper-'+i,x,8.59,.66,1.44,stone)
    light(link,'loft-'+i,x,11.05,.66,.89,stone)
  }
  const twin=extension.elevation('garden',placed(p,9.475,5.9,0,0),{width:9.65,top:10.3,skin:true})
  for(const [id,x] of [['west',-2.325],['east',2.475]]){
    light(twin,id+'-lower',x,4.885,1.03,2.29,stone)
    light(twin,id+'-upper',x,8.325,1.03,2.15,stone)
  }
  doubleBay(twin,stone,slate)
  // Stone cornice and six projecting supports on the wider gable alone.
  twin.box(-2.325,6.48,.093,5,.19,.34,stone)
  for(const u of [-2.02,-1.39,-.76,.76,1.39,2.02])twin.box(u-2.325,6.235,.085,.14,.30,.28,stone)
  for(const f of [link,twin])f.course({y:6.58,height:.11,depth:.09,material:red})
}
