import {tree} from '../../landscape/trees.js'
import {masonry} from '../../architecture/materials.js'
import {passage,wall,face,pitch,sash,door,stack,opening,arch,sides,pi,trim,slate,iron,oak,brick,ash,pane} from '../../architecture/range.js'

// NLS 25-inch, Castle Ditch to the bridge over the old city ditch.
// Oxon Buildings Index pp.41–42, VBI 162, 167–169: narrow tenements
// entered through passages. The back elevations and roof heights of the
// buildings cleared for County Hall and Westgate are interpretations.
const red='#a85a45',buff='#b69870',lime='#d6c6aa',tile='#825043',blue='#3e4a50'
function line(s,a,b,A,B){
  const x=(a+A)/2,z=(b+B)/2
  const f=face(s.level(x,z),x,z,Math.atan2(b-B,A-a))
  f.w=Math.hypot(A-a,B-b)
  return f
}
function shell(f,d,h,c,roof=slate,r=d*.31){
  masonry(f,0,h/2-.69,-d/2,f.w,h+1.38,d,c,0,c===ash?'rubble':'brick')
  f.block(0,-d/2,f.w,d)
  pitch(f,0,h,-d/2,f.w,d,r,roof,c)
  for(const z of [0,-d])f.box(0,h-.09,z,f.w+.14,.19,.34,iron)
}
function shop(f,w,c,name){
  f.box(0,1.48,.11,w,3.44,.27,c)
  const win=face(f,-.65,.25)
  opening(win,0,1.69,w-1.79,1.91,Math.round(w-.9),2,c)
  door(face(f,w/2-.72,.28),0,.94,2.42,oak)
  for(const k of sides){
    f.box(k*(w/2-.115),1.38,.34,.223,3.53,.32,c)
    f.box(k*(w/2-.115),2.99,.34,.36,.35,.44,trim)
  }
  f.box(0,3.28,.31,w,.61,.36,c)
  f.box(0,3.66,.34,w+.16,.155,.63,trim)
  if(name)f.sign(name,0,3.28,.52,w-.33,.49,c,'#efda9d')
}
function row(s,a,b,A,B,n,d,h,c,style=''){
  const f=line(s,a,b,A,B),w=f.w/n
  shell(f,d,h,c,c===brick?tile:slate)
  const rear=face(f,0,-d,pi)
  for(let i=0;i<n;i++){
    const x=w*(i+.5-n/2),front=face(f,x,0),back=face(rear,-x,0),k=i%2?1:-1
    if(style==='shops')shop(front,w-.04,[blue,'#503126','#414939','#73392e'][i%4])
    else{
      door(front,k*(w/2-.91),1,2.22,i%2?blue:oak)
      sash(front,-k*.176*w,1.59,1.11,1.46,2)
    }
    for(const y of h>7.5?[4.86,h-1.25]:[h-1.39]){
      for(const j of w>5.2?sides:[0]){
        sash(front,j*w*.218,y,1.17,1.39,3)
        front.box(j*w*.218,y+.84,.1,1.48,.17,.27,c===buff?red:trim)
      }
      sash(back,0,y,1.17,1.31,2)
    }
    door(back,-k*.24*w,.87,2.01,oak)
    sash(back,k*.2*w,1.46,.93,1.25)
    if(!(i%2)){
      stack(front,i===n-1?-.27*w:.5*w,h+d*.31-.22,-d/2,h>7?4:2,brick)
      front.cyl(-w*.47,h/2,.19,.069,.069,h+.34,iron,7)
    }
    if(style==='attic'){
      const g=face(front,0,-.53)
      g.box(0,h+.59,-1.1,1.91,1.51,2.22,c)
      pitch(face(g,0,-1.1,pi/2),0,h+1.31,0,2.45,1.91,.97,slate,c)
      sash(g,0,h+.64,1.03,1.09,2)
    }
  }
  return f
}

