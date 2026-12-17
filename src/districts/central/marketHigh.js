import {site} from '../../core/site.js'

const cream='#e5dabf',ash='#c7b597',chalk='#d8ccb3',slate='#525454',brick='#9b6552'
const wine='#5c3429',iron='#333934',oak='#60402c',glass='#3d4c4f',gold='#ead098'
const pi=Math.PI

// A sash in a wall facing +z, -z or either return.
function sash(s,x,y,z,w,h,a=0,lit=false){
  const box=(u,v,t,W,H,D,c)=>s.box(x+u*Math.cos(a)+t*Math.sin(a),y+v,z+t*Math.cos(a)-u*Math.sin(a),W,H,D,c,a)
  box(0,0,.04,w+.16,h+.17,.14,cream)
  box(0,0,.12,w,h,.04,lit?{display:glass}:glass)
  box(0,0,.16,w,.065,.05,cream)
  for(const d of [-1,1]){
    box(0,d*h*.25,.16,w,.03,.04,cream)
    box(w*d/6,0,.16,.034,h,.04,cream)
  }
  box(0,-h/2-.09,.12,w+.36,.14,.35,ash)
}

export function backElevation(s,x,z,w,h){
  const n=Math.max(1,Math.floor(w/2.3))
  s.box(x,h-.12,z-.11,w,.18,.25,oak)
  s.box(x,h,z-.22,w,.14,.14,iron)
  s.box(x-w/2+.25,h/2,z-.21,.1,h,.12,iron)
  for(let j=0;j<n;j++){
    const u=x+w*((j+.5)/n-.5)
    if(!j){
      s.box(u,1.1,z-.08,1.24,2.35,.16,oak)
      s.box(u,1.1,z-.18,1.01,2.17,.1,iron)
      for(const v of [.53,1.49])s.box(u,v,z-.24,.85,.77,.08,oak)
      s.box(u,2.35,z-.1,1.45,.19,.34,ash)
    }else sash(s,u,1.81,z,1.03,1.41,pi)
    for(let y=4.62;y<h-.85;y+=2.8)sash(s,u,y,z,1.03,1.56,pi,j===1)
  }
}

function range(s,x,z,w,d,h,r,c){
  s.box(x,h/2-.48,z,w,h+.96,d,c)
  s.block(x,z,w,d)
  s.gable(x,h,z,w,r,d,c)
  for(const k of [-1,1])s.box(x,h+r/2,z+k*d/4,w+.08,.13,Math.hypot(d/2,r)+.2,slate,0,0,k*Math.atan2(2*r,d))
  backElevation(s,x,z-d/2,w,h)
}

// Malcolm Graham, Oxoniensia XLIV (1979) p.83, plan of the passage
// shoulders behind the High shops. Roof lights and fittings are inferred.
export function passageFittings(s,portals,shoulder,front){
  const d=shoulder-35,mid=35+d/2
  for(let i=0;i<3;i++){
    const a=portals[i]+2,b=portals[i+1]-2,w=b-a,x=(a+b)/2
    range(s,x,mid,w,d,4.36,1.26,i===0?brick:chalk)
    // Short transverse roof lights. Leave a service margin at each end.
    for(const k of [-1,1]){
      const angle=k*Math.atan2(2.52,d)
      s.box(x,5.1,mid+k*d/4,w-2,.09,2.37,'#839392',0,0,angle)
      for(let j=0;j<=8;j++)s.box(x+(j/8-.5)*(w-2),5.16,mid+k*d/4,.07,.08,2.51,iron,0,0,angle)
    }
  }
  for(const [i,x] of portals.entries()){
    const depth=front-35
    s.box(x,-.079,35+depth/2,4,.208,depth,'#a89b89')
    for(let j=1;j<22;j++)s.box(x,.028,35+j*depth/22,3.67,.009,.017,'#695f51')
    for(const k of [-1,1]){
      s.box(x+k*1.89,1.69,mid,.22,4.13,d,ash)
      s.block(x+k*1.89,mid,.22,d)
      s.box(x+k*1.65,.03,35+depth/2,.19,.018,depth,'#72665a')
      const paint=[iron,wine,'#35474c','#334a3c'][i]
      for(const z of [mid,shoulder+2.46,front-2.64]){
        const panel=(u,y,t,w,h,l,c)=>s.box(x+k*u,y,z+t,w,h,l,c)
        panel(1.74,1.49,0,.17,3.05,3.82,paint)
        panel(1.64,1.72,0,.06,1.97,3.57,{display:'#374448'})
        for(const y of [.16,.69,2.29,2.76,3.02])panel(1.59,y,0,.17,.08,3.9,oak)
        for(let j=-3;j<=3;j++)panel(1.59,1.7,j*.59,.07,2.06,.052,paint)
        // Trades on either side carry their displays round the corner.
        // Drapery, flasks, china, a dyer’s swatches and books.
        const trade=2*i+(k>0?1:0)
        panel(1.57,1.47,0,.24,.062,3.44,oak)
        for(let j=-2;j<=2;j++){
          const t=j*.59,y=.75+(j%2===0?.75:0)
          const c=[ash,wine,oak,'#b29163','#3f594f'][(j+i+3)%5]
          const pot=(v,r,R,h,col)=>s.cyl(x+k*1.56,y+v,z+t,r,R,h,col)
          if(trade===1){
            pot(.17,.033,.09,.34,gold)
            pot(.35,.2,.2,.043,c)
            pot(.44,.12,.16,.15,c)
            s.ball(x+k*1.43,y+.43,z+t,.035,.054,.075,cream)
          }else if(trade===3){
            pot(.19,.114,.118,.38,'#3a4c37')
            pot(.43,.042,.11,.1,'#3a4c37')
            pot(.55,.038,.038,.14,oak)
            pot(.18,.123,.123,.15,cream)
          }else if(trade===4){
            pot(.07,.17,.095,.14,cream)
            pot(.19,.071,.17,.12,cream)
            pot(.29,.095,.071,.08,'#617783')
            pot(.12,.166,.166,.025,'#617783')
          }else if(trade===2){
            for(let n=0;n<4;n++)panel(1.56,y+.047+n*.095,t,.12,.087,.46,[ash,wine,c,cream][n])
          }else{
            for(let n=-2;n<=2;n++){
              const h=.29+.044*((j+n+6)%4)
              panel(1.58,y+h/2,t+n*.092,.17,h,.083,n%2?wine:c)
              panel(1.49,y+h*.73,t+n*.092,.026,.02,.081,gold)
            }
          }
        }
      }
      s.box(x+k*.96,4.09,mid,2.15,.11,d,'#899798',0,-k*.32)
      for(let j=0;j<=6;j++)s.beam(x,4.45,35+d*j/6,x+2*k,3.76,35+d*j/6,.094,iron)
    }
    s.box(x,4.45,mid,.13,.13,d,iron)
    for(const z of [mid,front-2.64]){
      s.box(x,3.57,z,.052,1.01,.052,iron)
      s.cyl(x,3.17,z,.09,.31,.19,iron)
      s.ball(x,2.99,z,.17,.19,.17,{gas:'#ffe4a0'})
    }
  }
}

