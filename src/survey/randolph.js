// Survey frame of the original Beaumont Street front. The treads run
// inwards from the projecting face of the porch, down the local -z axis.
export const randolphPorch={east:196.08,south:-23.95,yaw:Math.PI+.26,
  front:.18,width:2.26,depth:2.82,screen:.203,sill:.12,rise:.16,treads:[.47,.16,-.15]}

const {east,south,yaw,front,width,depth,screen,sill,rise,treads}=randolphPorch
const c=Math.cos(yaw),s=Math.sin(yaw)
export const randolphPoint=(x,z)=>[east+c*x+s*z,south-s*x+c*z]
export const randolphFloor=sill+treads.length*rise
export const hotelDoors={width:1.61,height:2.28,z:front+screen-depth}
export const randolphBounds=[190,-27,209,-11]
export const randolphEntrance={kind:'north/randolph/porch/entrance',
  at:randolphPoint(0,hotelDoors.z),normal:[s,c],width:hotelDoors.width,height:hotelDoors.height}

// Inner corners of the well. 14 + 14 + 7 equal rises between the
// porch landing and the floor below the two narrow lights.
const going=.315,foot=-.30,turn=foot+14*going,inner=-9.43
export const randolphFirst=6.37
export const randolphStair={foot,turn,south:inner,north:inner+14*going,lobby:turn-7*going-.51,
  width:2.03,going,rise:(randolphFirst-randolphFloor)/35}

export function randolphRise(a,b){
  const x=c*(a-east)-s*(b-south),z=s*(a-east)+c*(b-south)
  if(z>=hotelDoors.z&&Math.abs(x)<=width/2&&z<=front+treads[0]){
    let y=sill
    for(const nose of treads)if(z<=front+nose)y+=rise
    return y
  }
  if(z>-.16||z< -11.63||x< -9.95||x>turn+randolphStair.width)return
  if(z> -2.64&&x> -2.48&&(z>hotelDoors.z||Math.abs(x)>width/2))return
  const {north,lobby,rise:step}=randolphStair
  // Stop at the inner face of the front wall. Carrying this landing
  // into the wall puts the porch spandrel at the walker's shoulder.
  if(x>=lobby&&z>north+randolphStair.width)return
  const steps=(distance,count)=>Math.min(count,1+Math.floor(distance/going))
  let n=0
  if(x>=foot&&z<inner)n=steps(x-foot,14)
  else if(x>=turn&&z<north)n=14+steps(z-inner,14)
  else if(x>=lobby&&z>=north)n=28+(x>turn?0:steps(turn-x,7))
  return randolphFloor+n*step
}

// One bedroom per pair of lancets. Partition, doors and furniture are
// inferred. The wider room takes the double bed and a writing table.
export const guestPassage={centre:-8.825,width:1.49,wall:-8,door:1.08}
export const bedrooms=[
  {left:-9.79,right:-6.737,window:-8.223,door:-7.48,bed:-9.006,size:1.11,side:1},
  {left:-6.577,right:-2.49,window:-5.091,door:-5.87,bed:-3.72,size:1.50,side:-1}
]

// At the top step this deck overlaps the landing, then crosses the
// entrance vault. The two floors share a plan but never a collision mask.
export function randolphUpper(a,b,feet,level){
  if(Math.abs(feet-level)>.26)return
  const x=c*(a-east)-s*(b-south),z=s*(a-east)+c*(b-south)
  const {north,width}=randolphStair
  if(x>1.94||x< -9.79||z<inner-width||z>north+width)return
  if(x>=-2.04&&Math.abs(z-north-width/2)<.59)return level
  if(x>=-2.04&&x<=foot-.31&&z>inner-width+.31&&z<north+width-.31)return level
  if(x>=-9.48&&x<foot-.31&&Math.abs(z-guestPassage.centre)<.45){
    if(x< -8.18&&z< -8.99)return null // linen press
    return level
  }
  for(const {left,right,door,bed,size,side} of bedrooms){
    if(x<left+.28||x>right-.28)continue
    if(z< -7.62){
      if(z> -8.63&&Math.abs(x-door)<.25)return level
      continue
    }
    if(z> -3.58||Math.abs(x-bed)<size/2+.31&&z< -5.40)continue
    if((x-door)*side>.17&&z< -6.53)continue // open leaf and handle
    if(Math.abs(x-bed-side*(size/2+.244))<.48&&z< -7.11)continue
    if((side>0?x-left:right-x)<.92&&Math.abs(z+4.62)<.90)continue
    if(side>0){
      if(x>right-.79&&Math.abs(z+5.25)<.76)continue // trunk
    }else{
      if(x<left+.77&&Math.abs(z+5.96)<.72)continue // case stand
      if(Math.abs(x+5.34)<1.07&&z> -4.43)continue
      if(Math.abs(x+5.498)<.57&&Math.abs(z+4.414)<.54)continue
    }
    return level
  }
  return null
}