// The Swan & Castle pub archive, “A photograph of Castle Street, 1901”
// looking downhill past Hall's Queen's Head. Two-storey brick citadel,
// arched entry under a circular light and battlements on the west tower.
function citadel(s){
  // Carry the stepped plinth above the rise towards Queen Street.
  const f=face(s.level(82.8,401.2),80.65,402.955,Math.atan2(23.49,27.7))
  f.w=Math.hypot(27.7,23.49)
  shell(f,12.4,9.66,red,slate,3.11)
  for(const y of [.51,4.77,8.66,9.49])f.box(0,y,.155,f.w,.27,.42,trim)
  for(let j=-4;j<=4;j++){
    const x=j*3.16
    f.box(x-1.58,4.53,.186,.37,10.01,.54,brick)
    if(!j)continue
    for(const y of [2.57,6.88]){
      sash(f,x,y,1.49,2.36,3)
      f.box(x,y+1.31,.17,1.99,.29,.48,trim)
      arch(f,x,y+1.29,.94,.32,.24,.146,ash)
    }
  }
  for(const k of sides)f.box(k*11,1,.11,14.2,.24,.39,ash)
  const gate=face(f,0,.48)
  for(let i=0;i<3;i++)gate.box(0,.068-i*.143,.36+i*.147,3.49,.152,.39,ash)
  gate.box(0,4.88,-.26,4.35,10.48,.69,red)
  pitch(face(gate,0,-2.78,pi/2),0,10.12,0,6.02,4.35,3.76,slate,red)
  for(const k of sides){
    gate.beam(2.3*k,10.1,.29,0,14.02,.29,.24,trim)
    gate.box(k*1.93,4.84,.144,.39,10.61,.46,trim)
    door(gate,k*.67,1.33,3.16,oak)
  }
  arch(gate,0,3.16,1.42,1.05,.24,.29,trim)
  for(const [r,z,c] of [[1.56,.29,trim],[1.34,.39,brick],[1.17,.48,pane]])
    gate.cyl(0,10.43,z,r,r,.17,c,24,0,pi/2)
  for(let i=0;i<8;i++)gate.beam(0,10.43,.59,1.18*Math.sin(i*pi/4),10.43+1.18*Math.cos(i*pi/4),.59,.075,ash)
  gate.sign('SALVATION ARMY',0,6.9,.17,3.49,.5,brick,trim)
  const tower=face(f,-f.w/2+2.14,1.14)
  masonry(tower,0,11.4,-2.42,4.65,3.48,4.84,red,0,'brick')
  // The hall already registers the rear of the engaged tower.
  masonry(tower,0,4.06,-.57,4.65,11.2,1.14,red,0,'brick')
  tower.block(0,-.57,4.65,1.14)
  for(const y of [4.77,9.65,12.55])tower.box(0,y,-2.42,4.99,.27,5.21,trim)
  for(let i=0;i<4;i++){
    const wall=face(tower,0,-2.42,i*pi/2)
    for(let j=-2;j<=2;j++)wall.box(j,13.46,2.24,.61,.99,.43,red)
    wall.cyl(2.13,14.49,2.13,.035,.132,2.84,iron,7)
  }
  for(const y of [2.36,7.08,11.02])sash(tower,0,y,1.46,2.11)
  const pub=line(s,95.46,390.86,111.78,385.1)
  shell(pub,10.43,7.17,buff)
  shop(pub,pub.w,'#623629','HALL’S     THE QUEEN’S HEAD     HALL’S')
  for(const k of sides){
    const g=face(pub,k*4.25,0)
    g.box(0,7.92,-1.89,5.15,2.92,3.87,lime)
    pitch(face(g,0,-1.94,pi/2),0,9.38,0,4.29,5.15,3.08,slate,lime)
    sash(g,0,8.15,1.69,1.87)
    for(const j of sides)sash(g,j*1.34,5.32,1.86,2.11)
    stack(g,0,10.17,-5.34,4,red)
  }
}

