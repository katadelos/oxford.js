import {site} from '../../core/site.js'
import {marketGrid} from '../../survey/marketSurvey.js'

// West side of the Turl, c.1909. Plot tails and the kink at the Mitre entry
// follow the OS 25-inch city plate. Earth at 441,216 (plan and both obliques)
// and EA DSM minus DTM: about 9–11 m over the inn, 12–14 m south of the entry.
// Exclude the present infill over the northern court and the modern white shed.
// The roof coverings, displays, lost yard elevations and shop colours are inferred.
const brick='#a1664e',ash='#ccb693',ivory='#ede1c5',oak='#4c3326',glass='#354449'
const slate='#525255',tile='#81513d',lead='#454343',gold='#e5c384',green='#233f36'
const both=[-1,1],pi=Math.PI

function range(a,b,A,B){
  const w=Math.hypot(A-a,B-b)
  return {...site(0,0,(a+A)/2,(b+B)/2,Math.atan2(B-b,A-a)),w}
}
function sash(s,x,y,z,w,h,n=2,face=1){
  s.box(x,y,z+face*.04,w+.17,h+.17,.14,ivory)
  s.box(x,y,z+face*.12,w,h,.06,glass)
  s.box(x,y-h/2-.12,z+face*.1,w+.33,.14,.32,ash)
  s.box(x,y,z+face*.16,w,.064,.06,ivory)
  for(let j=1;j<n;j++)s.box(x+w*(j/n-.5),y,z+face*.163,.052,h,.06,ivory)
}
function roof(s,d,h,r,color){
  const pitch=Math.atan2(2*r,d)
  for(const k of both){
    s.gable(k*(s.w/2-.09),h,-d/2,.18,r,d,color)
    s.box(0,h+r/2,(k-2)*d/4,s.w+.07,.15,Math.hypot(d/2,r)+.24,slate,0,0,k*pitch)
  }
  s.box(0,h+r,-d/2,s.w+.08,.16,.19,lead)
}
function stack(s,x,y,z){
  s.box(x,y,z,.66,2.9,1.06,brick)
  s.box(x,y+1.36,z,.82,.23,1.22,ash)
  for(const k of both)s.cyl(x,y+1.72,z+k*.25,.126,.17,.58,tile,8)
}
function shop(s,x,w,paint,name,shoes=false){
  const half=w/2
  s.box(x,1.64,.04,w,3.34,.17,paint)
  s.box(x,1.42,.14,1.1,2.84,.12,oak)
  s.box(x,1.93,.22,.83,1.49,.055,glass)
  s.box(x,.61,.215,.8,.76,.065,paint)
  s.ball(x-.36,1.09,.29,.085,.085,.085,gold)
  s.box(x,.06,.29,1.24,.14,.67,ash)
  for(const k of both){
    const u=x+k*(half+.57)/2,l=half-.89
    s.box(u,1.6,.18,l,2.13,.22,glass)
    for(const f of [.64,half-.14]){
      s.box(x+k*f,1.57,.225,.19,3.21,.36,paint)
      for(const y of [.22,2.71])s.box(x+k*f,y,.24,.26,.22,.42,oak)
    }
    s.box(u,2.35,.326,l,.074,.08,paint)
    if(name==='MAIDENHEAD HOTEL'){
      // Curtained public room with a fanlight.
      s.box(u,1.03,.3,l,1.02,.11,paint)
      s.box(u,1.02,.368,l-.21,.69,.06,oak)
      s.box(u,1.02,.407,l-.31,.59,.041,paint)
      for(let j=0;j<14;j++){
        const a=u+l*((j+.5)/14-.5)
        s.box(a,1.84,.32,l/14,.54,.047,j%2?'#dfd1b6':'#bcb095')
        if(j%2)s.box(a,2.51,.33,.042,.29,.081,oak)
      }
      for(const y of [.56,1.52,2.12])s.box(u,y,.38,l,.078,.15,oak)
      for(const t of [-1,1])s.box(u+t*l/4,1.94,.375,.072,.8,.11,paint)
    }else for(const y of [.61,1.16]){
      s.box(u,y,.33,l,.07,.23,oak)
      const n=Math.floor(l/.36)
      for(let j=0;j<n;j++){
        const a=u+l*((j+.5)/n-.5)
        if(shoes){
          s.ball(a,y+.13,.36,.17,.072,.08,oak)
          s.box(a+.074,y+.2,.36,.15,.17,.135,oak)
        }else if(name){
          const h=.27+.055*(j%3)
          s.cyl(a,y+h/2,.36,.13,.13,h,j%2?oak:green,8)
          s.cyl(a,y+h,.36,.14,.14,.029,gold,8)
          s.box(a,y+h/2,.49,.16,.11,.014,ivory)
        }else s.box(a,y+.2,.36,.28,.31,.14,[gold,tile,ash,oak][j%4])
      }
    }
    s.box(u,1.59,.405,.052,2.13,.062,paint)
    s.box(x,k*.31+3.08,.22,w,.105,.46,paint)
  }
  if(name)s.sign(name,x,3.08,.3,w-.4,.49,paint,gold)
}

