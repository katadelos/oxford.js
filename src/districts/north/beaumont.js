import {placed} from '../../core/placement.js'

// Beaumont Street. Party walls from the 25-inch sheet. Historic
// England 1047375 and 1185150 describe the shared design. The distribution
// of individual door types, mansards and balcony ironwork is interpretive.
export function terrace(s,corners,depths,side){
  const stone='#d6c49f',cream='#e6d7b7',iron='#303431',slate='#514f51',glass='#3a4446'
  const fronts=['#cdb995','#c6b797','#caba9f','#d1bf9d']
  for(let i=0;i<depths.length;i++){
    const [a,b]=corners[i],[A,B]=corners[i+1]
    const x=(a+A)/2,z=(b+B)/2,w=Math.hypot(A-a,B-b),d=depths[i]
    const f=placed(s.level(x,z),x,z,Math.atan2((b-B)*side,(A-a)*side),0)
    const {box,beam,cyl}=f
    const col=fronts[i%4],brick='#955e48',eave=side===1?11.12:10.99
    const rise=side===1?3.25:2.86
    f.block(0,-d/2,w,d)
    box(0,(eave-1)/2,-d/2,w,eave+1,d,brick)
    box(0,5.5,-.06,w,11.94,.21,col)
    for(const [y,h,proj] of [[.45,.78,.13],[4.29,.21,.23],[8.16,.13,.12],[10.73,.14,.18],[10.92,.21,.31],[11.46,.12,.15]])
      box(0,y,.04,w,h,proj*2,stone)
    const mansard=i%3!==1
    for(const k of [-1,1]){
      function slope(start,end,y,Y){
        box(0,(y+Y)/2,-d/2+k*(start+end)/2,w,.15,Math.hypot(end-start,Y-y),slate,0,0,k*Math.atan2(y-Y,end-start))
      }
      if(mansard){
        slope(0,d/2-1.15,eave+rise,eave+2.17)
        slope(d/2-1.15,d/2,eave+2.17,eave)
      }else slope(0,d/2,eave+rise,eave)
      f.gable(k*(w/2-.09),eave,-d/2,.18,rise,d,brick)
      if(mansard)for(const end of [-1,1])
        f.gable(k*(w/2-.09),eave,-d/2+end*(d/2-1.15),.18,2.17,2.3,brick)
    }
    const stack=i%2?-1:1
    box(stack*(w/2-.41),eave+2.55,-d*.48,.82,3.47,1.72,brick)
    box(stack*(w/2-.41),eave+4.19,-d*.48,.99,.23,1.89,stone)
    for(const k of [-1,0,1])cyl(stack*(w/2-.41),eave+4.59,-d*.48+k*.52,.15,.2,.68,'#aa6745',8)
    function sash(u,y,v,W,H,face=1){
      box(u,y,v,W+.21,H+.19,.17,cream)
      box(u,y,v+face*.096,W,H,.077,glass)
      for(const t of [-1,1])box(u+t*W/6,y,v+face*.148,.036,H,.048,cream)
      for(const t of [-2,-1,0,1,2])box(u,y+H*t/6,v+face*.149,W,t?.033:.08,.05,cream)
      box(u,y-H/2-.11,v+face*.083,W+.36,.13,.32,stone)
    }
    const bays=w>6.45?3:2
    for(let j=0;j<bays;j++){
      const u=w*((j+.5)/bays-.5)
      if(j!==(i%2?0:bays-1))sash(u,2.45,.1,1.17,2.12)
      sash(u,6.04,.1,1.25,2.39)
      sash(u,9.29,.1,1.15,1.54)
      for(const y of [2.38,5.95,9.23])sash(u,y,-d,.99,1.61,-1)
      if(mansard&&j!==1){
        box(u,11.87,-.72,1.39,1.83,1.38,slate)
        box(u,12.83,-.74,1.54,.13,1.72,stone)
        sash(u,12,.025,.91,1.13)
      }
    }
    const door=(i%2?-1:1)*w*(.5-.5/bays)
    box(door,1.89,.139,1.41,2.56,.22,['#38433b','#563c32','#2d383c'][i%3])
    // Fanlight above the lintel. Each horizontal chord ends at the arch.
    for(let row=0;row<12;row++){
      const h=(row+.5)/12
      box(door,3.12+h*.68,.146,1.36*Math.sqrt(1-h*h),.059,.12,glass)
    }
    box(door,3.13,.27,1.46,.099,.14,cream)
    for(let j=0;j<12;j++){
      const t=(j+.5)*Math.PI/12
      box(door+.79*Math.cos(t),3.12+.79*Math.sin(t),.23,.23,.215,.32,stone,0,t)
      if(j%2)beam(door,3.12,.31,door+.68*Math.cos(t),3.12+.68*Math.sin(t),.31,.037,cream)
    }
    for(const k of [-1,1]){
      for(const y of [1.08,1.83,2.58])box(door+k*.32,y,.26,.47,.58,.055,'#43362d')
      cyl(door+k*.81,1.91,.26,.119,.164,2.53,stone,9)
      box(door+k*.81,3.13,.27,.37,.18,.43,cream)
    }
    for(let t=0;t<4;t++)box(door,.08+.16*t,.73-.15*t,1.94,.17,1.49-.3*t,stone)
    const veranda=side===1&&i>=8&&i<=9
    const reach=veranda?1.16:.59
    box(0,4.66,reach/2,w-.34,.15,reach,stone)
    for(const h of [4.79,5.51])box(0,h,reach,w-.36,.061,.071,iron)
    const bars=Math.ceil(w/.164)
    for(let j=0;j<=bars;j++)box((j/bars-.5)*(w-.41),5.15,reach,.031,.74,.035,iron)
    if(veranda){
      for(const k of [-1,0,1])cyl(k*(w/2-.21),6.17,reach,.046,.061,3.07,iron,8)
      box(0,7.76,.64,w,.12,1.51,'#536055',0,0,.19)
    }
  }
}

export function beaumont(s){
  terrace(s,[[4,-16.9],[10.3,-17],[15.9,-17.15],[21.6,-17.38],[29.8,-17.68],[37.6,-18],[44.2,-18.23],[50.9,-18.52],[57.6,-18.92],[66.35,-19.55],[73.65,-20.16]],
    [10.1,10.3,12.22,13.29,11.8,10.41,11.1,11.03,10.4,9.84],1)
  terrace(s,[[13.8,.9],[21.5,.73],[28.4,.52],[34.6,.38],[40.45,.25],[46.7,.13],[53.1,-.19],[59.7,-.68],[65.8,-1.15],[72.3,-1.73],[79.05,-2.15]],
    [9.85,9.63,9.55,9.69,9.31,9.13,11.11,10.71,11.63,11.7],-1)
}