// Church Street about 1905. Oxon Buildings Index p.15, Jackson’s Oxford
// Journal 14 Oct 1893 p.7 col d, Kelly’s 1899 p.109 (via index). Moore’s
// City Technical School replaced the front of No.31 in red brick with
// stone dressings. Hassall et al., Oxoniensia 49, site A, fig.8 identifies
// the retained Blue Coat classroom and the later extension to its west.
// OS 25-inch city plate gives three distinct depths around the yard.
// Gable treatment, window tracery, entrance position and lettering inferred.
function classrooms(s,a,b,A,B,d,h,n,c){
  const f=line(s,a,b,A,B)
  shell(f,d,h,c,slate,d*.41)
  const bay=f.w/n
  for(const side of [f,face(f,0,-d,pi)]){
    for(let i=0;i<n;i++){
      const x=(i+.5-n/2)*bay
      const w=Math.min(bay-.95,2.2)
      for(const y of h>7?[2.29,h-1.92]:[h-2.14]){
        opening(side,x,y,w,2.49,3,3,trim)
        arch(side,x,y+1.38,w/2+.2,.32,.18,.17,ash)
      }
      if(i)side.box(x-bay/2,h/2-.24,.088,.39,h+.18,.32,c)
    }
    side.box(0,.56,.08,f.w,.24,.3,ash)
    if(h>7)side.box(0,4.11,.08,f.w,.19,.31,trim)
  }
  for(const k of sides){
    const g=face(f,k*f.w/2,-d/2,k*pi/2)
    for(const j of sides){
      g.beam(j*(d/2+.11),h,.12,0,h+d*.41,.12,.22,trim)
      g.box(j*(d/2-.32),h/2,.07,.48,h+.39,.36,c)
    }
    if(d<4){
      door(g,0,1.08,2.38)
      continue
    }
    for(const y of h>7?[2.28,h-1.92]:[h-2.1]){
      for(const j of sides)opening(g,j*d*.284,y,d*.18,2.4,2,3,trim)
    }
    door(g,0,1.4,2.76)
    opening(g,0,h+.69,1.08,1.22,2,4,oak)
  }
  return f
}
function schools(s){
  const f=line(s,98.04,458.27,133.99,464.43)
  shell(f,8.21,8.89,red,slate,3.58)
  for(const y of [.56,4.4,8.58])f.box(0,y,.074,f.w,.21,.36,trim)
  const back=face(f,0,-8.21,pi)
  for(let i=-4;i<=4;i++){
    const x=i*3.93
    if(i)for(const y of [2.57,6.65]){
      opening(f,x,y,2.26,2.58,3,3,trim)
      arch(f,x,y+1.39,1.32,.36,.21,.21,ash)
      f.box(x,y+1.66,.19,.28,.54,.32,trim)
      sash(back,x,y,1.38,2.02)
    }
    for(const k of sides)f.box(x+k*1.72,4.29,.115,.32,9.04,.42,brick)
  }
  // Projecting entrance and paired end gables, with stone kneelers.
  for(const i of [-1,0,1]){
    const g=face(f,i*14.05,.35),w=i?7.44:5.02,h=i?8.92:10.2
    g.box(0,(h+8.73)/2,-1.86,w,h-8.72,3.81,red)
    pitch(face(g,0,-2.07,pi/2),0,h,0,4.27,w,3.76,slate,red)
    for(const k of sides){
      g.beam(k*(w/2+.08),h,.15,0,h+3.84,.15,.25,trim)
      g.box(k*(w/2-.17),h-.18,.1,.56,.56,.55,ash)
    }
    opening(g,0,h+.94,1.28,1.52,2,3,trim)
    if(i)stack(f,i*11.59,12.18,-4.2,4,red)
  }
  const gate=face(f,0,.32)
  gate.box(0,4.88,-.26,5.01,10.64,.61,red)
  for(const k of sides){
    door(gate,k*.65,1.29,3.01)
    gate.box(k*1.67,1.43,.2,.47,3.6,.47,ash)
    gate.box(k*1.67,3.16,.2,.68,.29,.69,trim)
    gate.box(k*2.27,5.06,.12,.4,10.37,.5,brick)
  }
  arch(gate,0,3.16,1.68,1.11,.3,.32,trim)
  gate.sign('CITY TECHNICAL SCHOOL',0,4.95,.2,4.21,.61,ash,oak)
  opening(gate,0,7.38,3.1,3.18,4,4,trim)
  arch(gate,0,9.12,1.74,.52,.27,.22,ash)
  const end=face(f,-f.w/2,-4.1,-pi/2)
  for(const x of [-2.31,0,2.31])for(const y of [2.58,6.63])opening(end,x,y,1.39,2.52,2,3,trim)
  opening(end,0,9.72,1.3,1.48,2,3,oak)
  classrooms(s,111.03,452.59,129.4,455.06,2.76,4.64,6,brick)
  classrooms(s,129.54,433.91,130.46,455.18,5.72,6.15,6,red)
  classrooms(s,107.23,442.97,127.74,444.52,9.61,5.82,5,brick)
  classrooms(s,106.4,430.64,103.81,441.98,2.9,4.57,3,brick)
  // Broken boundary at the western yard entrance. Stone-capped piers
  // and ironwork inferred along the line shown by the OS.
  for(const [a,b,A,B] of [[99.82,450.12,101.58,444.1],[102.41,441.13,104.02,434.11]]){
    const rail=line(s,A,B,a,b)
    rail.box(0,-.2,0,rail.w,1.31,.34,brick)
    rail.box(0,.47,0,rail.w,.14,.42,ash)
    rail.block(0,0,rail.w,.34)
    for(const y of [.68,1.6])rail.box(0,y,0,rail.w,.066,.07,iron)
    for(let x=-rail.w/2;x<rail.w/2;x+=.19)rail.box(x,1.11,0,.037,1.31,.037,iron)
    for(const k of sides){
      rail.box(k*rail.w/2,.73,0,.51,2.5,.51,brick)
      rail.box(k*rail.w/2,2,0,.66,.19,.66,ash)
    }
  }
  // Second, freestanding school on a different axis. Do not carry
  // the Technical School inscription onto this earlier plot.
  const east=classrooms(s,138.02,436.41,139.51,463.01,8.45,7.86,7,buff)
  const entry=face(east,east.w/2,-4.23,pi/2)
  opening(entry,0,5.93,1.85,2.53,3,3,trim)
  arch(entry,0,3.14,1.06,.73,.26,.25,ash)
  stack(east,9.44,10.92,-4.26,3,brick)
  // Detached long hall facing the bend in Castle Street, with a
  // smaller southern projection. Use the mapped outline, use uncertain.
  const hall=classrooms(s,92.54,409.32,90.51,424.41,11.15,6.37,4,brick)
  const porch=line(s,93.49,427.03,98.36,427.44)
  shell(porch,2.23,3.61,red)
  door(porch,0,1.94,2.95)
  for(const k of sides)stack(hall,k*5.2,10.66,-5.52,2,red)
}
function castleCourts(s){
  // OS 25-inch Castle Street east side. Narrower upper pair and
  // a break at the court. The footprints of the six rear sheds
  // are slight and their roof pitches and fenestration conjectural.
  const corner=row(s,68.46,445.1,67.12,450.31,1,7.72,6.41,brick,'shops')
  const end=face(corner,corner.w/2,-3.86,pi/2)
  shop(end,6.94,'#414939')
  for(const x of [-2.11,0,2.11])sash(end,x,4.97,1.19,1.56)
  row(s,70.96,437.42,68.57,445.04,2,7.39,5.87,buff)
  row(s,75.03,429.12,71.23,436.54,2,6.47,6.71,red,'attic')
  row(s,79.81,422.48,75.2,428.92,2,4.65,5.45,brick)
  for(const [a,b,A,B,d,h] of [
    [74.94,451.93,75.76,449.03,5.93,3.13],
    [75.94,448.91,76.46,446.95,4.78,2.95],
    [76.04,446.94,77.26,443.13,5.65,3.42],
    [77.48,442.9,78.77,439.11,6.17,3.14],
    [78.31,435.66,79.86,432.71,3.14,4.45],
    [79.99,432.57,81.67,429.24,3.45,3.88]
  ]){
    const f=line(s,A,B,a,b)
    shell(f,d,h,brick,tile)
    const back=face(f,0,-d,pi)
    door(back,-.68,.85,2.04)
    opening(back,.66,1.48,.68,.93,2,2)
  }
  // Deep plots step away from the upper street. Restore rear wings
  // and single-storey workshops around the yard.
  row(s,134.22,391.52,124.11,394.9,2,10.3,8.18,red,'shops')
  const shopRow=row(s,124.04,394.94,108.93,399.99,3,10.04,8.41,buff,'shops')
  const west=face(shopRow,shopRow.w/2,-5.02,pi/2)
  for(const x of [-3.04,.2,3.29]){
    for(const y of [4.74,7.11])sash(west,x,y,1.32,1.68)
    if(x<0)door(west,x,1.07,2.43,oak)
    else opening(west,x,1.65,1.68,1.71,3,2,blue)
  }
  opening(west,0,9.22,1.09,1.27,2,2)
  row(s,110.02,410.91,109.87,416.95,1,5.94,5.79,brick)
  row(s,116.41,409.64,116.2,417.63,2,9.1,5.36,buff)
  row(s,124.72,405.77,126.7,413.41,2,4.39,6.38,brick)
  row(s,128.98,403.88,132.4,416.37,3,4.62,5.72,red)
  row(s,121.81,420.63,123.94,429.94,2,8.91,4.64,brick)
  row(s,135.66,417.57,137.62,424.04,2,7.75,5.23,buff)
  const terrace=row(s,151.34,441.9,151.97,463.91,5,4.68,5.62,brick)
  const gable=face(terrace,terrace.w/2,-2.34,pi/2)
  door(gable,-1.04,.95,2.28,oak)
  sash(gable,.72,1.56,1.12,1.49)
  sash(gable,0,4.07,1.18,1.48)
  opening(gable,0,5.99,.65,.54,2,2)
  const range=row(s,155.89,433.71,157.02,463.17,6,6.05,5.31,buff)
  const shopEnd=face(range,range.w/2,-3.02,pi/2)
  shop(shopEnd,5.21,blue)
  for(const k of sides)sash(shopEnd,k*1.32,4.48,1.18,1.26)
  row(s,149.11,435.91,149.96,439.64,1,5.65,4.7,red)
  row(s,150.82,433.35,161.61,430.61,2,3.56,4.62,brick)
}
// The 25-inch city sheet shows five units against the prison wall,
// paired houses on the bend and narrow gaps right through to the ditch.
// The OS marks a lamp at the western entrance. Compare the prison wall
// photograph, Rhodes 1999 p.80 (1907 view, AHC/10019 fig. A5.1).
// Elevations lost. The shop fittings, dormers and doors are illustrative.
function ditch(s){
  const soot='#694838',sage='#445146',chalk='#ddcda9'
  function cottage(a,b,A,B,d,h,c,paint,bays,style=''){
    const f=line(s,a,b,A,B),w=f.w,r=d*(c===brick?.36:.296)
    if(style==='entry'){
      passage(f,d,h,.86,2.09,.48,c)
      pitch(f,0,h,-d/2,w,d,r,slate,c)
      for(const k of sides){
        const x=k*(w/4+.44)
        door(f,x,.97,2.26,paint)
        sash(f,x,h-1.45,1.04,1.51)
        sash(face(f,0,-d,pi),x,h-1.45,.96,1.32)
      }
    }else{
      shell(f,d,h,c,c===brick?tile:slate,r)
      const rear=face(f,0,-d,pi)
      let l=-w/2
      for(const fraction of bays){
        const width=Math.abs(fraction)*w,k=Math.sign(fraction),x=l+width/2
        const g=face(f,x,0),back=face(rear,-x,0)
        const jamb=k*(width/2-.83),light=-k*.164*width
        if(style==='shop'){
          shop(g,width-.08,paint)
          for(let i=0;i<4;i++)g.box((i-1.5)*(width-1.7)/4-.62,.39,.272,(width-2.03)/4,.44,.07,soot)
        }else{
          door(g,jamb,.93,2.26,paint)
          g.box(jamb,.083,.187,1.27,.157,.52,ash)
          if(style==='casement')opening(g,light,1.48,1.38,1.12,3,1,paint)
          else sash(g,light,1.53,width>4.55?1.27:1.04,1.42,2)
          arch(g,light,2.29,.75,.18,.079,.129,c===buff?brick:soot)
        }
        for(const u of width>5.2?[-.221,.221]:[-.056*k]){
          const offset=u*width
          const y=h-1.36
          sash(g,offset,y,1.07,1.39,style==='casement'?2:3)
          g.box(offset,y+.8,.072,1.42,.168,.2,c===brick?ash:soot)
          if(style==='shop')sash(g,offset,4.91,1.19,1.62)
        }
        if(style==='dormer'){
          const head=face(g,light,-.43)
          head.box(0,h+.52,-.85,1.56,1.46,1.7,chalk)
          pitch(face(head,0,-.85,pi/2),0,h+1.23,0,1.96,1.56,.74,tile,chalk)
          opening(head,0,h+.59,1,.87,2,1,oak)
          for(const j of sides)head.beam(.83*j,h+1.19,.165,0,h+2,.165,.104,oak)
        }
        door(back,-jamb,.85,2.08,oak)
        sash(back,-light,1.39,.92,1.24,2)
        opening(back,0,h-1.41,1.04,1.01,2,1,paint)
        l+=width
      }
    }
    if(style!=='entry')f.box(0,.215,.027,w,.36,.084,soot)
    f.box(0,h-.31,.033,w,.126,.161,c===brick?red:trim)
    const drain=-w/2+.15
    f.cyl(drain,h*.49,.167,.057,.057,h,iron,7)
    for(const y of [.51,h-.83])f.cyl(drain,y,.167,.089,.089,.092,iron,7)
    stack(f,w*.5-.71,h+r-.34,-d/2,w>8?4:2,brick)
    if(w>10)stack(f,-w*.38,h+r-.29,-d/2,2,soot)
    return f
  }
  // Keep the cottages on separate levels up the slope to the castle.
  const upper=cottage(-53.25,402.51,-49.61,406.18,6.19,5.16,brick,sage,[1])
  const cheek=face(upper,-upper.w/2,-3.1,-pi/2)
  for(const y of [1.53,3.99])opening(cheek,.8,y,1.08,1.14,2,1,oak)
  cottage(-49.55,406.24,-42.71,413.55,5.66,5.31,red,blue,[.49,-.51])
  cottage(-42.65,413.61,-35.57,421.19,5.57,5.19,brick,oak,[.51,-.49],'casement')
  wall(-63.91,406.02,-54.41,416.41,1.69,ash)
  wall(-54.41,416.41,-43.53,423.46,1.43,brick)
  wall(-43.53,423.46,-41.32,428.58,1.43,brick)
  const pair=cottage(-41.32,428.58,-30.46,435.07,5.43,5.44,buff,sage,[.51,-.49],'casement')
  const flank=face(pair,-pair.w/2,-2.73,-pi/2)
  sash(flank,.73,4.02,1.16,1.38)
  opening(flank,0,1.64,1.72,1.22,3,1,oak)
  flank.beam(2.21,2.85,.06,2.21,3.51,.95,.063,iron)
  flank.box(2.21,3.48,.62,.076,.082,1.17,iron)
  flank.cyl(2.21,3.23,1.09,.19,.133,.44,{gas:'#fedc99'},4)
  flank.cyl(2.21,3.54,1.09,.039,.237,.18,iron,4)
  const turn=cottage(-28.61,437.29,-20.04,443.01,9.09,6.04,brick,oak,[-.55,.45])
  // The alley reveals the end elevation and a stepped approach to the yard.
  const alley=face(turn,-turn.w/2,-4.545,-pi/2)
  for(const y of [1.48,4.67])opening(alley,-1.06,y,.78,1.14,2,1,oak)
  opening(alley,0,7.03,.68,.94,2,1,oak)
  alley.box(0,.25,.047,9.05,.42,.11,soot)
  alley.cyl(3.81,3.01,.165,.061,.061,6.14,iron,8)
  cottage(-19.94,443.1,-12.47,448.27,8.75,5.73,buff,sage,[.49,-.51],'dormer')
  cottage(-12.15,448.71,-5.96,452.14,6.12,7.96,red,'#4a3328',[1],'shop')
  // Gable to the street on the unusually deep central plot.
  const deep=line(s,-3.31,453.11,3.02,453.63)
  masonry(deep,0,2.08,-6.49,deep.w,7.08,12.98,brick,0,'brick')
  deep.block(0,-6.49,deep.w,12.98)
  pitch(face(deep,0,-6.49,pi/2),0,5.62,0,13.05,deep.w,2.93,tile,lime)
  for(const k of sides){
    deep.beam(k*deep.w/2,5.63,.16,0,8.64,.16,.146,soot)
    sash(deep,k*1.46,4.08,1.21,1.64)
    for(const y of [1.45,4.12])sash(face(deep,-deep.w/2,-6.49,-pi/2),k*3.15,y,1.14,1.38)
  }
  opening(deep,0,6.57,1.09,1.04,2,1,oak)
  door(deep,-1.84,1.1,2.53,sage)
  opening(deep,.81,1.66,2.44,1.69,4,1,oak)
  stack(deep,1.83,7.11,-7.35,3,brick)
  cottage(3.13,454.12,9.51,454.29,6.97,5.41,buff,sage,[1],'entry')
  cottage(9.61,454.29,16.32,453.91,5.16,5.56,brick,blue,[.49,-.51])
  cottage(16.65,453.72,27.02,452.41,4.61,5.22,buff,oak,[.45,-.55],'dormer')
  cottage(27.1,449.69,34.88,447.16,7.96,5.78,brick,sage,[-.49,.51])
  cottage(35.05,447.09,42.77,444.88,7.63,5.42,red,blue,[.51,-.49],'casement')
  cottage(42.94,444.83,46.79,443.76,6.96,5.46,buff,oak,[1])
  cottage(49.91,442.73,61.38,431.86,6.97,5.83,buff,blue,[.31,-.34,.35],'dormer')
  cottage(62.05,431.13,69.71,420.94,6.62,7.93,brick,sage,[.52,-.48],'shop')
}

