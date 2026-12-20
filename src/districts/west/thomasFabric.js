import {run,face,pitch,sash,door,stack,arch,cream,brick,slate,oak,pane,iron,pi,sides} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'

// The runs on the town plan measure the front wall. Keep the angle of the
// frontage for the full depth, including its returns and backyard wings.
export function range(f,d,h,r,c=brick,roof=slate,gables=0,bond='brick'){
  const {w}=f
  masonry(f,0,h/2-.54,-d/2,w,h+1.08,d,c,0,bond)
  f.block(0,-d/2,w,d)
  f.box(0,.21,-d/2,w+.13,.58,d+.13,'#745649')
  if(gables){
    for(let i=0;i<gables;i++){
      const x=w*((i+.5)/gables-.5)
      pitch(face(f,x,-d/2,pi/2),0,h,0,d,w/gables,r,roof,c)
    }
  }else pitch(f,0,h,-d/2,w,d,r,roof,c)
  // The eaves of a street gable drain on the flanks, not across the
  // attic lights. Keep the pipes at the outer corners of the range.
  for(const k of sides){
    const e=gables?face(f,k*w/2,-d/2,k*pi/2):face(f,0,k>0?0:-d,k>0?0:pi)
    const len=gables?d:w
    e.box(0,h-.12,.076,len,.21,.29,'#694537')
    e.box(0,h,.18,len+.11,.116,.17,iron)
    e.cyl(len/2-.18,h/2,.185,.064,.064,h,iron,7)
  }
  return face(f,0,-d,pi)
}

// A segmental head with radiating brick voussoirs and a recessed iron frame.
export function worksLight(f,x,y,w,h,frame='#50443c',head='#733d32'){
  const r=w*.5,bow=w*.109,top=y+h/2
  f.box(x,y,.048,w+.18,h+.13,.145,frame)
  f.box(x,y,.129,w,h,.041,pane)
  for(let i=-3;i<=3;i++){
    const u=i/3.5,rise=bow*(1-u*u)
    f.box(x+u*r,top+rise/2,.115,w/7+.01,rise+.05,.07,pane)
    f.box(x+u*r,top+rise+.086,.115,w/7-.008,.182,.25,head,0,-u*.4)
  }
  const n=Math.max(3,Math.round(w/.46))
  for(let i=1;i<n;i++)f.box(x+w*(i/n-.5),y+bow/2,.178,.05,h+bow,.069,frame)
  for(let i=1;i<4;i++)f.box(x,y+h*(i/4-.5),.178,w,.044,.066,frame)
  f.box(x,y-h/2-.09,.13,w+.35,.139,.32,'#ccb18c')
}

export function loading(f,x,y,w,h,paint='#574438'){
  f.box(x,y+h/2,.089,w+.23,h+.09,.21,iron)
  for(const k of sides){
    const a=x+k*w*.25
    f.box(a,y+h/2,.208,w*.489,h,.09,paint)
    for(let i=-2;i<=2;i++)f.box(a+w*i/10,y+h/2,.26,.018,h,.027,oak)
    for(const v of [.18,.83])f.box(a,y+v*h,.28,w*.473,.12,.072,iron)
    f.beam(a-k*w*.21,y+h*.8,.272,a+k*w*.21,y+h*.21,.272,.112,'#806047')
  }
  f.box(x,y+h+.09,.19,w+.54,.212,.439,cream)
}

export function lantern(f,w,y,z,d=1.8){
  f.box(0,y,z,w,1.34,d,iron)
  for(const k of sides){
    for(let i=0;i<4;i++)f.box(0,y-.1+i*.2,z+k*d*.5,w,.095,.17,'#94745c',0,0,k*.48)
    for(let i=0;i<=Math.ceil(w/1.7);i++)f.box(w*(i/Math.ceil(w/1.7)-.5),y+.14,z+k*d*.5,.1,.94,.26,iron)
  }
  pitch(f,0,y+.67,z,w+.3,d+.25,.52,'#71716f',oak)
}

// Loading bays, office windows and hoists on the yard side. The high
// lights on the opposite wall clear the roofs of the sheds in the courts.
export function works(a,b,A,B,d,h,n,c=brick,monitor=false){
  const f=run(a,b,A,B),{w}=f,r=Math.min(d*.35,3.7),floors=Math.max(1,Math.floor(h/3))
  const back=range(f,d,h,r,c)
  const bay=w/n,doorBay=Math.floor((n-1)/2),u=bay*(doorBay+.5)-w/2
  for(let i=0;i<n;i++){
    const x=bay*(i+.5)-w/2
    for(let j=0;j<floors;j++){
      if(i===doorBay)loading(f,x,j*h/floors,Math.min(bay*.71,2.72),Math.min(h/floors-.52,3.1))
      else worksLight(f,x,(j+.52)*h/floors,Math.min(2.08,bay*.6),Math.min(2.05,h/floors-.98))
    }
    if(i%2===0||h>7)sash(back,-x,h-1.46,Math.min(1.53,bay*.52),1.36,4)
    if(floors>1){
      back.box(-x+bay/2-.12,h/2,.036,.32,h,.32,c)
      back.box(-x+bay/2-.12,.37,.092,.47,.84,.43,'#6a4136')
      for(let j=0;j<floors-1;j++){
        const bottom=j*h/floors
        if(i===doorBay&&n>=3)loading(back,-x,bottom,Math.min(2.65,bay*.75),Math.min(2.86,h/floors-.41))
        else worksLight(back,-x,bottom+h*.53/floors,Math.min(1.72,bay*.53),1.8)
      }
    }
  }
  for(let i=0;i<=n;i++){
    const x=bay*i-w/2
    f.box(x,h/2,.045,.37,h,.34,c)
    f.box(x,h-.41,.088,.46,.23,.47,'#6c4035')
  }
  for(const k of sides){
    const end=face(f,k*w/2,-d/2,k*pi/2)
    for(const j of sides)worksLight(end,j*d*.23,h-1.73,Math.min(1.58,d*.31),1.69)
    for(let j=0;j<floors-1;j++){
      const y=(j+.51)*h/floors
      if(j===0&&d>7.3)loading(end,0,0,Math.min(3.44,d*.37),2.81)
      else if(d>7.3)worksLight(end,0,y,1.73,1.81)
      if(d>9||d<=7.3)for(const side of sides)worksLight(end,side*d*.344,y,Math.min(1.59,d*.23),1.74)
    }
    end.cyl(0,h+r*.35,.041,.66,.66,.14,cream,16,0,pi/2)
    end.cyl(0,h+r*.35,.13,.51,.51,.081,iron,16,0,pi/2)
    for(let i=-2;i<=2;i++)end.box(0,h+r*.35+i*.172,.194,.89-.066*i*i,.063,.116,oak)
  }
  if(floors>1){
    f.box(u,h-.22,.99,.19,.262,2.8,oak)
    f.beam(u,h-1.44,.2,u,h-.26,1.84,.19,oak)
    f.cyl(u,h-.44,2.12,.236,.236,.17,iron,10,pi/2)
    f.box(u,h-1.32,2.29,.036,1.72,.037,iron)
  }
  if(monitor)lantern(f,w*.74,h+r,-d/2)
  return f
}

