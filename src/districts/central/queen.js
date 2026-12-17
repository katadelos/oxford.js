import {face,opening,arch as archHead} from './highSouthStone.js'
import {site} from '../../core/site.js'
import {tree} from '../../landscape/trees.js'
import * as T from 'three'

// Oxford History: Queen Street numbering, Frith's 1905 eastward view,
// Carfax looking west, Tower House and the 1888 Wilberforce description.
// The EA 1 m DSM minus terrain gives about 18–19 m over the hotel,
// 15 m at Tower House and 13–14 m behind the New Inn Hall corner.
// Other plot divisions and trades are interpretations, especially south.
export function queen() {
  const stone='#d2bd98',cream='#eadfc5',iron='#303936',glass='#37474a',brick='#965744'
  const slate='#514f51',gilt='#c9a46a',wood='#412e23'
  const walls=[stone,brick,'#b28b69','#c8b9a0','#ae714d',cream,'#bda983']
  const paint=['#373d33','#263949','#6b3027','#254d41','#483129']
  const paneMaterial=new T.MeshPhongMaterial({
    color:'#9ebbbf',specular:'#e2efee',shininess:36,transparent:true,depthWrite:false,opacity:.23
  })
  const paneShape=new T.PlaneGeometry()
  let serial=0
  function house(s,w,name,h,style='',depth=12) {
    const i=serial++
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
    const store=paint[i%5],wall=tower?stone:hotel?'#a45643':corner?'#b2a089':walls[i*3%7]
    h??=6.2+i%4*1.07
    const floors=Math.max(1,Math.round((h-(name?3.9:.45))/3.17))
    const base=name?3.68:0,step=(h-.34-base)/floors
    b(0,(h-.65)/2,-depth/2,w,h+.65,depth,wall)
    s.block(0,-depth/2,w,depth)
    if(name)s.block(0,.43,w,.86,false)
    const rise=hotel?3.9:corner?1.52:2.18+i%4*.41
    for(const k of [-1,1])b(0,h+rise/2,-6+3*k,w,.22,Math.hypot(6,rise)+.19,i%4?slate:'#734338',k*Math.atan2(rise,6))
    s.gable(0,h,-6,w-.035,rise,12,wall)
    if(depth>12)b(0,h+.05,-(depth+12)/2,w,.16,depth-12,slate)
    b(0,h+rise,-6,w,.19,.24,'#886553')
    b(0,h,-.04,w,.26,.52,stone)
    b(0,h-.19,.08,w,.09,.41,wood)
    const stack=(w/2-.64)*(i%2?1:-1)
    b(stack,h+rise*.65,-6,.85,rise+2,1.39,tower?stone:brick)
    b(stack,h+rise*1.15+1,-6,1,.22,1.56,stone)
    for(const k of [-1,1])s.cyl(stack,h+rise*1.15+1.4,-6+k*.36,.14,.19,.68,'#a55e3e')
    function window(u,y,v,width,height,n,trim=cream){
      b(u,y,v+.05,width+.22,height+.25,.18,trim)
      b(u,y,v+.15,width,height,.05,glass)
      for(let j=1;j<n;j++)b(u+width*(j/n-.5),y,v+.21,hotel||tower?.12:.052,height,.11,trim)
      b(u,y+(hotel?.39:.08),v+.21,width,.075,.09,trim)
      b(u,y-height/2-.16,v+.11,width+.45,.16,.39,trim)
      b(u,y+height/2+.17,v+.1,width+.36,.14,.31,trim)
      if(hotel)for(let j=0;j<n;j++){
        const p=u+width*((j+.5)/n-.5)
        for(const k of [-1,1])rod(p+k*width*.43/n,y+height*.35,v+.23,p,y+height*.48,v+.23,.056,stone)
      }
      if(tower)for(let row=-3;row<=3;row++)for(let col=-6;col<=6;col++)for(const k of [-1,1]){
        const p=u+col*.23,q=y+row*.23
        if(Math.abs(p-u)<width/2-.08&&Math.abs(q-y)<height/2-.07)rod(p-.11,q-k*.11,v+.19,p+.11,q+k*.11,v+.19,.016,iron)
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
          if(/TEA|GROCER|RADBONE|COFFEE|WINE|CHEMIST|ARMS|TAVERN|PROVISIONS/.test(trade)){
            const r=.091+j%3*.012
            s.cyl(p,y+.16,.48,r,r,.32,j%2?'#4f5736':'#7d4928',8)
            s.cyl(p,y+.36,.48,.041,r,.093,col,8)
            s.cyl(p,y+.46,.48,.041,.041,.11,wood,8)
            b(p,y+.18,.48+r,.14,.13,.014,cream)
          }else if(/BOOTS|HATTER|OUTFITTER/.test(trade)){
            b(p,y+.085,.47,.32,.13,.21,wood)
            b(p-.07,y+.21,.47,.16,.21,.2,iron)
          }else if(/BREAD|BAKER|CAFÉ|FRUIT|CONFECTIONER/.test(trade)){
            for(let r=0;r<3;r++)s.ball(p,y+.09,.3+r*.16,.17,.091,.082,j%2?'#d6a362':'#b07540')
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
      const door=u+(width>6.6?(i%3-1)*width*.15:0)
      b(u,3.17,.38,width,.87,.83,tint)
      b(u,3.65,.47,width,.16,1.05,wood)
      text(trade,u,3.17,.81,width-.22,.68,tint,'#f3d798')
      b(door,1.37,.09,1.28,2.74,.16,wood)
      b(door,1.71,.19,1.01,1.75,.053,glass)
      b(door,.51,.19,.96,.5,.06,tint)
      b(door+.45,1.1,.26,.055,.31,.095,gilt)
      b(door,.108,.5,1.41,.16,1,stone)
      for(const k of [-1,1]){
        const edge=u+k*(width/2-.14),jamb=door+k*.71
        for(const p of [edge,jamb]){
          b(p,1.38,.46,.18,2.76,.86,tint)
          for(const y of [.25,2.61])b(p,y,.49,.27,.29,.96,tint)
          b(p,2.51,.94,.27,.05,.1,gilt)
        }
        display((edge+jamb)/2,Math.abs(edge-jamb)-.17,trade,tint)
        if(awning)rod(edge,1.99,.95,edge,2.28,2.44,.042,iron)
      }
      if(awning)for(let j=0;j<16;j++){
        const p=u+width*((j+.5)/16-.5),col=i%3&&j%2?tint:cream
        b(p,2.49,1.57,width/16,.046,1.84,col,.33)
        b(p,2.1,2.44,width/16,.22,.047,col)
      }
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
      east.sign('CAFÉ ROYALE',2.452,3.116,.296,3.39,.382,wood,cream)
      shop(0,w,'CAFÉ ROYALE',wood,true)
      return
    }
    if(hotel){
      // Wilberforce: three dormers, projecting centre, twin shopfronts.
      for(const k of [-1,1]){
        shop(k*5.48,6.8,k<0?'RADBONE  •  GROCER':'T. H. KINGERLEE & SONS',k<0?paint[3]:paint[1])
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
    const n=Math.max(2,Math.round(w/2.64))
    for(let j=0;j<floors;j++){
      const y=base+(j+.53)*step
      if(style==='oriel'&&j===0){bay(0,y,w*.71,step);continue}
      for(let k=0;k<n;k++){
        const u=w*((k+.5)/n-.5)
        if(!name&&!j&&!k){b(u,1.2,.04,1.15,2.4,.15,store);continue}
        if(style==='bays'&&j===0)bay(u,y,w/n-.4,step)
        else window(u,y,.01,Math.min(w/n-.7,style==='arcade'?1.74:1.13),Math.min(step*.64,2.12),style==='arcade'?3:2,style==='frame'?wood:cream)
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
    shop(0,w,name,store,corner||style==='blind'||style==='bays')
  }
  // The OS plot breaks are in the local British National Grid (east,
  // south). Width comes from the two ends of each frontage, before any
  // joinery, roof slopes or masonry are made.
  function row(a,b,side,plots){
    for(const [A,B,name,h,style,depth] of plots){
      const w=Math.hypot(A-a,B-b)
      const bearing=Math.atan2(side*(b-B),side*(a-A))
      const plot=site(0,0,(a+A)/2,(b+B)/2,bearing)
      house(plot,w,name,h,style,depth)
      if(style==='corner')plot.sign('NEW INN HALL STREET',-w/2-.034,4,-3,3.61,.455,iron,cream,-Math.PI/2)
      if(name==='THE SHERBORN ARMS')plot.sign('ST EBBE’S STREET',w/2+.034,4,-3,3.45,.455,iron,cream,Math.PI/2)
      a=A;b=B
    }
  }
  row(304.42,330.35,1,[
    [297.57,332.82,'TOWER HOUSE',10.86,'tower'],[293.01,334.28,'SILVERSMITH',11.9,'dormer',17],
    [288.89,335.68,'MERCER',10.9,'gable'],[285.21,336.91,'FRUIT & FLOWERS',7.9,'blind'],
    [281,338,'TAILOR',9.4,'oriel',16],[276,339.7,'WINES & SPIRITS',8.3,'frame'],
    [270.6,341.2,'MUSIC',7.56,'parapet'],[265.6,342.45,'BOOKBINDER',8.24,'gable',18],
    [259.6,343.8,'HATTER',10.2,'bays'],[253,345.37,'DRAPERY',10.48,'arcade',15],
    [235.4,349.47,'WILBERFORCE',13.68,'hotel',21.3],
    [230.6,350.66,'LACE',9.5,'oriel'],[225.7,351.94,'OIL & COLOUR',8.17,'frame',14],
    [219.1,353.68,'LINEN',11.64,'arcade',18],[214.3,355.03,'CHEMIST',7.11,'parapet'],
    [209.9,356.18,'TEA DEALER',10.37,'bays'],[205.5,357.25,'PROVISIONS',10.37,'bays'],
    [199.8,358.45,'BOOTS & SHOES',7.72,'corner',15]
  ])
  row(318,339,-1,[
    [311.5,341.95,'OUTFITTER',10.62,'arcade'],[306.6,344.23,'JEWELLER',9.51,'frame'],
    [301.1,346.72,'CUTLER',8.37,'oriel'],[294.7,349.61,'WOOLLENS',12.44,'gable',19],
    [290.2,351.68,'CONFECTIONER',7.29,'blind'],[284.7,354.19,'PHOTOGRAPHER',9.72,'dormer'],
    [277.9,357.07,'FURNISHER',10.43,'parapet',18],[272.9,358.63,'GLOVER',7.58,'frame'],
    [267,360.09,'TOBACCONIST',8.69,'gable'],[261.1,361.48,'OPTICIAN',10.07,'oriel'],
    [256.2,362.57,'SADDLER',10.06,'frame',15],[249.6,364.06,'COFFEE HOUSE',12.74,'dormer'],
    [242.5,365.67,'IRONMONGER',10.15,'arcade'],[237.4,366.81,'SILKS',9.86,'blind',17],
    [232.9,367.86,'WATCHES',7.56,'gable'],[226.6,369.31,'CHINA',10.51,'bays'],
    [221.8,370.39,'HOSIERY',7.13,'parapet'],[215.6,371.69,'PRINTER',8.53,'frame'],
    [210.3,372.62,'GROCER',9.27,'blind'],[205.1,373.42,'BAKER',9.49,'oriel'],
    [198.8,374.32,'THE SHERBORN ARMS',10.19,'parapet']
  ])
  row(186.6,376.53,-1,[
    [181.36,377.52,'TAVERN',10.42,'gable'],
    [176.72,378.5,'HARNESS',7.37,'frame'],
    [171.43,379.74,'CORN MERCHANT',10.31,'dormer']
  ])

  // Short runs turning down New Inn Hall and St Ebbe's, interrupted by
  // the chapel yard, the school entrance and the lane opposite the post office.
  row(196.71,343.57,1,[
    [193.32,335.06],[190.77,328.67],[187.23,319.49],
    [183.75,310.58],[179.29,299.18]
  ])
  row(169.88,317.73,-1,[[166.91,309.49]])
  row(201.66,387,-1,[
    [204.6,395.1],[207.27,402.49],[210.09,410.36],[212.59,417.91],
    [215.15,425.93],[218.12,435.21],[221.15,444.61],[224.34,454.64]
  ])
  row(188.71,390,1,[
    [192.26,397.66],[195.07,404.55],[198.24,412.42],[200.95,420.47],
    [203.55,428.32],[206.27,436.43],[209.26,445.47],[211.87,453.45]
  ])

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
  for(const [a,b] of [[303,331.3],[282,353.22],[257,347.04],[236,364.91],[211,358.41],[182,376.03]]){
    const lamp=site(0,0,a,b)
    lamp.cyl(0,1.84,0,.058,.105,3.68,iron)
    lamp.cyl(0,.27,0,.15,.22,1.22,iron)
    lamp.cyl(0,3.91,0,.28,.17,.56,{gas:cream},4)
    lamp.cyl(0,4.32,0,.04,.38,.26,iron,4)
    lamp.block(0,0,.3,.3,false)
  }
}
