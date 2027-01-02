// Golden Cross 1907. Set out on the coachway axes. Pantin figs 15-16,
// Gill OXGOX19 figs 5-6. Numbers of risers, attic access and furnishings
// are inferred. Both upper storeys retain the two separate stair heads.
export const floors=[.15,3.35,6.02,8.61]
export const westStair={x:18.88,r:1.08,start:3.84,turn:5.04,round:true}
export const eastStair={x:27.47,r:.949,start:4.26,turn:5.52,round:false}
export const rooms=[
  {id:'C',a:14.1,b:17.8,light:16.13,bed:15.23,stand:17.38,fire:17.12,stack:17.32,top:12.86,flues:3},
  {id:'D',a:19.96,b:23.43,light:21.70,bed:22.55,stand:20.38,fire:20.64,stack:20.71,top:11.69,flues:3},
  {id:'E',a:23.43,b:26.521,light:25.02,bed:24.25,stand:26.10,fire:25.53,stack:25.49,top:12.361,flues:3},
  {id:'F',a:28.419,b:31.5,light:29.94,bed:30.62,stand:28.84,fire:29.36,stack:29.41,top:11.16,flues:2}
]
// Stack feet bear directly on the corbelled upper breasts.
export function stackFoot({stack,flues}){
  return {x:stack,z:6.398,width:flues*.351,depth:.561,flues,base:8.35,shoulder:8.824}
}
export const groundLine=x=>x<18.08?1.55:x<19.61?1.19:x<23.43?1.78:
  x<26.61?1.22+Math.max(0,Math.abs(x-25.02)-.69)*.82/.9:2.51
export function inSouth(x,z){
  return x>=14.1&&x<=31.5&&z>=groundLine(x)&&z<=6.8
}

// Five straight treads, eight winders, five back. The eastern winders
// continue to the square enclosure. The radius at the walk line is .55.
export function stairSection({x,r,start,turn,round},t,d){
  if(t<=5)return [x+d,start+t*(turn-start)/5]
  if(t>=13)return [x-d,start+(18-t)*(turn-start)/5]
  const a=(t-5)*Math.PI/8,c=Math.cos(a),s=Math.sin(a)
  const l=round?d:d/Math.max(Math.abs(c),s)
  return [x+c*l,turn+s*l]
}

export function southLevel(x,z,y){
  const west=x<23.43,s=west?westStair:eastStair,u=x-s.x,v=z-s.turn
  const at=h=>Math.abs(y-h)<.275?h:null
  if(Math.abs(u)<s.r&&z>=s.start){
    const r=Math.hypot(u,v)
    if(Math.abs(u)>s.r-.28||v<0&&Math.abs(u)<.34||
       v>=0&&(r<.35||(s.round?r:v)>s.r-.28))return null
    const t=v<0?5*(z-s.start)/(s.turn-s.start):5+8*Math.atan2(v,u)/Math.PI
    const n=Math.min(18,1+Math.floor(v<0&&u<0?18-t:t))
    for(let j=0;j<(west?3:2);j++){
      const h=at(floors[j]+n*(floors[j+1]-floors[j])/18)
      if(h!==null)return h
    }
    return null
  }
  if(y<3)return
  // Leave the low strip under the west rake to the foot of the bed.
  const attic=y>7.5
  if(z<(west?2.79:3.29)||z>6.32||x<14.58||x>31.02||
     Math.abs(x-23.43)<.31||attic&&(x<15.943||x>18.83))return null
  if(Math.abs(u)<s.r+.28){
    const door=west?3.22:3.60
    if(Math.abs(u)>s.r-.28&&Math.abs(z-door)>.26||z>s.start-.19&&Math.abs(u)<.32)return null
  }
  if(attic){
    if(x<16.84&&z>3.59||x>16.82&&z>4.68||x>17.48&&z>=3.84)return null
    return at(floors[3])
  }
  for(let i=0;i<rooms.length;i++){
    const {bed,stand,fire}=rooms[i]
    if((i+(y>5?2:1))%2&&Math.abs(x-bed)<.59&&Math.abs(z-3.495)<.45)return null
    if(Math.abs(x-bed)<.74&&Math.abs(z-4.81)<1.22||
       Math.abs(x-stand)<.50&&Math.abs(z-4.61)<.66||
       Math.abs(x-fire)<.95&&z>(west?5.26:5.68))return null
  }
  return at(floors[y>5?2:1])
}