// Oxford History, The High 17, 18: Frith postcard (1907), coach office
// through 1912, corner incorporated in 1895. OS city inset and EA 1 m DSM
// at SP5145 0623. Back wings, service doors and fittings reconstructed.
export function mitre(s,left,front){
  const end=44.7,office=left+2.9,corner=end-4.7
  range(s,(office+left)/2,front-7,office-left,14,10.2,2.1,chalk)
  range(s,24.55,36.3,1.9,2.6,5.32,.82,brick)
  range(s,(office+corner)/2,front-5.9,corner-office,11.8,9.82,2.3,chalk)
  range(s,(corner+end)/2,front-5.9,end-corner,11.8,12.42,2.5,chalk)
  const b=(x,y,f,w,h,d,c)=>s.box(x,y,front+f,w,h,d,c)
  const middle=(office+left)/2
  for(const y of [5.17,8.33])sash(s,middle,y,front,1.49,1.83)
  for(const y of [3.4,6.77,10.19])b(middle,y,.09,office-left,.19,.31,ash)
  b(middle,1.55,.09,2.86,3.31,.27,iron)
  b(middle-.49,1.75,.26,1.5,1.91,.13,{display:glass})
  b(middle+.78,1.37,.26,.9,2.68,.11,wine)
  b(middle+.78,1.82,.32,.75,1.28,.07,glass)
  for(let j=0;j<5;j++)b(middle-1.2+j*.36,1.73,.34,.04,1.98,.045,cream)
  s.sign('COACH  OFFICE',middle,3.02,front+.3,2.87,.42,iron,gold)
  // Double canted bays over the dining room, then the square oriel
  // beside the raised, rusticated corner. Frith's view faces northeast.
  for(const x of [28.85,33.34,37.72]){
    const square=x>36
    for(const y of [5.02,8.15]){
      b(x,y,.49,square?3.86:2.13,3.14,1.1,chalk)
      if(square){
        for(const d of [-1,1])sash(s,x+d*.68,y,front+1.04,1.13,1.81)
      }else{
        sash(s,x,y,front+1.04,1.48,1.81)
        for(const k of [-1,1]){
          s.box(x+k*1.25,y,front+.23,1.48,3.14,1.23,chalk,k*.79)
          sash(s,x+k*1.69,y,front+.66,1.01,1.81,k*.79)
        }
      }
    }
    for(const y of [3.56,6.49,9.47,10.27]){
      b(x,y,.55,square?4.18:2.21,.17,1.26,cream)
      if(!square)for(const k of [-1,1])s.box(x+k*1.55,y,front+.55,1.61,.17,.25,cream,k*.79)
    }
    b(x,9.92,.49,square?3.86:2.13,.73,1.1,chalk)
  }
  for(const y of [3.33,9.72,12.51])b(42.35,y,.09,4.9,.22,.36,cream)
  for(let j=0;j<20;j++)for(const x of [40.27,44.42])b(x,3.58+j*.45,.085,.43+j%2*.19,.42,.26,cream)
  for(const x of [41.37,43.39])sash(s,x,5,front,1.17,1.88)
  sash(s,42.35,8.03,front,2.03,1.73)
  sash(s,42.35,11.12,front,1.47,1.51)
  // Flush leaded hotel canopy with an iron balustrade and glazed returns.
  for(const [x,w] of [[30.14,7.28],[38.04,4.08],[42.39,4.55]]){
    b(x,1.56,.12,w,3.29,.26,oak)
    b(x,1.72,.28,w-.26,2.22,.1,{display:'#354347'})
    const n=Math.ceil(w/.49)
    for(let j=0;j<=n;j++)b(x+(j/n-.5)*(w-.26),1.72,.36,.052,2.31,.07,cream)
    for(const y of [.6,1.4,2.16,2.84])b(x,y,.38,w-.19,.067,.07,cream)
    for(const d of [-1,1])b(x+d*(w/2-.12),1.59,.36,.22,3.24,.27,iron)
  }
  b(34.89,1.45,.051,2.26,3.21,.12,iron)
  for(const d of [-1,1]){
    b(34.89+d*.51,1.36,.19,.93,2.75,.17,wine)
    b(34.89+d*.51,1.82,.31,.74,1.43,.08,glass)
    b(34.89+d*.11,1.13,.37,.055,.47,.06,gold)
  }
  b(33.25,3.19,.98,13.55,.17,2.26,iron)
  for(const y of [3.32,3.84])b(33.25,y,2.06,13.55,.068,.071,iron)
  for(let j=0;j<40;j++)b(26.61+j*.34,3.57,2.06,.043,.55,.062,iron)
  for(const x of [26.68,33.73,36.02,39.83])s.beam(x,2.51,front+.25,x,3.14,front+2,.083,iron)
  s.sign('THE  MITRE',34.89,3.22,front+2.16,3.27,.4,iron,gold)
  for(const x of [25.48,31.26,39.55,43.87]){
    const h=x>40?15.65:13.3
    b(x,h-1.64,-5.45,.67,3.78,1.58,brick)
    b(x,h+.29,-5.45,.86,.15,1.73,ash)
    for(const z of [-6,-5.45,-4.9])s.cyl(x,h+.65,front+z,.14,.17,.62,brick)
  }
  // The Turl runs almost due north. Take the return from its own
  // baseline, including the narrow wedge behind the High corner.
  const t=site(0,0,458,260,Math.atan2(23,.6))
  range(t,6.3,-3.8,12.6,7.6,9.78,2.43,ash)
  t.box(17.77,5.76,-1.41,10.46,13.32,2.82,chalk)
  t.block(17.77,-1.41,10.46,2.82)
  for(const x of [1.51,4.43,7.36,10.31,14.16,17.12,21.94]){
    for(const y of x>12?[5.02,8.04,11.09]:[5,8.02])sash(t,x,y,0,1.28,1.69)
    if(x===10.31){
      t.box(x,1.31,.06,1.65,2.89,.17,iron)
      t.box(x,1.18,.18,1.33,2.43,.12,oak)
      t.box(x,2.81,.19,1.98,.18,.34,cream)
    }else sash(t,x,1.71,0,1.61,2.02,0,true)
  }
  for(const y of [3.27,9.71])t.box(11.5,y,.1,23,.16,.31,ash)
  t.box(17.77,12.43,.06,10.47,.18,.28,cream)
  t.sign('TURL STREET',21.41,3.07,.29,2.52,.33,iron,cream)
  // Rear court and a lower kitchen range alongside the last passage.
  range(s,29.27,34.46,7.54,7.95,8.43,2.22,brick)
  range(s,27.58,27.74,4.16,5.49,6.45,1.28,ash)
  range(s,35.42,37.41,5.11,5.12,6.1,1.64,ash)
  s.box(35.7,-.18,30.25,11.75,.44,9.3,'#938570')
  s.box(31.2,9.41,33.88,1.53,3.76,.78,brick)
  s.box(31.2,11.35,33.88,1.66,.17,.9,ash)
  for(const x of [30.76,31.2,31.64])s.cyl(x,11.76,33.88,.14,.18,.71,brick)
  for(const x of [34.05,34.98,35.91]){
    s.cyl(x,.35,34.1,.42,.36,.57,oak,12)
    s.cyl(x,.92,34.1,.36,.42,.57,oak,12)
    for(const y of [.31,.99])s.cyl(x,y,34.1,.41,.41,.058,iron,12)
    s.block(x,34.1,.81,.81,false)
  }
  for(const z of [32.04,34.48,37.01])for(const y of [2.01,4.86,7.19])sash(s,33.04,y,z,1.14,1.44,pi/2)
}