// NHLE 1047096, 1369437, 1049042, 1047097 and 1369438, south to north.
// Oxford History, The Turl (Maidenhead sale, Jackson’s Oxford Journal
// 31 July 1841, closed 1911) and Hedderly ghost sign (Kelly’s 1899, 1901 census).
function house(line,no,d,h,r,color,paint,gables=0){
  const s=range(...line),w=s.w
  s.box(0,h/2-.38,-d/2,w+.05,h+.76,d,color)
  s.block(0,-d/2,w,d)
  const over=(no===14||no===10) ? .23 : 0
  if(over)s.box(0,(h+6.3)/2,over/2,w,h-6.3,over,color)
  for(const y of [h-.1,6.3])s.box(0,y,over,w,.18,.34,ivory)
  if(gables){
    const span=w/gables
    for(let i=0;i<gables;i++){
      const x=(i+.5)*span-w/2
      s.gable(x,h,(-d+over)/2,d+over,r,span,color,pi/2)
      for(const k of both){
        s.box(x+k*span/4,h+r/2,(-d+over)/2,Math.hypot(span/2,r)+.08,.16,d+over+.32,
          no===3?tile:slate,0,-k*Math.atan2(2*r,span))
        s.beam(x+k*span/2,h,over+.2,x,h+r,over+.2,.16,ivory)
      }
      if(no!==10)sash(s,x,h+.89,over,no===3?1.59:1.18,1.04,no===3?3:2)
    }
  }else roof(s,d,h,r,color)
  stack(s,-w/2+.59,h+r*.67,-d*.64)
  const count=Math.max(2,Math.round(w/3))
  for(let i=0;i<count;i++){
    const u=w*((i+.5)/count-.5)
    for(const y of [4.83,7.53])sash(s,u,y,-d,1.04,1.49,2,-1)
    if(i)sash(s,u,1.75,-d,1.02,1.39,2,-1)
    else s.box(u,1.1,-d-.04,1.22,2.42,.13,oak)
  }
  for(const upper of [false,true]){
    const n=no===6?(upper?6:2):no===3||no===8?(upper?2:3):no===10?4:2
    const y=upper?(h+6.3)/2:4.87
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5),bay=no===14&&!upper,arched=no===6&&upper
      const width=arched?.85:no===6?2.55:bay?2.14:no===14||no===10&&i>=2?1.85:1.16
      if(bay){
        s.box(u,y,.29,2.32,2.24,.62,color)
        for(const k of both){
          s.box(u+k*1.16,y,.3,.065,1.86,.43,glass)
          s.box(u,y+k*1.16,.33,2.6,.17,.88,ivory)
        }
      }
      sash(s,u,y,bay?.6:upper?over:0,width,upper?1.51:1.92,width>1.6?3:2)
      if(arched){
        s.cyl(u,y+.75,.06,.51,.51,.13,ivory,16,0,pi/2)
        s.cyl(u,y+.75,.126,.42,.42,.06,glass,16,0,pi/2)
      }else if(!bay)s.box(u,y+(upper?.9:1.11),upper?over+.1:.1,width+.34,.1,.34,ivory)
    }
  }
  if(no===6||no===8){
    shop(s,-w/4,w/2,paint,no===6?'BOOT MAKER':'',no===6)
    shop(s,w/4,w/2,green,'')
  }else if(no===10){
    shop(s,-w*.375,w*.25,green,'')
    shop(s,w*.125,w*.75,paint,'MAIDENHEAD HOTEL')
    for(const k of both){
      const x=w*.125+k*2.26
      s.beam(x,3.61,0,x,3.61,.83,.08,lead)
      s.cyl(x,3.21,.81,.23,.16,.56,{gas:'#f8dba1'},6)
      s.cyl(x,3.55,.81,.08,.29,.17,lead,6)
      s.cyl(x,2.91,.81,.13,.17,.11,lead,6)
    }
  }else shop(s,0,w,paint,no===14?'W. HEDDERLY   ·   TOBACCONIST':'')
  const pipe=no===14?0:w/2-.19
  s.cyl(pipe,h/2,.28,.066,.066,h,lead,7)
  s.box(pipe,h-.31,.29,.28,.34,.25,lead)
}