export function castleStreet(s){
  // The west bank was open recreation ground. Rail and pollard spacing
  // along its path are indicative, following the 25-inch stream bends.
  const bank=[[-87,500],[-103,541],[-119,577],[-122,600],[-117,622],[-108,638],[-93,646],[-66,648],[-56,655],[-56,666],[-68,680],[-97,691],[-103,705],[-101,726],[-111,766],[-113,789]]
  for(let i=1;i<bank.length;i++){
    const f=line(s,...bank[i-1],...bank[i]),n=Math.ceil(f.w/2.7)
    for(let j=0;j<n;j++)f.box(f.w*(j/n-.5),.25,0,.15,1.66,.15,oak)
    for(const y of [.43,.91])f.box(0,y,0,f.w,.13,.09,oak)
  }
  for(const [x,z,h] of [[-96,510,8],[-110,546,6],[-128,588,9],[-124,619,7],[-119,627,6],[-87,653,8],[-110,711,8],[-108,722,6],[-117,763,9],[106,424,6],[116,430,5]])tree(s,x,z,h)
  citadel(s)
  schools(s)
  ditch(s)
  castleCourts(s)
  row(s,112.42,384.97,138.33,376.04,5,9.14,8.39,brick,'shops')
  row(s,139.48,375.62,148.4,373.1,2,5.9,8.61,buff,'shops')
  row(s,137.5,364.23,110,349.98,5,7.16,8.53,brick,'shops')
  row(s,109,349.4,98.4,343.1,2,10.17,7.8,red)
  // South side from the junction to the rear of Queen Street.
  row(s,157.16,382.91,143.77,387.52,3,9.32,7.88,buff,'shops')
  row(s,182.24,375.34,171.65,377.82,2,8.96,8.38,brick,'shops')
  row(s,186.36,382.39,168.34,387.42,4,8.29,5.57,red)
  row(s,181.83,407.35,181.98,436.14,6,8.16,5.71,brick)
  row(s,164.33,410.3,171.44,435.87,5,7.84,6.14,red)
  row(s,163.7,461.62,183.6,460.81,4,8.12,6.01,buff,'attic')
  row(s,186.61,461.47,209.16,460.26,4,9.12,8.23,red,'shops')
  row(s,184.88,451.26,184.64,436.68,3,6.57,5.14,brick)
  // Pembroke Street is shared between the St Aldate’s and Friars ranges.
}
