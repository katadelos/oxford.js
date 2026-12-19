import {cornmarketWest} from './cornmarketWest.js'
import {addAtLevel} from '../../core/site.js'
import {run,shell,sash,door,stack,pi,brick} from './highSouthStone.js'
import {marketYards} from './marketYards.js'
import * as T from 'three'
// Frontages are interpreted from Oxford History's Cornmarket listings and
// Oxford Heritage Walks vol. 2. Trades illustrate the period.
export function* streets() {
  const stone='#c2ae87', ashlar='#d9c8a5', slate='#534f50', wood='#4a3328', cream='#ede1c4', glass='#354044'
  const paints=['#293932','#632e26','#24374a','#514033','#274a45']
  const walls=['#aa6449','#dbc7a3','#ccad87','#90533e','#ddd1bb','#bfa58a','#d4b58e']
  const names=['STATIONER','GROCER','DRAPER','HATTER','IRONMONGER','WATCHMAKER','CHEMIST','BOOT MAKER','TEA DEALER','BOOKSELLER','TAILOR','TOBACCONIST','CONFECTIONER','HOSIER','OUTFITTER']
  const windows=[]
  let serial=23
  // Local u runs right looking at the building, f points out into the street.
  function front(s){
    const b=(u,y,f,w,h,l,col,pitch=0)=>s.box(u,y,f,w,h,l,col,0,0,pitch)
    const sign=s.sign
    function pane(u,y,w,h,trim,lights) {
      b(u,y,.055,w+.21,h+.2,.15,trim)
      b(u,y,.14,w,h,.05,glass)
      b(u,y-h/2-.09,.15,w+.36,.13,.31,trim)
      b(u,y+.1,.18,w,.066,.044,trim)
      for(let i=1;i<lights;i++) b(u-w/2+w*i/lights,y,.18,.055,h,.043,trim)
    }
    function line(x1,y1,x2,y2,f,w,col) {
      s.beam(x1,y1,f,x2,y2,f,w,col)
    }
    function gable(u,width,base,rise,col) {
      s.gable(u,base,-.35,.79,rise,width,col,pi/2)
      for(let i of [-1,1]) line(u+i*width/2,base,u,base+rise,.1,.23,ashlar)
    }
    function house(w,l,name,frame,style='',levels) {
      const k=serial++, paint=paints[(k*3)%5], col=frame?cream:walls[k*5%7]
      const floors=levels??[2,2,3,2,1,2,3][k%7], h=3.65+floors*2.93+(k%3)*.23
      const rear=shell(s,l,h,Math.min(3.1,l*.26),col,k%3?slate:'#73483a')
      const backBays=Math.floor(w/2.1)
      for(let i=0;i<backBays;i++){
        const u=((i+.5)/backBays-.5)*w
        for(let j=0;j<floors;j++)sash(rear,u,5+j*2.93,1.04,1.53,2)
        if(!i)door(rear,u,1.02,2.28)
        else sash(rear,u,1.71,.96,1.2,2)
      }
      stack(s,w/2-.72,h+2.9,-l/2,3,brick)
      const n=Math.max(2,Math.round(w/2.65))
      for(let j=0;j<floors;j++){
        if(frame) {
          b(0,3.63+j*2.93,.13,w,.23,.29,wood)
          for(let i=0;i<=n;i++) b((i/n-.5)*(w-.16),5.09+j*2.93,.08,.17,3,.2,wood)
        }
        for(let i=0;i<n;i++) pane(((i+.5)/n-.5)*w,5.1+j*2.93,Math.min(1.38,w/n*.58),j===floors-1?1.39:1.87,frame?wood:cream,2)
      }
      const trade=name||names[k*7%names.length], gilt='#cba26b'
      // Bow fronts and dormers after the views collected by Oxford History.
      const bay=!style&&!frame&&!name&&k%6===0
      if(bay){
        const u=0,width=w*.55
        for(let j=0;j<floors;j++){
          const y=5.1+j*2.93
          b(u,y,.33,width,2.91,.84,cream)
          b(u,y,.77,width-.29,1.97,.09,glass)
          for(const side of [-1,1]){
            b(u+side*width*.157,y,.84,.061,2,.072,cream)
            b(u+side*width*.5,y,.41,.06,1.97,.51,glass)
            b(u+side*width*.5,y,.41,.09,.065,.54,cream)
          }
          for(const v of [-.47,.06,.55])b(u,y+v,.85,width-.24,.045,.065,cream)
          b(u,y-1.12,.48,width+.21,.15,.97,ashlar)
        }
        b(u,h,.41,width+.28,.24,1.19,slate,.17)
      }
      if(style==='gable'||frame){
        gable(0,w,h,2.85,col)
        pane(0,h+.87,1.01,1.28,frame?wood:cream,2)
        if(frame)for(const side of [-1,1]){
          line(side*.78,h+.05,side*w*.37,h+.66,.19,.15,wood)
          b(side*.76,h+.81,.13,.14,1.69,.17,wood)
        }
      }else if(k%4===2){
        for(const side of [-1,1]){
          const u=side*w*.23
          b(u,h+.98,-1.48,1.72,2,3,stone)
          pane(u,h+.96,1.07,1.32,cream,2)
          gable(u,1.84,h+1.97,.88,stone)
        }
      }else if(!bay&&k%3===1){
        b(0,h+.49,-.16,w,1,.38,col)
        b(0,h+1.02,-.12,w,.16,.58,ashlar)
        for(let j=.24;j<w;j+=.41)b(j-w/2,h-.26,.15,.16,.28,.34,ashlar)
      }
      if(name==='MARGETTS'){
        pane(0,5.11,2.01,2.2,ashlar,3)
        for(let i=0;i<14;i++){
          const t=i*Math.PI/14,p=t+Math.PI/14
          line(1.41*Math.cos(t),5.52+1.41*Math.sin(t),1.41*Math.cos(p),5.52+1.41*Math.sin(p),.25,.16,ashlar)
        }
      }
      if(name==='DULAKE'||name==='HOOKHAM'){
        b(0,3.62,.68,w,.16,1.4,wood)
        b(0,4.46,1.34,w,.067,.069,wood)
        for(let j=.08;j<w;j+=.17)b(j-w/2,4.03,1.34,.036,.84,.036,wood)
      }
      const sideOfDoor=k%2?1:-1,entrance=sideOfDoor*(w/2-.96)
      b(entrance,1.38,.07,1.34,2.76,.16,wood)
      b(entrance,1.71,.17,1.02,1.66,.053,glass)
      b(entrance,.53,.19,.95,.52,.063,paint)
      b(entrance+.4,1.04,.25,.054,.28,.076,gilt)
      b(entrance,.11,.41,1.46,.17,.81,stone)
      b(0,3.04,.33,w,.78,.76,paint)
      b(0,3.47,.44,w,.16,.99,wood)
      sign(trade,0,3.04,.72,w-.39,.66,paint,'#f2d59e')
      for(const u of [w/2-.14,.14-w/2,entrance-sideOfDoor*.78]){
        b(u,1.41,.4,.21,2.82,.83,paint)
        b(u,.28,.46,.32,.56,.85,paint)
        b(u,2.53,.48,.34,.24,.91,paint)
        b(u,2.43,.93,.34,.057,.061,gilt)
      }
      const mid=-sideOfDoor*.8,span=w-2.13
      b(mid,1.54,.065,span,2.22,.14,{display:'#302a24'})
      b(mid,.31,.36,span,.62,.76,paint)
      b(mid,.58,.42,span,.1,.86,wood)
      b(mid,2.2,.75,span,.069,.09,gilt)
      const bays=Math.ceil(span/1.53)
      for(let i=1;i<bays;i++)b(mid+(i/bays-.5)*span,1.6,.74,.062,2.07,.094,paint)
      const sheet=new T.Matrix4()
      sheet.scale(new T.Vector3(span,2.03,1))
      sheet.setPosition(mid,1.63,.708)
      windows.push(sheet.premultiply(s.matrix))
      const count=Math.max(3,Math.floor(span/.51))
      for(let tier=0;tier<2;tier++){
        const y=.66+tier*.67
        b(mid,y-.035,.42,span,.063,.52,'#ae865b')
        for(let j=0;j<count;j++){
          const u=mid+((j+.5)/count-.5)*span,col=walls[(k+j+tier)%7]
          if(/MARGETTS|HATTER|BOOT/.test(trade)){
            s.cyl(u,y+.04,.45,.207,.207,.054,wood,10)
            s.cyl(u,y+.16,.45,.137,.144,.23,paints[j%5],10)
          }else if(/CHEMIST|GROCER|TEA/.test(trade)){
            for(const side of [-1,1]){
              const p=u+side*.12,r=.08+.01*((j+k)%3)
              s.cyl(p,y+.14,.43,r,r,.28,j%2?'#604129':'#425337',8)
              s.cyl(p,y+.34,.43,.049,r,.12,col,8)
              b(p,y+.15,.43+r,.11,.11,.014,cream)
            }
          }else if(/DULAKE|STATIONER|BOOK/.test(trade)){
            b(u,y+.26,.52,.37,.51,.035,cream,.15)
            for(let r=0;r<4;r++)b(u,y+.39-r*.075,.544+r*.012,.25,.012,.019,wood)
          }else{
            for(let r=0;r<3;r++)b(u,y+.054+r*.11,.44,span/count-.04,.1,.36,r===1?col:paints[(j+tier)%5])
            b(u,y+.18,.63,.059,.32,.025,cream)
          }
        }
      }
      s.block(0,.37,w,.74)
      if(style==='blind'||name==='MARGETTS'||(!style&&k%4===1)){
        for(let i=0;i<16;i++){
          const u=(i-7.5)*(w-.21)/16,cloth=i%2?cream:paint
          b(u,2.49,1.39,(w-.21)/16,.052,1.62,cloth,.34)
          b(u,2.11,2.15,(w-.21)/16,.21,.046,cloth)
        }
        for(const side of [-1,1]){
          const u=side*(w/2-.23)
          s.beam(u,1.72,.79,u,2.21,2.14,.046,wood)
        }
      }
    }
    return {house,b,sign,pane}
  }
  function shops(a,b,A,B,plots){
    const total=plots.reduce((sum,[w])=>sum+w,0)
    const pt=t=>[a+(A-a)*t/total,b+(B-b)*t/total]
    let x=0
    for(const [w,d,name,style,levels] of plots){
      const s=run(...pt(x),...pt(x+w))
      front(s).house(s.w,d,name,!name&&serial%9===3,style,levels)
      x+=w
    }
  }
  yield* cornmarketWest()
  yield
  // Ship Street, keeping clear of Buol's south party wall at 294.76,193.89.
  shops(330.8,135.6,306.8,142.6,Array.from({length:4},()=>[1,16]))
  shops(307.8,130.4,410.8,99.7,Array.from({length:14},()=>[1,9]))
  yield
  // Oxford History, Cornmarket old views, 7799 S and 8288, and the
  // view south past Margetts. The bank corner follows the 1901–03 rebuild.
  // Nos 13–15 follow Jenkins, Clarendon Chambers occupier tables.
  shops(294.76,193.89,307,224,[
    [5,12,'HOSIER'],[4,10,'GROCER','gable',1],[5,9,'WOOLLENS'],
    [4,12,'DRAPER'],[5,10,'CONFECTIONER','blind',1],[9,12,'WINE & SPIRIT MERCHANT','blind',3]
  ])
  shops(311,232,314.8,242.6,[[6,12,'MARGETTS','blind',2],[5,12,'DULAKE','flat',3]])
  const agent=front(run(313.07,237.78,314.8,242.6))
  for(const y of [5.13,8.1,11.03]){
    agent.b(0,y,.43,2.2,2.79,1,cream)
    agent.b(0,y,.95,1.73,1.86,.09,glass)
    for(let i=-1;i<=1;i++)agent.b(i*.44,y,1.02,.051,1.88,.05,cream)
    agent.b(0,y,1.02,1.78,.071,.05,cream)
  }
  const hotel=run(314.8,242.6,322,262.5)
  const rear=shell(hotel,10.8,10.6,2.84,'#dbc9a9')
  const buck=front(hotel)
  for(let i=-3;i<=3;i++){
    let u=i*2.93
    for(const y of [5.33,8.72])sash(rear,u,y,1.15,1.71)
    buck.pane(u,5.33,1.45,2.28,wood,3)
    buck.pane(u,8.72,1.26,1.79,wood,3)
    buck.b(u,1.69,.085,2.36,3.14,.21,i===1?wood:glass)
    buck.b(u-1.36,1.87,.23,.39,3.66,.44,wood)
    buck.b(u,3.7,.46,2.9,.27,.68,paints[0])
    if(i%2===0){
      buck.b(u,11.33,-.84,1.46,1.7,1.85,stone)
      buck.b(u,11.37,.09,1.01,1.34,.11,glass)
      buck.b(u,12.24,-.83,1.68,.14,2.15,slate)
      stack(hotel,u,13.28,-5.4,4,brick)
    }
  }
  buck.sign('R O E B U C K',0,3.39,.85,9.5,.82,paints[0],cream)
  shops(322,262.5,326.5,276.9,[[7,10,'THE CIVET CAT','gable',2],[8,10,'GOODALL & SHERRATT','gable',2]])
  shops(327.6,280.2,332.6,295,[
    [5,10,'CITY RESTAURANT','flat',2],[5,10,'HOOKHAM','blind',3],[6,10,'DAVIS’S','blind',3]
  ])
  // Market Street returns share the depth and slope of the corner shops.
  for(const [s,n,sign] of [[run(307,224,318.12,219.48),3,'WINES & SPIRITS'],[run(322.3,227.95,311,232),2,'MARGETTS']]){
    const f=front(s)
    for(const y of [3.58,9.36])f.b(0,y,.08,s.w,.2,.38,ashlar)
    for(let i=-2;i<=2;i++){
      for(let j=0;j<n;j++)f.pane(i*2.26,5.15+j*2.92,1.21,1.77,cream,2)
      if(i===-1)door(s,i*2.26)
      else f.pane(i*2.26,1.67,1.87,2.15,wood,3)
    }
    f.sign(sign,0,3.16,.28,7.7,.62,paints[0],'#f1d395')
  }
  yield
  marketYards()
  const glazing=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshPhongMaterial({
    color:'#a5bac3',specular:'#eef4f2',shininess:44,transparent:true,depthWrite:false,opacity:.22
  }),windows.length)
  windows.forEach((matrix,i)=>glazing.setMatrixAt(i,matrix))
  addAtLevel(glazing)
}
