import {framedSash} from '../../core/sash.js'
import {entrance} from '../../architecture/door.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {facade,facingDepth} from '../../core/facade.js'
import {face,opening,arch as archHead} from '../../architecture/range.js'
import {site} from '../../core/site.js'
import {tree} from '../../landscape/trees.js'
import * as T from 'three'
import {arcStandard} from './pavement.js'

// Queen Street, c.1914. Numbers and trades follow Kelly's, Oxfordshire
// 1907, printed p.252 (Leicester p16445coll4/49309), with
// the documented later showroom, cinema and brewery changes below.
// Oxford History, Queen Street: Frith 1905 facing east, Carfax looking
// west, Wilberforce and Tower House photographs. The later OS mosaic
// supplies frontage breaks and covered entries. Earth and EA 1m DSM
// constrain surviving silhouettes, not replacement shops. The smaller
// lost elevations, sign designs and continuity of traders are inferred.
export function queen() {
  const stone='#d2bd98',cream='#eadfc5',iron='#303936',glass='#37474a',brick='#965744'
  const slate='#514f51',gilt='#c9a46a',wood='#412e23'
  const walls=[stone,brick,'#b28b69','#c8b9a0','#ae714d',cream,'#bda983']
  const paint=['#373d33','#263949','#6b3027','#254d41','#483129']
  const paneMaterial=new T.MeshPhongMaterial({
    color:'#9ebbbf',specular:'#e2efee',shininess:36,transparent:true,depthWrite:false,opacity:.23
  })
  const paneShape=new T.PlaneGeometry()
  function house(s,w,i,name,h,style='',depth=12,finish) {
    function b(u,y,v,width,height,thick,col,pitch=0){
      s.box(u,y,v,width,height,thick,col,0,0,pitch)
    }
    function rod(u,y,v,U,Y,V,size,col){
      s.beam(u,y,v,U,Y,V,size,col)
    }
    function text(t,u,y,v,width,height,paper,ink){
      s.sign(t,u,y,v,width,height,paper,ink)
    }
    function gable(u,y,v,width,rise,col){
      s.gable(u,y,v-.135,.27,rise,width,col,Math.PI/2)
      for(const k of [-1,1])rod(u+k*width/2,y,v,u,y+rise,v,.16,stone)
    }
    const tower=style==='tower',hotel=style==='hotel',corner=style==='corner'
    const store=paint[i%5],wall=finish??(tower?stone:hotel?'#a45643':corner?'#b2a089':walls[i*3%7])
    h??=6.2+i%4*1.07
    const floors=Math.max(1,Math.round((h-(name?3.9:.45))/3.17))
    const base=name?3.68:0,step=(h-.34-base)/floors
    const passage=style==='cups',cinema=style==='electra'
    const sill=passage||cinema?3.28:0
    const bottom=sill||-.86
    b(0,(h+bottom)/2,-(depth+facingDepth)/2,w,h-bottom,depth-facingDepth,wall)
    const cut=facade(s,w,h,bottom,wall)
    if(sill){
      // The Three Cups carriageway goes right through. The Electra's
      // dark ticket vestibule is closed off behind the street entrance.
      const opening=cinema?2:depth
      for(const k of [-1,1]){
        b(k*(w/2-.19),1.33,-opening/2,.38,3.9,opening,wall)
        s.block(k*(w/2-.19),-opening/2,.38,opening)
      }
      if(cinema){
        b(0,1.33,-(depth+2)/2,w,3.9,depth-2,'#241e19')
        s.block(0,-(depth+2)/2,w,depth-2)
      }
      b(0,3.24,-opening/2,w,.12,opening,wood)
    }else{
      s.block(0,-depth/2,w,depth)
      if(style==='morris')s.block(0,.43,w,.86,false)
    }
    const rise=hotel?3.9:corner||cinema?1.52:style==='morris'?3.74:2.18+i%4*.41
    const d=Math.min(12,depth),z=-d/2
    const roof=style==='morris'?'#874b39':i%4?slate:'#734338'
    for(const k of [-1,1])b(0,h+rise/2,z+k*d/4,w,.22,Math.hypot(d/2,rise)+.19,roof,k*Math.atan2(2*rise,d))
    s.gable(0,h,z,w-.035,rise,d,wall)
    if(depth>d)b(0,h+.05,-(depth+d)/2,w,.16,depth-d,slate)
    b(0,h+rise,z,w,.19,.24,'#886553')
    b(0,h,-.04,w,.26,.52,stone)
    b(0,h-.19,.08,w,.09,.41,wood)
    if(!passage&&!cinema){
      const stack=(w/2-.64)*(i%2?1:-1)
      b(stack,h+rise*.65,z,.85,rise+2,1.39,tower?stone:brick)
      b(stack,h+rise*1.15+1,z,1,.22,1.56,stone)
      for(const k of [-1,1])s.cyl(stack,h+rise*1.15+1.4,z+k*.36,.14,.19,.68,'#a55e3e')
    }
    if(name&&w>3.6){
      const rear=face(s,0,-depth,Math.PI),count=Math.round(w/3)
      for(let j=0;j<count;j++)for(let l=0;l<floors;l++){
        const x=w*((j+.5)/count-.5),y=base+step*(l+.51)
        framedSash(rear.box,x,y,0,.98,1.58,glass,cream,stone)
      }
    }
    function window(u,y,v,width,height,n,trim=cream){
      if(!hotel&&!tower){
        const depth=v>=0&&v<=.06?cut(u,y,width,height):undefined
        return framedSash(b,u,y,depth===undefined?v:0,width,height,glass,trim,trim,n,2,1,depth)
      }
      const z=v>=0&&v<=.06?cut(u,y,width,height):v+.027
      for(const k of [-1,1])b(u+k*(width/2+.055),y,v+.01,.11,height+.16,.138,trim)
      b(u,y,z-.017,width,height,.034,z<0?{inset:glass}:glass)
      for(let j=1;j<n;j++)b(u+width*(j/n-.5),y,z+.041,hotel||tower?.12:.052,height,.11,trim)
      b(u,y+(hotel?.39:.08),z+.041,width,.075,.09,trim)
      b(u,y-height/2-.038,v-.011,width+.18,.084,.195,trim)
      b(u,y+height/2+.07,v+.024,width+.36,.14,.31,trim)
      if(hotel)for(let j=0;j<n;j++){
        const p=u+width*((j+.5)/n-.5)
        for(const k of [-1,1])rod(p+k*width*.43/n,y+height*.35,z+.063,p,y+height*.48,z+.063,.056,stone)
      }
      if(tower)for(let row=-3;row<=3;row++)for(let col=-6;col<=6;col++)for(const k of [-1,1]){
        const p=u+col*.23,q=y+row*.23
        if(Math.abs(p-u)<width/2-.08&&Math.abs(q-y)<height/2-.07)rod(p-.11,q-k*.11,z+.029,p+.11,q+k*.11,z+.029,.016,iron)
      }
    }
    function bay(u,y,width,height){
      b(u,y,.38,width,height,.81,stone)
      window(u,y,.78,width-.48,height-.81,3,stone)
      for(const k of [-1,1]){
        b(u,y+k*height*.48,.45,width+.28,.16,1.08,stone)
        b(u+k*(width/2-.04),y,.39,.14,height-.62,.53,glass)
      }
    }
    function arch(u,y,v,r,rise,col){
      for(let j=0;j<16;j++){
        const t=j*Math.PI/16,l=t+Math.PI/16
        rod(u+r*Math.cos(t),y+rise*Math.sin(t),v,u+r*Math.cos(l),y+rise*Math.sin(l),v,.18,col)
      }
    }
    function display(u,width,trade,tint){
      const colours=['#b65f3e','#d5b980','#7b9079','#957656','#dec79c','#764e45']
      b(u,1.6,.033,width,2.31,.065,'#282521')
      b(u,.33,.39,width,.66,.81,tint)
      b(u,.65,.41,width+.06,.09,.91,wood)
      for(const k of [-1,1])b(u+k*width/2,1.6,.37,.09,2.22,.78,tint)
      for(let row=0;row<2;row++){
        const y=.72+row*.72,count=Math.max(2,Math.floor(width/.39))
        b(u,y-.049,.42,width,.055,.57,'#ac8961')
        for(let j=0;j<count;j++){
          const p=u+width*((j+.5)/count-.5),col=colours[(i+j+row*2)%6]
          if(/TEA|DAIRY|GROCER|RADBONE|SIMONDS|LIPTON|CHEMIST|ARMS|TAVERN|BALLOON|COLONIAL|SUPPLY/.test(trade)){
            const r=.091+j%3*.012
            s.cyl(p,y+.16,.48,r,r,.32,j%2?'#4f5736':'#7d4928',8)
            s.cyl(p,y+.36,.48,.041,r,.093,col,8)
            s.cyl(p,y+.46,.48,.041,.041,.11,wood,8)
            b(p,y+.18,.48+r,.14,.13,.014,cream)
          }else if(/BOOT|HARDY|QUELCH/.test(trade)){
            b(p,y+.085,.47,.32,.13,.21,wood)
            b(p-.07,y+.21,.47,.16,.21,.2,iron)
          }else if(/GRUBB|BAKER|CONFECTIONER/.test(trade)){
            for(let r=0;r<3;r++)s.ball(p,y+.09,.3+r*.16,.17,.091,.082,j%2?'#d6a362':'#b07540')
          }else if(/BALLARD|KIRNER/.test(trade)){
            const r=.115+.014*(j%3)
            s.cyl(p,y+.21,.44,r+.03,r+.03,.21,wood,12,0,Math.PI/2)
            s.cyl(p,y+.21,.56,r,r,.02,cream,12,0,Math.PI/2)
            rod(p,y+.21,.58,p+.06,y+.21+.04*(j%3),.58,.02,iron)
          }else if(/SAVAGE|EDUCATIONAL/.test(trade)){
            for(let k=-1;k<=1;k++)b(p+.103*k,y+.17,.48,.09,.34+.047*k,.22,colours[(i+j+k+1)%6])
          }else{
            for(let r=0;r<3;r++)b(p,y+.055+.11*r,.45,width/count-.046,.099,.36,colours[(i+j+r+row)%6])
            b(p,y+.17,.65,.075,.32,.019,cream)
          }
        }
      }
      b(u,2.36,.79,width,.055,.078,gilt)
      for(let j=1;j<Math.ceil(width/1.27);j++)b(u+width*(j/Math.ceil(width/1.27)-.5),1.71,.8,.053,2.1,.072,tint)
      const pane=new T.Mesh(paneShape,paneMaterial)
      pane.scale.set(width,2.1,1)
      pane.position.set(u,1.72,.765)
      s.add(pane)
    }
    function shop(u,width,trade,tint,awning=false){
      const door=style==='hall'&&u===0?1.39:u+(width>6.6?(i%3-1)*width*.15:0)
      b(u,3.17,.38,width,.87,.83,tint)
      b(u,3.65,.47,width,.16,1.05,wood)
      if(trade)text(trade,u,3.17,.81,width-.22,.68,tint,'#f3d798')
      cut(door,1.39,1.12,2.4)
      entrance(s.box,door,.16,1.12,2.4,wood,tint,.19,0,true)
      b(door,.108,.5,1.41,.16,1,stone)
      for(const k of [-1,1]){
        const edge=u+k*(width/2-.14),jamb=door+k*.71
        for(const p of [edge,jamb]){
          b(p,1.38,.46,.18,2.76,.86,tint)
          for(const y of [.25,2.61])b(p,y,.49,.27,.29,.96,tint)
          b(p,2.51,.94,.27,.05,.1,gilt)
        }
        s.block((edge+jamb)/2,.449,Math.abs(edge-jamb)+.18,.898,false)
        display((edge+jamb)/2,Math.abs(edge-jamb)-.17,trade,tint)
      }
      if(awning)shopBlind(s,{x:u,width:width-.093,tint,striped:i%3!==0,
        head:[2.764,.846],rail:[2.309,2.44],pivot:[2.037,.925]})
    }
    if(tower){
      // H. T. Hare, 1896. The cone caps the corner oriel alone.
      gable(-.93,h-.08,.14,4.75,2.2,stone)
      window(-.91,5.53,.02,3.02,2.21,4,stone)
      window(-.92,9.12,.02,1.93,1.53,3,stone)
      window(-.94,11.72,.02,.78,.55,2,stone)
      gable(-.92,10.02,.23,2.36,.62,stone)
      const u=w/2-.92
      s.cyl(u,9.56,.02,1.23,1.23,3.78,stone,8)
      s.cyl(u,7.48,.02,1.22,.57,.5,stone,8)
      s.cyl(u,12.26,.02,.065,1.59,1.77,slate,8)
      s.cyl(u,13.65,.02,.035,.069,1.29,iron,8)
      for(let j=-1;j<=2;j++){
        const t=(j+.5)*Math.PI/4
        s.box(u+1.16*Math.sin(t),10.24,1.16*Math.cos(t),.67,1.24,.075,glass,t)
      }
      window(u,5.43,.06,.63,1.25,1,stone)
      // The Ballard photo at Oxford History / Queen Street / Tower House
      // shows the return facing the exposed south wall of St Martin's.
      const east=face(s,w/2,0,Math.PI/2)
      for(const y of [3.817,7.476])east.box(2.251,y,.081,4.628,.192,.421,stone)
      opening(east,2.446,1.649,3.466,2.311,4,1,wood)
      archHead(east,2.446,2.797,1.812,.638,.227,.207,stone)
      opening(east,1.232,5.361,.59,1.293,1,1,stone)
      opening(east,3.566,9.187,.809,1.852,1,1,stone)
      east.cyl(4.289,5.22,.171,.066,.066,10.871,iron,8)
      east.sign('A. BALLARD',2.452,3.116,.296,3.39,.382,wood,cream)
      shop(0,w,'A. BALLARD   •   WATCHMAKER',wood,true)
      return
    }
    if(hotel){
      // Wilberforce: three dormers, projecting centre, twin shopfronts.
      s.block(0,.49,4.08,.98,false)
      for(const k of [-1,1]){
        shop(k*(w/4+1.02),w/2-2.04,k<0?'RADBONE & SON':'T. H. KINGERLEE & SONS',k<0?paint[3]:paint[1])
        for(const j of [0,1,2])for(const u of [3.86,7.22])window(k*u,5.59+3.35*j,.04,2.07,2.31-j*.14,2,stone)
        for(const v of [.36,.97]){
          const r=v>.5?1.85:1.53
          s.cyl(k*r,1.38,v,.146,.18,2.56,'#814d41',12)
          for(const y of [.34,2.48])b(k*r,y,v,.46,.35,.49,'#706e70')
          if(k===1)arch(0,2.48,v,r,.96,stone)
        }
      }
      b(0,1.64,.07,3.37,3.28,.15,wood)
      for(const k of [-1,1])b(k*.68,1.49,.2,1.15,2.28,.055,glass)
      for(const y of [3.79,7.02,10.45,13.63])b(0,y,.17,w,.19,.47,stone)
      for(const y of [5.42,8.79])bay(0,y,3.42,3.38)
      arch(0,9.95,1.04,1.62,1.02,stone)
      text('WILBERFORCE   HOTEL',0,3.62,1.13,3.93,.37,wood,cream)
      text('1888',0,10.47,1.15,1,.47,stone,wood)
      window(0,12.05,.05,2.73,1.98,3,stone)
      for(const u of [-5.62,0,5.62]){
        b(u,14.86,-1.49,2.57,2.55,3.26,stone)
        window(u,14.85,.15,1.87,1.67,2,stone)
        gable(u,16.08,.28,2.71,1.74,stone)
        s.cyl(u,16.66,.33,.31,.31,.13,'#9c886c',12,0,Math.PI/2)
      }
      for(let j=-22;j<=22;j++)b(j*.39,14,.21,.14,.72,.2,stone)
      b(0,14.37,.22,w,.14,.32,stone)
      return
    }
    if(passage){
      const r=w/2-.34
      arch(0,2.73,.14,r,.52,stone)
      text('THREE CUPS HOTEL',0,3.66,.17,w,.49,wood,cream)
      for(const k of [-1,1]){
        b(k*r,1.34,.08,.18,2.74,.25,stone)
        b(k*r,2.7,.09,.33,.18,.37,cream)
      }
      // Carriage doors fold back against the cheeks. Beam ends,
      // lamp and iron guards are illustrative.
      for(const k of [-1,1]){
        b(k*(r-.09),1.39,-1.15,.1,2.94,2.09,wood)
        for(const y of [.36,2.49])b(k*(r-.16),y,-1.15,.06,.09,1.98,iron)
        s.cyl(k*(r-.12),.26,.26,.11,.17,.76,iron,8)
        for(let j=0;j<8;j++)b(k*(r+.08),.17+j*.32,.18,.3,.27,.21,stone)
      }
      for(const z of [-.17,-3.07,-5.97,-8.87,-11.77]){
        b(0,3.13,z,w,.21,.23,wood)
        for(const k of [-1,1])rod(k*.53,3.1,z,k*r,2.59,z,.12,wood)
      }
      s.cyl(0,2.81,-3.07,.13,.19,.37,{gas:cream},4)
      s.cyl(0,3.04,-3.07,.06,.23,.14,iron,4)
      for(const y of [5.57,8.8])window(0,y,.04,1.21,1.85,2)
      return
    }
    if(cinema){
      // OHC POX0137616, c.1911. The photograph stops above the
      // roundel. Paired pendants, soffit lamps and programme boards.
      const r=w/2-.34
      for(const k of [-1,1]){
        const p=k*r
        b(p,1.52,.08,.43,3.24,.43,cream)
        b(p,2.72,.13,.59,.19,.58,stone)
        b(p,3.83,.14,.56,.88,.59,cream)
        for(const y of [3.33,4.37,4.51])b(0,y,.19,w,.103,.61,stone)
        b(p*.8,5.99,.14,.64,2.78,.42,cream)
        rod(p*.8,6.94,.33,p*.8,6.94,.93,.061,iron)
        rod(p*.8,6.94,.93,p*.8,5.52,.93,.038,iron)
        s.cyl(p*.8,5.44,.93,.09,.18,.33,gilt,8)
        s.ball(p*.8,5.18,.93,.13,.16,.13,{gas:cream})
        for(let l=0;l<8;l++)s.ball(p+.07*Math.sin(l*1.3),2.54-l*.13,.31,.13,.095,.08,stone)
        const x=p*.91
        b(x,.71,.46,.71,1.51,.11,wood)
        text('PROGRAMME',x,1.3,.535,.68,.16,wood,cream)
        for(let j=0;j<5;j++)b(x,1.08-j*.18,.54,.58,.13,.02,j%2?stone:cream)
        s.block(x,.41,.71,.76,false)
        b(k*.64,1.34,-1.94,1.24,2.67,.14,wood)
        b(k*.64,1.7,-1.83,1.05,1.49,.1,'#7a5940')
        rod(k*.15,.83,-1.74,k*.15,1.27,-1.74,.057,gilt)
      }
      arch(0,2.7,.15,r,.6,cream)
      text(name,0,3.85,.41,w-1.01,.58,'#744437',cream)
      for(const [z,r,col] of [[.19,.98,stone],[.27,.85,cream],[.36,.71,glass]])
        s.cyl(0,5.98,z,r,r,.17,col,24,0,Math.PI/2)
      for(let j=-6;j<=6;j++)s.ball(j*.242,3.19,.27,.047,.071,.047,{gas:cream})
      return
    }
    if(style==='hyde'){
      // F. Codd's 1877 warehouse. L. Woolley, Oxoniensia 2010
      // pp.89–90, fig.18: five arches, two balconies and roof parapet.
      const span=(w-.89)/5
      for(let j=-2;j<=2;j++){
        const x=j*span
        for(let l=0;l<3;l++){
          const y=[5.93,9.72,13.27][l],r=span*.38
          const tall=l!==1&&Math.abs(j)===2
          window(x,y-(tall?.23:0),.05,r*2,l===2?1.62:tall?2.75:2.22,2,stone)
          if(l===1)s.cyl(x,y+1.09,.17,r,r,.11,glass,16,0,Math.PI/2)
          arch(x,y+(l===2?.79:1.09),.26,r+.11,l===1?r+.09:.34,cream)
        }
      }
      for(let j=-2.5;j<3;j++){
        const x=j*span
        s.cyl(x,1.84,.94,.146,.21,3.68,'#865e4c',10)
        for(const y of [.28,3.43])b(x,y,.94,.37,.43,.46,stone)
        s.cyl(x,9.49,.27,.12,.15,3.07,'#944f3b',10)
        b(x,10.95,.28,.36,.23,.43,cream)
      }
      for(const y of [4.22,11.96]){
        b(0,y,.47,w,.24,1.34,stone)
        b(0,y+.85,1.03,w,.073,.12,iron)
        for(let j=0;j<=46;j++)b((j/46-.5)*w,y+.43,1.03,.037,.85,.05,iron)
      }
      b(0,h+.61,-.12,w,1.42,.47,wall)
      b(0,h+1.34,-.1,w+.18,.22,.77,cream)
      for(let j=-8;j<=8;j++)b(j*w/18,h+.67,.115,.28,.43,.08,'#705746')
      shop(0,w,name,wood)
      return
    }
    if(style==='morris'){
      // 1912 motor showroom. Oxford Heritage Walks 5, pp.3–4,
      // OHC City Engineer plan 1961 OS. First floor plate glass.
      gable(0,h,.24,5.51,3.53,wall)
      for(let j=-4;j<=4;j++){
        const x=j*.55,rise=3.2-Math.abs(x)*1.24
        b(x,h+rise/2,.33,.12,rise,.21,wood)
      }
      for(const k of [-1,1]){
        rod(k*2.28,h,.39,0,h+2.62,.39,.15,wood)
        b(k*w*.292,5.77,.11,w*.345,3.88,.37,wood)
        window(k*w*.292,5.87,.38,w*.31,2.69,5,wood)
        for(let j=0;j<3;j++)b(k*(w*.31+j*.72),8.18,.22,.13,.79,.42,wood)
      }
      for(const y of [3.75,7.54,8.43])b(0,y,.31,w,.19,.53,wood)
      window(0,5.91,.19,w*.18,2.86,3,wood)
      b(0,1.71,.1,w,3.6,.19,wood)
      for(let j=-2;j<=2;j++)b(j*w/5,1.65,.21,w/5-.11,2.92,.09,'#374345')
      // A touring car behind the display glazing.
      for(const k of [-1,1]){
        s.cyl(k*1.23,.67,.48,.44,.44,.2,iron,16,0,Math.PI/2)
        s.cyl(k*1.23,.67,.59,.26,.26,.05,gilt,12,0,Math.PI/2)
      }
      b(0,1.04,.41,3.63,.49,.24,'#782f23')
      b(-1.12,1.41,.42,1.28,.42,.26,'#85362a')
      rod(-.43,1.21,.39,-.21,2.05,.39,.059,gilt)
      b(.76,1.31,.4,1.25,.37,.26,wood)
      const pane=new T.Mesh(paneShape,paneMaterial)
      pane.scale.set(w,2.88,1)
      pane.position.set(0,1.67,.74)
      s.add(pane)
      for(let j=-2;j<=2;j++)b(j*w/4,1.58,.75,.13,3.36,.17,wood)
      text('MORRIS   GARAGES',0,3.42,.69,w-.15,.65,wood,gilt)
      return
    }
    if(style==='hall'){
      // Wilkins & Jeeves, 1914. Woolley pp.83–84 fig.14,
      // CEDBP 2305 NS. Follow built bows and balustrades where they
      // differ from the drawing. Three shop leases known only later.
      gable(0,h,.14,w*.288,2.56,wall)
      for(const [r,z,col] of [[.61,.25,cream],[.36,.39,glass]])s.cyl(0,h+.91,z,r,r,.19,col,16,0,Math.PI/2)
      for(const k of [-1,1]){
        const u=k*w*.317
        for(const y of [5.9,9.48]){
          for(let j=-2;j<=2;j++){
            const theta=j*.167
            opening(face(s,u+5.21*Math.sin(theta),5.21*Math.cos(theta)-4.48,theta),0,y,.72,2.22,1,1,stone)
          }
          window(k*1.81,y,0,1.31,2.17,2,stone)
          if(k===1)window(0,y,0,1.48,2.39,2,stone)
        }
        for(const y of [3.88,7.79,h])b(u,y,.34,4.56,.21,.93,stone)
        for(let j=-7;j<=7;j++)b(u+j*.31,h+.42,.61,.114,.84,.17,stone)
        b(u,h+.88,.61,4.71,.21,.27,stone)
        for(const x of [k*3.29,k*(w/2-.39)]){
          b(x,h/2,.11,.81,h,.46,stone)
          for(let j=0;j<18;j++)b(x,j*.64,.21,.9,.27,.33,cream)
        }
        shop(u,w*.28,'',wood)
        arch(k*1.39,2.66,1,1.27,.56,cream)
      }
      shop(0,5.53,'',iron)
      b(0,1.55,.94,.23,3.1,.24,stone)
      s.block(0,.94,.23,.24,false)
      text(name,0,3.69,.99,6.86,.5,stone,wood)
      return
    }
    const n=Math.max(2,Math.round(w/2.64))
    for(let j=0;j<floors;j++){
      const y=base+(j+.53)*step
      if(style==='oriel'&&j===0){bay(0,y,w*.71,step);continue}
      for(let k=0;k<n;k++){
        const u=w*((k+.5)/n-.5)
        if(!name&&!j&&!k){b(u,1.2,.04,1.15,2.4,.15,store);continue}
        window(u,y,.01,Math.min(w/n-.7,style==='arcade'?1.74:1.13),Math.min(step*.64,2.12),style==='arcade'?3:2,style==='frame'?wood:cream)
        if(style==='arcade')arch(u,y+step*.28,.22,.92,.47,stone)
        if(style==='frame')b(u-w/n/2+.07,y,.11,.14,step,.18,wood)
      }
      if(style==='frame'||style==='arcade')b(0,y-step*.51,.16,w,.23,.32,style==='frame'?wood:stone)
    }
    if(!name)return
    if(style==='gable'||style==='frame'){
      gable(0,h,.14,w,2.89,wall)
      window(0,h+.99,.15,1.17,1.16,2)
    }else if(style==='dormer'){
      for(const k of [-1,1]){
        b(k*w*.23,h+.94,-1.65,1.59,2,3,wall)
        window(k*w*.23,h+.92,-.14,1.01,1.23,2)
        gable(k*w*.23,h+1.94,-.08,1.74,.91,wall)
      }
    }else if(corner||style==='parapet'){
      b(0,h+.52,-.11,w,1.14,.38,wall)
      b(0,h+1.11,-.14,w,.14,.63,stone)
      for(let j=.25;j<w;j+=.39)b(j-w/2,h-.23,.22,.16,.31,.32,stone)
    }
    if(corner||name==='THE SHERBORNE ARMS'){
      // The Frith shop windows wrap around the New Inn Hall corner.
      // The shorter Sherborne return faces the mouth of St Ebbe's.
      const side=corner?-1:1,turn=face(s,side*w/2,0,side*Math.PI/2)
      const count=corner?5:3,pitch=depth/count
      for(let j=0;j<count;j++){
        const u=side*(j+.5)*pitch
        for(let l=0;l<floors;l++)opening(turn,u,base+step*(l+.53),1.08,1.61,1,1,cream)
        opening(turn,u,1.64,pitch-.36,2.14,corner?2:3,1,store)
        turn.box(u,.27,.09,pitch,.65,.23,store)
      }
      turn.box(side*depth/2,3.15,.07,depth,.87,.22,store)
      turn.box(side*depth/2,3.67,.11,depth,.17,.45,wood)
      turn.box(side*depth/2,h,.05,depth,.28,.47,stone)
      turn.sign(name,side*depth*.34,3.16,.21,depth*.65,.7,store,cream)
      turn.sign(corner?'NEW INN HALL STREET':'ST EBBE’S STREET',side*2,4.05,.18,3.58,.44,iron,cream)
      if(corner){
        const f=face(s,-w/2-.32,.31,-Math.PI/4)
        f.box(0,1.83,0,1.52,3.68,.81,store)
        f.box(0,1.63,.42,1.28,2.22,.08,glass)
        f.sign('27',0,3.19,.48,1.41,.72,store,gilt)
        f.obstacle(0,0,1.52,.81)
      }
    }
    if(name==='THE AIR BALLOON'||name==='KIRNER BROS.'){
      const x=w/2-.36
      rod(x,5.31,0,x,5.31,1.92,.057,iron)
      rod(x,5.91,0,x,5.31,1.36,.053,iron)
      rod(x,5.31,1.32,x,4.98,1.32,.049,iron)
      for(const k of [-1,1]){
        const f=face(s,x,1.32,k*Math.PI/2)
        if(name==='THE AIR BALLOON'){
          f.box(0,4.53,.04,1.04,.96,.085,wood)
          f.sign('BALLOON',0,4.24,.1,.99,.26,wood,cream)
          f.ball(0,4.68,.1,.23,.27,.021,gilt)
          f.box(0,4.39,.1,.11,.07,.05,stone)
        }else{
          f.cyl(0,4.59,.04,.49,.49,.1,iron,20,0,Math.PI/2)
          f.cyl(0,4.59,.11,.41,.41,.05,cream,20,0,Math.PI/2)
          for(let j=0;j<12;j++){
            const a=j*Math.PI/6
            f.box(.357*Math.cos(a),4.59+.357*Math.sin(a),.14,.05,.05,.03,iron)
          }
          f.beam(-.17,4.73,.15,0,4.59,.15,.04,iron)
          f.beam(.28,4.74,.15,0,4.59,.15,.035,iron)
        }
      }
    }
    shop(0,w,name,store,corner||style==='blind')
  }
  // The OS plot breaks are in the local British National Grid (east,
  // south). Width comes from the two ends of each frontage, before any
  // joinery, roof slopes or masonry are made.
  function row(a,b,side,plots,variant=0){
    for(const [A,B,name,h,style,depth,finish] of plots){
      const w=Math.hypot(A-a,B-b)
      const bearing=Math.atan2(side*(b-B),side*(a-A))
      const plot=site(0,0,(a+A)/2,(b+B)/2,bearing)
      house(plot,w,variant++,name,h,style,depth,finish)
      a=A;b=B
    }
  }
  // North, east to west. Three Cups is between Long's and Lipton's
  // in Kelly's. The covered passage is hatched separately on the OS.
  row(305.35,333.15,1,[
    [298.7,335.72,'TOWER HOUSE',10.86,'tower'],
    [294.15,337.36,'LIPTON LTD',10.95,'dormer',12,'#b57659'],
    [291.3,338.38,'THREE CUPS',10.95,'cups',12,'#b57659'],
    [287.5,339.72,'T. H. LONG   •   CONFECTIONER',10.95,'dormer',12,'#b57659'],
    [284.65,340.53,'J. W. INNES',8.5,'gable'],
    [280.65,341.7,'J. SQUIRE   •   CHEMIST',9.35,'oriel'],
    [274,343.3,'OXFORD DAIRY CO.',8.92,'parapet'],
    [269.55,344.25,'PUBLIC BENEFIT BOOT CO.',9.65,'blind'],
    [264.15,344.94,'F. SELLERS   •   GROCER',8.52,'dormer'],
    [259.4,345.46,'B. SELBY   •   MILLINER',8.52,'oriel'],
    [248.4,347.93,'MORRIS GARAGES',8.56,'morris',12,'#e2d4b1'],
    [231.95,351.8,'WILBERFORCE',13.68,'hotel',21.3],
    [220.65,354.72,'THOMAS HYDE & CO.',15.37,'hyde',12,'#bf9876'],
    [214.4,356.28,'H. & G. SIMONDS',6.85,'parapet',12,'#bba683'],
    [209.2,356.88,'EMPRESS TEA STORES',10.55,'oriel',12,stone],
    [205.21,357.6,'HOME & COLONIAL STORES',10.55,'oriel',12,stone],
    [200.63,358.35,'FREEMAN HARDY & WILLIS',7.72,'corner',14.8]
  ])
  // South. Boffin's corner is in high.js. The opening behind Nos 2–3
  // and Victoria Place, between Badcock and Maypole, stay clear.
  row(318,339,-1,[
    [314.92,340.48,'NOVELTY ART PORTRAIT CO.',10.4,'parapet',10]
  ],17)
  row(312.08,342.45,-1,[
    [308.14,344.27,'A. SAVAGE   •   STATIONER',10.4,'parapet'],
    [303.48,346.38,'FREEMAN HARDY & WILLIS',10.25,'blind'],
    [299.53,348.14,'STAR SUPPLY STORES',9.89,'oriel'],
    [295.18,350.05,'MARYCHURCH & BLACKLER',9.55,'dormer'],
    [291.15,351.81,'KIRNER BROS.',8.21,'gable'],
    [287.7,353.4,'OXFORD EDUCATIONAL SUPPLY CO.',9.36,'parapet'],
    [284.2,354.92,'J. R. LANE',8.21,'frame'],
    [279.28,356.87,'J. JEFFERIES & CO.   •   SEEDS',8.62,'blind'],
    [273.9,358.66,'S. QUELCH & SON',10.43,'oriel'],
    [268.05,359.94,'W. E. FAYERS',9.47,'dormer'],
    [254.65,362.55,'C. BADCOCK & CO.   •   DRAPERS',11.6,'arcade',12,'#a66b50']
  ],18)
  row(253,363,-1,[
    [249.27,363.85,'MAYPOLE DAIRY CO.',8.13,'oriel'],
    [244.45,364.95,'THE ELECTRA PALACE',7.58,'electra',12,'#eadaba'],
    [240.7,365.8,'FREEMAN HARDY & WILLIS',9.78,'blind'],
    [220.8,370.2,'HALL’S OXFORD BREWERY',11.72,'hall',12,'#d3bf9d'],
    [217.35,370.92,'R. J. GRUBB & SONS',8.3,'dormer'],
    [212.27,371.76,'THE AIR BALLOON',9.22,'oriel'],
    [207.7,371.95,'SHAW & SONS   •   OUTFITTERS',9.4,'blind'],
    [203.43,372.56,'SHAW & SONS',9.4,'blind',6.5],
    [199.67,373.12,'THE SHERBORNE ARMS',9.47,'parapet',6.5]
  ],29)
  row(186.6,376.53,-1,[
    [181.36,377.52,'TAVERN',10.42,'gable'],
    [176.72,378.5,'HARNESS',7.37,'frame'],
    [171.43,379.74,'CORN MERCHANT',10.31,'dormer']
  ],39)

  row(188.71,390,1,[
    [192.26,397.66],[195.07,404.55],[198.24,412.42],[200.95,420.47],
    [203.55,428.32],[206.27,436.43],[209.26,445.47],[211.87,453.45]
  ],56)

  // The former St Peter-le-Bailey yard, before the Tirah memorial.
  // Its back rail stops short of the Baptist chapel portico.
  const yard=site(0,0,161.45,342.78,-.368)
  yard.box(8.25,-.145,8.63,16.5,.494,17.26,'#76824f')
  yard.block(8.25,8.63,16.5,17.26)
  for(const z of [0,17.26]){
    yard.box(8.25,.157,z,16.5,.676,.41,stone)
    yard.box(8.25,1.24,z,16.5,.07,.07,iron)
    for(let i=0;i<=82;i++)yard.box(i*.2,.91,z,.035,1,.035,iron)
  }
  for(let i=0;i<12;i++){
    const x=1.36+(i*5.31)%13.8,z=2.2+(i*3.93)%11.74
    yard.box(x,.69,z,.28,1.14,.83,walls[i%7])
    yard.box(x,.25,z,.54,.26,1.06,stone)
  }
  for(const x of [2.21,8.25,14.17])tree(yard,x,11.51,9.5+x%3)
  for(const [a,b] of [[303,335.48],[282,353.22],[257,348.81],[236,364.13],[211,359.18],[182,376.03]]){
    const lamp=site(0,0,a,b)
    // South kerb, bracket facing the carriageway. The Taunt 1907 view
    // reproduced by Oxford History establishes this side of Queen Street.
    if(a===282||a===236||a===182){
      arcStandard(lamp,0,0,-.282,-.959)
      lamp.block(0,0,.3,.3,false)
      continue
    }
    lamp.cyl(0,1.84,0,.058,.105,3.68,iron)
    lamp.cyl(0,.27,0,.15,.22,1.22,iron)
    lamp.cyl(0,3.91,0,.28,.17,.56,{gas:cream},4)
    lamp.cyl(0,4.32,0,.04,.38,.26,iron,4)
    lamp.block(0,0,.3,.3,false)
  }
}