export function dormer(f,x,h,r,d,col=cream){
  const y=h+r*.31,z=-d*.15
  const g=face(f,x,z)
  g.box(0,y+.55,-.79,1.6,1.67,1.6,col)
  pitch(face(g,0,-.92,pi/2),0,y+1.38,0,2.26,1.81,.81,slate,col)
  sash(g,0,y+.68,1.01,1.17,2)
  for(const k of sides)g.beam(0,y+2.26,.263,k*.97,y+1.36,.263,.113,cream)
}

// The paired doors, lintels and string courses follow each terrace. The
// subdivisions of early tenements and their rear sculleries are approximate.
export function terrace(a,b,A,B,count,d,h,c,{attics=false,bays=false,yard=0,trim='#ddc298',roof=slate}={}){
  const f=run(a,b,A,B),w=f.w/count,r=d*(attics?.49:.34)
  const back=range(f,d,h,r,c,roof)
  const floors=h>8?3:2,paint=['#26423b','#643833','#3c454a','#59432e']
  for(let i=0;i<count;i++){
    const x=(i+.5-count/2)*w,k=i%2?-1:1
    const u=x-k*w*.25,v=x+k*w*.178
    door(f,u,.92,2.11,paint[i%4])
    f.box(u,2.29,.215,.96,.27,.12,pane)
    arch(f,u,2.48,.643,.26,.17,.148,trim)
    f.box(u,.021,.32,1.31,.188,.75,'#aca28e')
    for(let j=0;j<floors;j++){
      const y=h*(j+.54)/floors
      if(j===0&&bays){
        const bay=face(f,v,.86)
        f.box(v,1.36,.39,2.18,2.86,.92,c)
        f.block(v,.43,2.18,.86)
        sash(bay,0,1.65,1.69,1.73,3)
        for(const side of sides)sash(face(f,v+1.09*side,.41,side*pi/2),0,1.65,.56,1.73,1)
        for(const [Y,W,C] of [[2.69,2.35,trim],[2.85,2.5,slate]])f.box(v,Y,.47,W,.17,1.13,C)
      }else{
        const width=j?1.07:1.44
        sash(f,v,y,width,1.55,j?2:3)
        f.box(v,y+.901,.105,width+.36,.196,.235,trim)
        f.box(v,y+.939,.19,.202,.26,.16,cream)
      }
      if(j&&w>4.36)sash(f,u,y,.83,1.48,2)
      sash(back,-v,y,1.04,1.37,2)
    }
    if(attics)dormer(f,x,h,r,d,c)
    if(i%2===0)stack(f,x+w/2-.43,h+r,-d/2,4,brick)
    if(i%2===1)f.cyl(x-w/2,h/2,.16,.066,.066,h,iron,7)
    if(yard){
      const sc=face(back,-u,0)
      sc.box(0,1.12,1.61,2.03,3.07,3.22,c)
      sc.block(0,1.61,2.03,3.22)
      sc.box(0,2.85,1.61,2.2,.17,3.61,slate,0,0,.212)
      sash(face(sc,0,3.22),0,1.53,1.13,.99,2)
      back.box(-x-w/2,.53,yard/2,.162,1.42,yard,'#80654e')
      back.block(-x-w/2,yard/2,.162,yard,false)
    }
  }
  // Paired flues and a small attic vent on exposed party walls.
  for(const side of sides){
    const end=face(f,side*f.w/2,-d/2,side*pi/2)
    end.box(0,h*.51,.029,1.61,h+.52,.31,c)
    for(const k of sides)end.beam(k*.78,h+.16,.136,k*.32,h+r*.57,.136,.181,c)
    end.box(0,h+r*.25,.054,.81,r*.56,.226,c)
    end.box(0,h+r*.55,.152,.72,.141,.345,trim)
    end.box(0,h+r*.39,.195,.49,.46,.081,iron)
    for(let j=-1;j<=1;j++)end.box(0,h+r*.39+j*.122,.251,.48,.046,.076,c)
  }
  for(const y of [h-.35,h/floors])f.box(0,y,.046,f.w,.116,.163,trim)
  for(let i=0;i<f.w/.48;i++)f.box(-f.w/2+.2+i*.48,h-.242,.157,.161,.211,.234,trim)
  return f
}
