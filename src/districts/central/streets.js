import {site,addAtLevel} from '../../core/site.js'
import {baseline} from '../../viewer/registration.js'
import * as T from 'three'
// Frontages are interpreted from Oxford History's Cornmarket listings and
// Oxford Heritage Walks vol. 2. Trades illustrate the period.
export function streets() {
  // Anchors for the shop lines either side of the highway. The site rotation
  // is constant across the full depth of a house, including its rear range.
  const west=[[-118,263,150],[-79,278,191],[-53,286,217],[-24,297,246],[0,307,276],[35,320,306]]
  const eastLine=[[-116.5,278,151],[-79,292,187],[-43,306.5,224],[-35,310,232],[-3,323,266],[3,325,273],[35,334,302]]
  const marketCorner=site(61,-43,432,167,-.294)
  const michael=site(-76,-130,271,126,-.27)
  const passage=site(-76,0,324,270,-.411)
  function anchor(x,z){
    if(x===-90)return baseline(x,z,z,west)
    if(x===-76&&z>=-116.5)return baseline(x,z,z,eastLine)
    if(x< -42&&z< -121)return michael
    if(x< -39&&Math.abs(z)<5)return passage
    if(x===61&&z> -36)return baseline(x,z,z,[[-35,433,176],[26,456,250],[50,458,283]])
    if(x===69&&z> -36)return baseline(x,z,z,[[-35,444,173],[26,466,248],[50,464,282]])
    if(z===-35)return site(x,z,308+(x+76)*.95,232-(x+76)*.32,-.32)
    if(z===-43&&x< -21)return site(x,z,306+(x+76)*.95,224-(x+76)*.32,-.32)
    if(z===-116.5&&x< -21)return site(x,z,278+(x+76)*.96,151-(x+76)*.28,-.28)
    if(z===-123.5)return site(x,z,286+(x+65)*.99,136-(x+65)*.295,-.29)
    return marketCorner
  }
  const stone='#c2ae87', ashlar='#d9c8a5', slate='#534f50', wood='#4a3328', cream='#ede1c4', glass='#354044'
  const paints=['#293932','#632e26','#24374a','#514033','#274a45']
  const walls=['#aa6449','#dbc7a3','#ccad87','#90533e','#ddd1bb','#bfa58a','#d4b58e']
  const names=['STATIONER','GROCER','DRAPER','HATTER','IRONMONGER','WATCHMAKER','CHEMIST','BOOT MAKER','TEA DEALER','BOOKSELLER','TAILOR','TOBACCONIST','CONFECTIONER','HOSIER','OUTFITTER']
  const windows=[]
  let serial=0
  // Local u runs right looking at the building, f points out into the street.
  function front(x,z,turn,s=anchor(x,z)) {
    const a=turn*Math.PI/2, c=Math.round(Math.cos(a)), d=Math.round(Math.sin(a))
    const X=(u,f)=>x+c*u+d*f, Z=(u,f)=>z-d*u+c*f
    function b(u,y,f,w,h,l,col,pitch=0) {
      s.box(X(u,f),y,Z(u,f),w,h,l,col,a,0,pitch)
    }
    function solid(u,w,l,h,col) {
      b(u,h/2-.34,-l/2,w,h+.68,l,col)
      s.block(X(u,-l/2),Z(u,-l/2),c?w:l,c?l:w)
    }
    function sign(text,u,y,f,w,h,col,ink) {
      s.sign(text,X(u,f),y,Z(u,f),w,h,col,ink,a)
    }
    function pane(u,y,w,h,trim,lights) {
      b(u,y,.055,w+.21,h+.2,.15,trim)
      b(u,y,.14,w,h,.05,glass)
      b(u,y-h/2-.09,.15,w+.36,.13,.31,trim)
      b(u,y+.1,.18,w,.066,.044,trim)
      for(let i=1;i<lights;i++) b(u-w/2+w*i/lights,y,.18,.055,h,.043,trim)
    }
    function line(x1,y1,x2,y2,f,w,col) {
      s.beam(X(x1,f),y1,Z(x1,f),X(x2,f),y2,Z(x2,f),w,col)
    }
    function gable(u,width,base,rise,col) {
      s.gable(X(u,-.35),base,Z(u,-.35),.79,rise,width,col,a+Math.PI/2)
      for(let i of [-1,1]) line(u+i*width/2,base,u,base+rise,.1,.23,ashlar)
    }
    function house(w,l,name,frame,style='',levels) {
      const k=serial++, paint=paints[(k*3)%5], col=frame?cream:walls[k*5%7]
      const floors=levels??[2,2,3,2,1,2,3][k%7], h=3.65+floors*2.93+(k%3)*.23
      solid(0,w,l,h,col)
      const depth=Math.min(l,11)
      for(const side of [-1,1]) b(0,h+depth*.135,-depth/2+side*depth/4,w, .22,depth*.59,k%3?slate:'#73483a',side*.50)
      s.gable(X(0,-depth/2),h,Z(0,-depth/2),w-.06,depth*.27,depth,col,a)
      b(0,h,-.05,w,.29,.57,frame?wood:ashlar)
      const ch=w/2-.64
      b(ch,h+2,-depth/2,.89,4.3,1.45,'#85513b')
      b(ch,h+4.1,-depth/2,1.03,.17,1.59,'#ae7758')
      for(let i=-1;i<2;i++) s.cyl(X(ch,-depth/2+i*.44),h+4.48,Z(ch,-depth/2+i*.44),.135,.175,.65,'#9b5438')
      const n=Math.max(2,Math.round(w/2.65))
      for(let j=0;j<floors;j++){
        if(frame) {
          b(0,3.63+j*2.93,.13,w,.23,.29,wood)
          for(let i=0;i<=n;i++) b((i/n-.5)*(w-.16),5.09+j*2.93,.08,.17,3,.2,wood)
        }
        for(let i=0;i<n;i++) pane(((i+.5)/n-.5)*w,5.1+j*2.93,Math.min(1.38,w/n*.58),j===floors-1?1.39:1.87,frame?wood:cream,2)
      }
      const trade=name||names[k*7%names.length], gilt='#cba26b'
      // Bow fronts, crowning dormers and the tall blind at the White Hart
      // follow the Cornmarket views collected by Oxford History.
      const bay=style==='bow'||(!style&&!frame&&!name&&k%6===0)
      if(bay)for(const u of style==='bow'?[-w*.255,w*.255]:[0]){
        const width=style==='bow'?w*.34:w*.55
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
      const door=k%2?1:-1,entrance=door*(w/2-.96)
      b(entrance,1.38,.07,1.34,2.76,.16,wood)
      b(entrance,1.71,.17,1.02,1.66,.053,glass)
      b(entrance,.53,.19,.95,.52,.063,paint)
      b(entrance+.4,1.04,.25,.054,.28,.076,gilt)
      b(entrance,.11,.41,1.46,.17,.81,stone)
      b(0,3.04,.33,w,.78,.76,paint)
      b(0,3.47,.44,w,.16,.99,wood)
      sign(trade,0,3.04,.72,w-.39,.66,paint,'#f2d59e')
      for(const u of [w/2-.14,.14-w/2,entrance-door*.78]){
        b(u,1.41,.4,.21,2.82,.83,paint)
        b(u,.28,.46,.32,.56,.85,paint)
        b(u,2.53,.48,.34,.24,.91,paint)
        b(u,2.43,.93,.34,.057,.061,gilt)
      }
      const mid=-door*.8,span=w-2.13
      b(mid,1.54,.065,span,2.22,.14,{display:'#302a24'})
      b(mid,.31,.36,span,.62,.76,paint)
      b(mid,.58,.42,span,.1,.86,wood)
      b(mid,2.2,.75,span,.069,.09,gilt)
      const bays=Math.ceil(span/1.53)
      for(let i=1;i<bays;i++)b(mid+(i/bays-.5)*span,1.6,.74,.062,2.07,.094,paint)
      const sheet=new T.Matrix4().makeRotationY(a)
      sheet.scale(new T.Vector3(span,2.03,1))
      sheet.setPosition(X(mid,.708),1.63,Z(mid,.708))
      windows.push(sheet.premultiply(s.matrix))
      const count=Math.max(3,Math.floor(span/.51))
      for(let tier=0;tier<2;tier++){
        const y=.66+tier*.67
        b(mid,y-.035,.42,span,.063,.52,'#ae865b')
        for(let j=0;j<count;j++){
          const u=mid+((j+.5)/count-.5)*span,col=walls[(k+j+tier)%7]
          if(/MARGETTS|HATTER|BOOT|GILLMAN/.test(trade)){
            s.cyl(X(u,.45),y+.04,Z(u,.45),.207,.207,.054,wood,10)
            s.cyl(X(u,.45),y+.16,Z(u,.45),.137,.144,.23,paints[j%5],10)
          }else if(/CHEMIST|LUFF|GROCER|TEA|HART|ANCHOR/.test(trade)){
            for(const side of [-1,1]){
              const p=u+side*.12,r=.08+.01*((j+k)%3)
              s.cyl(X(p,.43),y+.14,Z(p,.43),r,r,.28,j%2?'#604129':'#425337',8)
              s.cyl(X(p,.43),y+.34,Z(p,.43),.049,r,.12,col,8)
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
      s.block(X(0,.37),Z(0,.37),c?w:.74,c?.74:w)
      if(style==='blind'||name==='MARGETTS'||(!style&&k%4===1)){
        for(let i=0;i<16;i++){
          const u=(i-7.5)*(w-.21)/16,cloth=i%2?cream:paint
          b(u,2.49,1.39,(w-.21)/16,.052,1.62,cloth,.34)
          b(u,2.11,2.15,(w-.21)/16,.21,.046,cloth)
        }
        for(const side of [-1,1]){
          const u=side*(w/2-.23)
          s.beam(X(u,.79),1.72,Z(u,.79),X(u,2.14),2.21,Z(u,2.14),.046,wood)
        }
      }
    }
    return {house,b,sign,solid,pane,gable,line}
  }
  function row(x,z,turn,from,to,n,depth) {
    for(let i=0;i<n;i++) {
      const u=from+(to-from)*(i+.5)/n
      front(turn%2?x:u,turn%2?u:z,turn).house((to-from)/n,depth,null,serial%9===3)
    }
  }
  row(-90,0,1,-118,-72.75,7,19)
  row(-90,0,1,-24,35,8,19)
  const clarendon=front(-90,-38.5,1)
  clarendon.solid(0,29,23,13.6,'#b39777')
  for(let i=-4;i<=4;i++){
    for(let j=0;j<3;j++) {
      clarendon.pane(i*3.15,5.3+j*3.15,1.66,2.04,ashlar,2)
      clarendon.b(i*3.15,6.55+j*3.15,.24,2.26,.17,.51,ashlar)
    }
    clarendon.b(i*3.15,2,.06,2.43,3.82,.18,i===0?wood:glass)
    for(let d of [-1,1]) clarendon.b(i*3.15+d*1.4,2,.24,.3,4,.48,ashlar)
  }
  for(const y of [4.06,7.02,13.55])clarendon.b(0,y,.21,29,.31,.66,ashlar)
  for(const i of [-1,1]){
    clarendon.b(10*i,14.89,-7,1.93,3.3,1.43,'#815440')
    clarendon.gable(10*i,6.7,13.6,2.8,'#b39777')
  }
  clarendon.sign('CLARENDON HOTEL',0,3.53,.59,12,.76,wood,cream)
  // Numbering runs north from Carfax. No. 21 was the White Hart until
  // 1900. Shops 23–28 follow the late-1890s view of the Saxon tower.
  function east(start,depth,plots){
    for(const [end,trade,style,levels] of plots){
      front(-76,(start+end)/2,-1).house(end-start,depth,trade,false,style,levels)
      start=end
    }
  }
  east(-116.5,23,[
    [-112,'HARVEY BROS.  •  TEAS','gable',2],[-105,'ZACHARIAS','gable',2],
    [-101,'BLUE ANCHOR','gable',2],[-96,'FRANK LONG  •  CUTLER','gable',2],
    [-89,'LUFF  •  CHEMIST','bow',3],[-83,'GILLMAN & SON','blind',3],
    [-78,'MILLINERY','blind',2],[-72,'WHITE HART','blind',2],
    [-68,'STATIONER'],[-63,'WOOLLENS'],[-59,'IRONMONGER'],
    [-53,'HOSIER'],[-48,'GROCER'],[-43,'DRAPER']
  ])
  // Margetts, Dulake and the flat front of the Roebuck in the archive photograph.
  front(-76,-32,-1).house(6,21,'MARGETTS',false,'blind',2)
  const agent=front(-76,-26.5,-1)
  agent.house(5,21,'DULAKE',false,'flat',2)
  for(let y of [5.13,8.1]) {
    agent.b(0,y,.43,2.2,2.79,1,cream)
    agent.b(0,y,.95,1.73,1.86,.09,glass)
    for(let i=-1;i<=1;i++)agent.b(i*.44,y,1.02,.051,1.88,.05,cream)
    agent.b(0,y,1.02,1.78,.071,.05,cream)
  }
  const buck=front(-76,-13.5,-1)
  buck.solid(0,21,21,10.6,'#dbc9a9')
  for(let i=-3;i<=3;i++){
    let u=i*2.93
    buck.pane(u,5.33,1.45,2.28,wood,3)
    buck.pane(u,8.72,1.26,1.79,wood,3)
    buck.b(u,1.69,.085,2.36,3.14,.21,i===1?wood:glass)
    buck.b(u-1.36,1.87,.23,.39,3.66,.44,wood)
    buck.b(u,3.7,.46,2.9,.27,.68,paints[0])
    if(i%2===0) {
      buck.b(u,11.33,-.84,1.46,1.7,1.85,stone)
      buck.b(u,11.37,.09,1.01,1.34,.11,glass)
      buck.b(u,12.24,-.83,1.68,.14,2.15,slate)
    }
  }
  buck.b(0,11.46,-3.3,21.03,.24,7.4,slate,.32)
  buck.sign('R O E B U C K',0,3.39,.85,9.5,.82,paints[0],cream)
  east(3,21,[
    [7.5,'THE CIVET CAT','gable',2],[12,'A. SHEPHERD','flat',2],
    [19,'PILL’S DINING ROOMS','flat',2],
    [26,'HOOKHAM','blind',3],[35,'DAVIS’S  •  FANCY STORES','blind',3]
  ])
  row(61,0,1,-35,35,10,21)
  row(0,-35,2,-55,-40,2,31)
  row(0,-43,0,-53,-21,5,22)
  row(0,-116.5,2,-53,-21,4,21)
  row(0,-123.5,0,-44,61,14,9)
  const glazing=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshPhongMaterial({
    color:'#a5bac3',specular:'#eef4f2',shininess:44,transparent:true,depthWrite:false,opacity:.22
  }),windows.length)
  windows.forEach((matrix,i)=>glazing.setMatrixAt(i,matrix))
  addAtLevel(glazing)
  // Return elevations at the top of the High and the Market Street corners.
  for(const [x,z,turn,width,sign] of [
    [-76,42.5,-1,15,'A. SAVAGE   •   STATIONER'],
    [-76,73.5,-1,15,'LOMMAN & PRESTON'],
    [61,42.5,1,15,'COFFEE ROOMS'],
    [-65.5,-35,2,21,'MARGETTS'],[-64.5,-43,0,23,'MARKET STREET'],
    [50.5,-35,2,21,'TURL STREET']
  ]){
    const f=front(x,z,turn),n=Math.floor(width/3)
    const paint=paints[n%5]
    f.b(0,4.72,-.13,width,9.44,.26,stone)
    f.b(0,1.86,.08,width,3.72,.2,paint)
    for(let i=0;i<n;i++){
      const a=width*((i+.5)/n-.5)
      for(const y of [5.18,8.06])f.pane(a,y,1.36,1.84,cream,2)
      f.pane(a,1.82,width/n-.63,2.09,wood,3)
      f.b(a,1.58,.25,width/n-.64,.082,.25,cream)
      for(let j=-3;j<=3;j++){
        const h=.21+((j+i+4)%4)*.067
        f.b(a+j*.28,.8+h/2,.24,.22,h,.126,walls[(i+j+7)%7])
      }
    }
    f.sign(sign,0,3.32,.29,Math.min(8,width-.3),.56,paint,'#f1d395')
    for(const y of [.46,3.74,6.67,9.38])f.b(0,y,.12,width,.16,.38,ashlar)
    for(const d of [-1,1])f.b(d*(width/2-.16),1.83,.19,.29,3.7,.34,paint)
  }
  // Golden Cross Hotel. The passage to the market only opened in 1986.
  const inn=front(-76,0,-1,passage)
  inn.b(0,6.68,-10,6,6.56,20,cream)
  inn.b(0,10,-10,6,.46,20,slate)
  inn.sign('GOLDEN CROSS HOTEL',0,3.92,.22,6,.79,wood,'#f0c06c')
  for(let u of [-1.45,1.45]) {
    inn.b(u,6.2,.12,1.67,2.32,.19,wood)
    inn.b(u,6.2,.25,1.4,2.08,.12,glass)
    inn.b(u,6.2,.34,.09,2.16,.1,cream)
  }
  for(let side of [-1,1]){
    let yard=front(-47.5,side*3,side<0?0:2,passage)
    yard.solid(0,15,10,8,cream)
    for(let i=-7;i<8;i+=2) yard.b(i,4,.1,.16,8,.19,wood)
    for(let y of [3.1,6.5]) yard.b(0,y,.1,15,.19,.23,wood)
    for(let i=-6;i<8;i+=4) yard.b(i,4.96,.12,1.48,1.74,.21,glass)
  }
  front(-40,0,-1).solid(0,6,.15,6,stone)
  // Paired belfry openings and clock as photographed in the late 1890s.
  const church=front(-76,-130,-1)
  church.solid(0,8,8,19.1,'#a29073')
  front(-68,-132,-1).solid(0,15,24,11,stone)
  for(let d of [-1,1]) michael.box(-56,12.5,-132+d*3.75,24,.26,8.1,slate,0,0,d*.38)
  for(const face of [church,front(-72,-126,0),front(-72,-134,2)]){
    for(let i=0;i<96;i++){
      const u=(i*37%79)*.09-3.53,y=(i*41%97)*.183+.38
      if(y>9&&Math.abs(u)<1.64)continue
      face.b(u,y,.015,.31+i%4*.094,.191,.064,i%3?'#978467':'#bdab8c')
    }
    for(const y of [11.5,14.84])for(let i of [-1,1]){
      face.b(i*.53,y,.04,.84,1.45,.14,glass)
      for(let j=0;j<5;j++) face.b(i*.53,y+.75+j*.08,.04,.84-.1*j,.12,.14,glass)
    }
    face.b(0,18.9,0,8.21,.24,.38,ashlar)
    for(let d of [-1,1])face.b(d*3.54,19.25,-.21,.82,.75,.79,stone)
  }
  michael.cyl(-76.11,17.32,-130,1.14,1.14,.19,wood,24,Math.PI/2)
  for(let i=0;i<12;i++) {
    const t=i*Math.PI/6
    church.line(.82*Math.sin(t),17.32+.82*Math.cos(t),.99*Math.sin(t),17.32+.99*Math.cos(t),.23,.081,cream)
  }
  church.line(0,17.32,-.41,17.78,.24,.065,cream)
  church.line(0,17.32,.77,17.32,.24,.073,cream)
  michael.cyl(-72,21.62,-130,.047,.082,5.04,wood)
}