// Service buildings face the lanes, not the street. Keep the narrow cuts
// between successive shop tails and grade the sills individually.
function wing(a,b,A,B,d,h,r,wall=brick){
  const s=range(a,b,A,B),w=s.w
  s.box(0,h/2-.4,-d/2,w,h+.8,d,wall)
  s.block(0,-d/2,w,d)
  roof(s,d,h,r,wall)
  if(h>5)stack(s,w/2-.61,h+r*.55,-d*.55)
  const count=Math.max(1,Math.floor(w/2.65))
  for(let i=0;i<count;i++){
    const u=w*((i+.5)/count-.5)
    if(i===0){
      s.box(u,1.06,.055,1.42,2.41,.13,oak)
      for(const y of [.48,1.83])s.box(u,y,.14,1.38,.12,.09,lead)
      s.box(u,2.35,.08,1.65,.2,.28,ash)
    }else sash(s,u,1.69,0,1.18,1.29,3)
    if(h>4.85)for(const k of both)sash(s,u,h-1.42,k>0?0:-d,1.03,1.29,2,k)
  }
  s.box(0,h,.11,w,.16,.19,lead)
  s.cyl(w/2-.19,h/2,.17,.074,.074,h,lead,7)
}
function wall(a,b,A,B,h){
  const {box,obstacle,w}=range(a,b,A,B)
  box(0,h/2-.28,0,w+.1,h+.56,.28,brick)
  box(0,h,0,w+.16,.13,.41,ash)
  obstacle(0,0,w,.29)
}
function entry(){
  const s=range(453.36,230,452.62,227.24),r=s.w/2
  s.box(0,4.86,-2.3,s.w,2.82,4.6,ash)
  s.box(0,6.31,-2.3,s.w+.36,.2,5,slate)
  for(const k of both){
    s.box(k*(r-.14),1.6,-2.3,.28,4,4.6,ash)
    s.block(k*(r-.14),-2.3,.28,4.6)
    s.box(k*(r-.15),2.68,.06,.45,.16,.44,ivory)
  }
  for(let i=0;i<14;i++){
    const a=pi*i/14,b=pi*(i+1)/14
    s.beam((r-.18)*Math.cos(a),2.69+.79*Math.sin(a),.07,
           (r-.18)*Math.cos(b),2.69+.79*Math.sin(b),.07,.25,ivory)
  }
  sash(s,0,4.85,0,1.06,1.39)
}
function northCourt(){
  // Covered Market Heritage Statement (2015), figs 7–8, 1872 and 1898–1900 OS: the corner remains
  // open beside No.14. Take the clipped enclosure and letter box from city.webp.
  const side=range(440.7,193.92,429.65,199.86)
  for(const x of [-4.6,-1.91,1.83,4.6]){
    for(const y of [4.78,7.49])sash(side,x,y,.03,1.13,1.52)
    if(x===-1.91)side.box(x,1.12,.08,1.22,2.53,.17,oak)
    else sash(side,x,1.73,.03,1.15,1.59)
  }
  side.box(0,8.81,.01,12.6,.16,.29,lead)
  side.cyl(.62,4.33,.11,.075,.075,8.88,lead,7)
  wall(416.7,182.2,431.7,175.4,1.81)
  wall(431.7,175.4,435.4,177.1,1.81)
  wall(435.4,177.1,438.04,185.44,1.81)
  wall(439.15,189.05,440.7,193.92,1.81)
  wall(417.9,190.63,426.34,188.09,1.63)
  wall(426.34,188.09,430,189.85,1.63)
  wall(430,189.85,432.55,197.1,1.63)
  for(const [a,b] of [[431.7,175.4],[435.4,177.1],[438.04,185.44],[439.15,189.05]]){
    const s=site(0,0,a,b,-.3)
    s.box(0,.94,0,.56,2.52,.56,brick)
    s.box(0,2.19,0,.72,.18,.72,ash)
    s.block(0,0,.55,.55)
  }
  const s=site(0,0,432.25,174.09,0)
  s.cyl(0,.69,0,.25,.25,1.39,'#a32c1d',14)
  s.cyl(0,.14,0,.29,.3,.29,lead,14)
  s.cyl(0,1.4,0,.27,.32,.13,'#922e1f',14)
  s.box(0,1.12,-.25,.24,.067,.05,lead)
  s.box(0,.88,-.25,.19,.26,.05,ivory)
  s.obstacle(0,0,.54,.54)
  // Open leaves and iron straps inside the piers. Leave the full cartway clear.
  const gate=site(0,0,438.6,187.23,-.3)
  for(const k of both){
    gate.box(-.87,.92,k*1.73,1.72,1.91,.13,oak)
    for(let i=0;i<8;i++)gate.box(-.13-i*.21,.93,k*1.73,.19,1.96,.16,i%2?'#734733':'#805339')
    gate.beam(-1.59,1.66,k*1.62,-.09,.27,k*1.62,.11,oak)
    for(const y of [.26,1.59])gate.box(-.84,y,k*1.62,1.58,.095,.049,lead)
    gate.obstacle(-.87,k*1.73,1.72,.18)
  }
  // Stacked timber cases against the partition leave the gate open.
  for(let i=0;i<6;i++){
    const c=site(0,0,421+i*1.1,191-i*.31,-.29)
    for(let j=0;j<1+i%3;j++){
      c.box(0,.31+j*.63,0,1.06,.62,.81,'#9d7046')
      for(const k of both)c.box(k*.42,.31+j*.63,0,.11,.62,.89,'#be915c')
    }
    c.obstacle(0,0,1.06,.84)
  }
}

