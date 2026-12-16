import {placed} from '../../core/placement.js'
import {masonry} from '../west/castle.js'

// Gloucester Green before the move to Oxpens. The 1900 OS hatching
// identifies the buildings between the pens and the two rows flanking
// the lane south of Beaumont Street. Lost elevations are interpretive.
export function greenFront(s){
  const stone='#c5b395',chalk='#e0d3b6',brick='#9d5941',buff='#ac7657',render='#cfbea2',
    tile='#854e3b',lead='#53545a',glass='#39454a',wood='#54402e',iron='#343535',
    green='#364836',blue='#374757',ochre='#b89462'
  const both=[-1,1]
  // Endpoints lie on the exposed face. Doors open toward local +Z.
  function front(x,z,X,Z,d,h,r,col,cover=lead){
    const a=(x+X)/2,b=(z+Z)/2,w=Math.hypot(X-x,Z-z),yaw=Math.atan2(z-Z,X-x)
    const f=placed(s.level(a,b),a,b,yaw,0)
    const {box:B,beam,cyl}=f
    if(col===render)B(0,(h-.76)/2,-d/2,w,h+.76,d,col)
    else masonry(f,0,(h-.76)/2,-d/2,w,h+.76,d,col,0,col===stone?'rubble':'brick')
    f.footprint(0,-d/2,w,d)
    f.obstacle(0,-d/2,w,d)
    for(const k of both){
      B(0,h+r/2,-d/2+k*d/4,w+.12,.158,Math.hypot(d/2,r)+.22,cover,0,0,k*Math.atan2(r,d/2))
      f.gable(k*(w/2-.092),h,-d/2,.19,r,d,col)
    }
    B(0,h+r,-d/2,w+.14,.15,.22,tile)
    B(0,h,.077,w+.08,.15,.24,iron)
    B(0,.26,.05,w,.57,.17,stone)
    cyl(-w/2+.11,h/2,.14,.059,.082,h,iron,7)
    function sash(u,y,W,H,v=0,frame=chalk,side=1){
      B(u,y,v+.039*side,W+.17,H+.21,.18,frame)
      B(u,y,v+.136*side,W,H,.085,glass)
      B(u,y,v+.19*side,W,.069,.066,frame)
      for(const k of both){
        B(u+k*W/6,y,v+.19*side,.039,H,.056,frame)
        B(u,y+k*H/4,v+.193*side,W,.038,.054,frame)
      }
      B(u,y-H/2-.128,v+.1*side,W+.37,.124,.33,stone)
    }
    function door(u,paint){
      B(u,1.27,.065,1.48,2.63,.21,chalk)
      B(u,1.216,.184,1.19,2.44,.133,paint)
      B(u,2.176,.26,.99,.32,.042,glass)
      B(u,2.58,.127,1.6,.148,.44,stone)
      for(const k of both){
        B(u+k*.25,2.17,.29,.041,.34,.075,chalk)
        for(const y of [.59,1.46])B(u+k*.26,y,.263,.413,.708,.048,wood)
      }
      B(u,.123,.25,1.53,.248,.68,stone)
      f.ball(u+.422,.989,.34,.134,.127,.128,ochre)
    }
    function stack(u){
      B(u,h+r+.18,-d/2,.93,2.34,1.16,brick)
      B(u,h+r+1.27,-d/2,1.17,.19,1.35,buff)
      for(const k of both)cyl(u,h+r+1.63,-d/2+k*.255,.121,.165,.61,'#a56848',8)
    }
    function loft(u,y,W,H,colour){
      B(u,y,.109,W,H,.231,colour)
      for(let j=1;j<12;j++)B(u+W*(j/12-.5),y,.242,.015,H,.042,wood)
      for(const k of both){
        for(const i of both)B(u+k*W*.255,y+i*H*.365,.258,W*.47,.085,.079,iron)
        beam(u+k*W*.454,y-H*.34,.249,u+k*.093,y+H*.34,.249,.112,wood)
      }
      B(u,y+H/2+.08,.138,W+.39,.18,.42,stone)
    }
    function dormer(u,W){
      B(u,h+.72,-.84,W,1.69,1.53,stone)
      f.gable(u,h+1.56,-.84,1.64,.95,W,stone,Math.PI/2)
      for(const k of both)B(u+k*W/4,h+2.04,-.84,1.95,.151,Math.hypot(.95,W/2)+.21,lead,Math.PI/2,0,k*Math.atan2(1.9,W))
      sash(u,h+.78,W-.44,1.16,.01)
    }
    return {...f,w,B,sash,door,stack,loft,dormer}
  }

  // Short and deep plots west of the Gloucester Lane mouth.
  function cottage(x,z,X,Z,d,h,n,col,paint,door,roof=lead,attic=false){
    const f=front(x,z,X,Z,d,h,Math.min(2.51,d*.32),col,roof)
    const bay=f.w/n
    for(let j=0;j<n;j++){
      const u=(j+.5)*bay-f.w/2
      if(j===door)f.door(u,paint)
      else f.sash(u,1.61,Math.min(1.27,bay-.74),1.48)
      if(h>5.13){
        f.sash(u,h-1.51,Math.min(1.12,bay-.76),1.34)
        f.sash(u,h-1.51,1.05,1.27,-d,chalk,-1)
      }
      if(h>7.85)f.sash(u,4.47,1.19,1.52)
    }
    if(attic)f.dormer(0,1.71)
    f.stack((door?-1:1)*(f.w/2-.69))
  }
  cottage(-21.54,35.17,-15.74,38.42,5.22,5.62,2,brick,blue,0,tile)
  cottage(-15.74,38.42,-8.29,39.56,6.81,6.07,3,render,green,1)
  cottage(-8.29,39.56,-2.64,40.14,7.65,6.22,2,buff,wood,1,tile,true)
  cottage(-2.64,40.14,3.69,40.82,7.69,6.29,2,buff,green,0,tile)
  cottage(3.69,40.82,10.67,41.87,8.37,7.98,3,render,blue,2)
  cottage(10.67,41.87,15.63,42.64,6.12,5.63,2,brick,wood,0)

  // The measured plot backs face a narrow service lane. Keep the gap to
  // the older coach houses and leave both ends of the lane unobstructed.
  const edge=[[22.62,44.72],[28.23,45.25],[34.14,45.96],[40.71,46.67],
    [46.73,47.37],[52.12,48.01],[58.47,48.76],[65.25,49.47],[70.67,50.13],
    [77.84,50.71],[84.44,50.59],[90.69,50.32]]
  const row=[
    [6.53,5.72,2,brick,wood,1,tile],[5.67,5.81,2,buff,green,0,tile],
    [6.12,6.18,2,render,blue,1,lead,true],[6.14,6.13,2,render,green,0],
    [6.48,5.96,2,brick,wood,1],[7.55,6.52,2,buff,blue,0,tile],
    [7.13,6.09,3,stone,green,1,tile,true],[6.61,5.92,2,brick,wood,1],
    [7.74,6.41,3,buff,blue,2],[7.96,6.62,2,render,wood,0,tile],
    [8.18,8.22,2,brick,green,1]
  ]
  for(let i=0;i<row.length;i++)cottage(...edge[i],...edge[i+1],...row[i])
  for(const [x,z,X,Z,d,h,col] of [
    [20.81,31.83,26.31,32.46,7.57,4.81,brick],
    [26.31,32.46,31.54,33.02,6.81,4.66,buff],
    [31.54,33.02,38.18,33.68,5.11,4.22,brick],
    [38.18,33.68,45.88,34.59,4.17,3.57,stone],
    [45.88,34.59,55.62,35.53,5.69,4.21,buff],
    [55.62,35.53,62.39,36.31,10.43,5.12,brick],
    [62.39,36.31,69.54,37.11,6.13,4.61,stone],
    [69.54,37.11,76.88,37.77,6.79,4.33,buff],
    [76.88,37.77,83.91,37.63,7.18,4.59,brick]
  ]){
    const f=front(x,z,X,Z,d,h,Math.min(2.45,d*.325),col,tile)
    f.loft(-f.w*.146,1.46,Math.min(3.41,f.w*.59),2.99,wood)
    f.sash(f.w*.312,1.69,.78,1.09,0,green)
    if(h>4.45)f.loft(-f.w*.146,3.94,1.36,1.18,green)
  }

  // The Blue Pig and the tenements on the island. Oxford Drinker 129,
  // p.24 describes two west doors, rough stone and a large dormer.
  const pub=front(86.32,78.37,85.34,67.53,5.63,8.81,2.89,stone)
  pub.door(-3.84,green)
  pub.door(3.84,green)
  for(const u of [-1.37,1.37])pub.sash(u,1.71,1.91,1.76,.07,green)
  for(const u of [-3.81,-1.29,1.29,3.81]){
    pub.sash(u,4.55,1.31,1.68)
    pub.sash(u,7.31,1.22,1.43)
    pub.sash(u,4.55,1.21,1.64,-5.63,chalk,-1)
  }
  pub.dormer(.03,3.13)
  pub.stack(-4.38)
  pub.stack(4.41)
  pub.B(0,3.21,.19,pub.w,.24,.41,green)
  pub.sign('THE BLUE PIG',0,3.21,.417,5.91,.501,green,chalk)
  pub.B(0,5.58,1.09,.091,.11,2.26,iron)
  pub.beam(0,6.37,0,0,5.57,1.87,.071,iron)
  pub.B(0,4.68,1.33,.123,1.39,1.58,wood)
  for(const k of both){
    pub.B(0,5.5,1.33+k*.51,.048,.38,.054,iron)
    pub.B(k*.074,4.68,1.33,.053,1.16,1.36,'#b8c9bd')
    const pigment='#315578'
    pub.ball(k*.124,4.71,1.39,.072,.55,.84,pigment)
    pub.ball(k*.124,4.73,.97,.076,.41,.39,pigment)
    pub.B(k*.126,4.71,.756,.044,.14,.16,pigment)
    for(const t of both)pub.B(k*.126,4.41,1.38+t*.26,.047,.24,.109,pigment)
    pub.B(k*.127,4.94,.918,.045,.16,.083,pigment,0,0,-.3)
    pub.B(k*.142,4.78,.88,.035,.046,.047,iron)
  }
  cottage(85.34,67.53,84.97,60.79,4.55,6.18,2,buff,green,1,tile)
  cottage(93.93,60.36,89.54,60.49,6.86,6.12,2,brick,wood,1)
  cottage(94.04,67.19,94.99,77.58,3.31,6.76,3,render,wood,1,tile)
  // End facing Red Lion Square.
  for(const y of [1.68,4.5,7.28]){
    pub.B(-pub.w/2-.063,y,-2.82,.172,1.81,1.49,chalk)
    pub.B(-pub.w/2-.173,y,-2.82,.077,1.61,1.29,glass)
    for(const k of both)pub.B(-pub.w/2-.23,y,-2.82+k*.215,.056,1.61,.039,chalk)
    for(const j of [-1,0,1])pub.B(-pub.w/2-.23,y+j*.402,-2.82,.061,.047,1.29,chalk)
    pub.B(-pub.w/2-.16,y-.96,-2.82,.39,.15,1.69,stone)
  }

  // OS 1900: two hatched buildings between the yard lines, one explicitly
  // labelled Mortuary. The pen rails and the rest of the yard stay open.
  const hut=front(18.44,89.38,34.67,90.31,9.71,3.55,2.41,buff,lead)
  hut.loft(0,1.46,3.27,3.03,green)
  for(const k of both){
    hut.door(k*6.72,green)
    hut.sash(k*3.59,1.74,1.76,1.58)
    hut.sash(k*3.59,1.74,1.76,1.58,-9.71,chalk,-1)
    hut.B(k*8.16,1.87,-4.88,.151,1.77,2.43,stone)
    hut.B(k*8.27,1.87,-4.88,.096,1.52,2.16,glass)
    for(const j of [-1,0,1])hut.B(k*8.34,1.87,-4.88,.068,1.52,.071,green)
  }
  const mortuary=front(18.92,104.27,29.74,105.31,7.01,3.91,2.27,brick,lead)
  mortuary.loft(0,1.44,2.27,3.02,wood)
  for(const k of both){
    mortuary.sash(k*3.37,2.52,1.29,1.13)
    mortuary.B(k*5.45,4.53,-3.52,.13,.84,1.36,iron)
    for(let j=-2;j<=2;j++)mortuary.B(k*5.54,4.53+j*.15,-3.52,.18,.059,1.35,wood)
  }
}