export function marketEast(){
  // Narrow south end and the turn out of the High; keep the Mitre entry open.
  house([458,260,457.98,254.23],2,8.7,9.32,1.98,ash,green)
  house([457.98,254.23,456.71,246.7],3,9.88,9.95,3.57,ivory,oak,1)
  house([456.71,246.7,455.53,241.82],4,9.5,10.4,2.68,'#b98167','#392f2b',1)
  house([455.53,241.82,454.96,237.36],5,9.5,10.4,2.68,ivory,'#50402f',1)
  house([454.96,237.36,453.36,230],6,8.72,9.86,2.28,'#bfccce',oak)
  entry()
  house([452.62,227.24,450.61,220.5],8,7.27,8.62,1.79,ivory,oak)
  house([450.61,220.5,446.73,207.32],10,7.24,8.25,1.94,'#dcd2b8','#522925',4)
  house([446.73,207.32,445.4,202.66],13,7.7,8.68,1.63,'#b77966',green)
  house([445.4,202.66,440.7,193.92],14,12.54,8.84,2.68,'#e0ddcd','#2e393a',2)
  northCourt()
  // Northern outhouses and the cross ranges behind the inn.
  wing(421.65,204.95,431.29,202.43,3.94,3.36,1.04)
  wing(423.41,212.96,441.5,207.58,4.41,5.24,1.53)
  wing(426,221.35,443.23,216.49,5.01,5.65,1.71,ash)
  wing(428,227.82,445.75,222.41,6.62,7.93,2.13)
  // Long back range against the market wall, parallel to its last aisle.
  const edge=v=>marketGrid(29.65,v)
  wing(...edge(25),...edge(-10),4.15,5.16,1.48,ash)
  wing(438.77,239.3,447.33,236.76,4.28,3.16,1.12)
  wing(440,248.92,448.09,247.13,3.95,4.12,1.24)
  wing(440.25,261.96,450.1,260.74,6.2,7.29,2.02)
  wall(438.8,239.12,440.24,256.06,2.12)
  wall(439.45,244.42,447.56,242.69,1.97)
  wall(439.93,252.35,449.88,250.91,1.94)
}
