import {site,marketFloor} from '../../core/site.js'
import * as THREE from 'three'

// MBA conservation assessment, pp 11–18. The north extension of Avenue 4 dates to 1898.
// Repeated bay sizes and the stock of individual traders are interpretive.
export function hall() {
  marketFloor()
  // The offsets share the centreline and rear building line of the four
  // passages from the High. Market Street cuts across the ridges obliquely.
  const s=site(0,35,411.35,276.5,-.217)
  const north=x=>-48-.35*x
  const aisles=[-21,-7,7,21], edge=25.5
  const depth=(x,d)=>Math.min(7,edge-x*d)
  const iron='#344641', oak='#805337', cream='#eedbb7', stone='#d5c19d', slate='#525658'
  const sides=[-1,1], pi=Math.PI
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const g=canvas.getContext('2d')
  g.fillStyle='#685c51'
  g.fillRect(0,0,512,512)
  for(let i=0;i<16;i++) for(let j=-1;j<8;j++){
    g.fillStyle=['#a49984','#978e79','#a09a8c','#b1a794'][(i*7+j*j+Math.floor(i*j/3)+40)%4]
    g.fillRect(j*64+(i%2)*32,i*32,63,31)
  }
  const map=new THREE.CanvasTexture(canvas)
  map.colorSpace=THREE.SRGBColorSpace
  map.wrapS=map.wrapT=THREE.RepeatWrapping
  map.repeat.set(9,18)
  map.anisotropy=8
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(edge*2,83,1,1),new THREE.MeshStandardMaterial({map}))
  const {position,uv}=floor.geometry.attributes
  for(let i=0;i<4;i++){
    const z=position.getY(i)>0?north(position.getX(i)):35
    position.setY(i,-z)
    uv.setY(i,(35-z)/83)
  }
  floor.rotation.x=-pi/2
  floor.position.y=.025
  floor.receiveShadow=true
  s.add(floor)

  // Product names and prices suggest a trade. Smith's 119–120 are documented
  // in the Oxford directories cited by St Sepulchre's Cemetery.
  const trades=[
    ['FRESH FISH|OYSTERS|HERRINGS|FISHMONGER|SOLES & PLAICE|SHELL FISH|MACKEREL|NORTH SEA FISH','#234b59',['#abb5ab','#617f80'],'Herring  2d.'],
    ['FRUITERER|APPLES & PEARS|FRESH FRUIT|COVENT GARDEN FRUIT','#284936',['#b83a27','#96b742','#ef9230'],'Apples  3d.'],
    ['BUTCHER|PRIME BEEF|OXFORD SAUSAGES|PORK BUTCHER|LAMB & MUTTON','#762f2a',['#ae5442','#883530'],'Beef  8d.'],
    ['BREAD & CAKES|CONFECTIONER|FAMILY BAKER|FRESH BREAD','#583b29',['#e3a85a','#b36d37'],'Rolls  1d.'],
    ['DAIRY|CHEESEMONGER|EGGS & BUTTER|FARMHOUSE CHEESE','#36495b',['#f6d586','#eac773'],'Butter  1s.'],
    ['CUT FLOWERS|FLORIST|PLANTS & BULBS|BOUQUETS','#4a3347',['#ffd789','#dd6086','#ef5346'],'Posies  3d.'],
    ['MARKET GARDENER|GREENGROCER|FRESH VEGETABLES|GARDEN PRODUCE','#344435',['#507c34','#95af5b','#df8039'],'Roots  2d.']
  ]
  let seed=1897
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const counts=trades.map(()=>0)
  const tickets=trades.map(([,,goods,text])=>{
    const c=document.createElement('canvas')
    c.width=256;c.height=96
    const ctx=c.getContext('2d')
    ctx.fillStyle='#322f29';ctx.fillRect(0,0,256,96)
    ctx.fillStyle='#fff4d6';ctx.font='italic 46px "Snell Roundhand", cursive'
    ctx.fillText(text,10,65,236)
    const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace
    return new THREE.Mesh(new THREE.PlaneGeometry(.38,.142),new THREE.MeshBasicMaterial({map}))
  })
  function stall(x,z,d,len,k) {
    const [names,tint,goods]=trades[k], list=names.split('|'), n=counts[k]++
    const trade=k===2&&n===3?'A. F. SMITH   •   119 & 120':list[n%list.length]
    const X=t=>x+d*t, edge=len/2, wood=['#976338','#ae7b4c','#c08f5b'][n%3]
    const paint=n%4===2?'#52362b':n%4===3?'#263437':tint
    const butcher=k===2, cold=k===0||butcher, brass='#c69b55'
    const counter=cold?'#ebdfcc':wood
    const height=2.88+rand()*.25
    const back=depth(x,d),rear=Math.min(5.32,back-.16),shelf=rear-.32
    s.box(X((back+rear)/2),1.8,z,back-rear,3.6,len,'#935d46')
    s.box(X(rear-.03),1.65,z,.08,3.3,len,cold?'#bcb9a8':'#483326')
    s.box(X((back+2.5)/2),3.55,z,back-2.5,.18,len,oak)
    s.box(X(2.88),.46,z,.84,.86,len-.22,paint)
    s.box(X(2.88),.9,z,1.05,.1,len-.16,counter)
    s.box(X(2.56),3.08,z,.16,.89,len,paint)
    s.sign(trade,X(2.452),height,z,len-.2,.54,paint,'#ffe0a0',-d*pi/2)
    for(const side of sides){
      const end=z+side*(edge-.08)
      s.box(X(2.55),1.7,end,.19,3.4,.15,paint)
      s.box(X((rear+2.5)/2),1.65,z+side*(edge-.06),rear-2.5,3.3,.1,oak)
      s.box(X(2.52),height+side*.31,z,.28,.078,len,n%2?wood:cream)
      for(const y of [.23,2.54])s.box(X(2.52),y,end,.29,.14,.23,wood)
      s.box(X(2.439),1.41,end,.03,2.11,.04,brass)
    }
    // Shelving with stoneware, preserves and wrapped packages.
    for(let row=0;row<3;row++){
      const y=.79+row*.57
      s.box(X(shelf),y,z,.54,.075,len-.15,wood)
      for(let j=0;j<11;j++){
        const a=z+(j-5)*Math.min(.42,(len-.5)/10), h=.19+rand()*.25
        if(k===4||j%4===0){
          s.cyl(X(shelf),y+h/2,a,.12,.12,h,cream)
          s.cyl(X(shelf),y+h,a,.073,.073,.11,oak)
        }else if(cold){
          s.box(X(shelf),y+.12,a,.36,.21,.41,'#ddcfb2')
        }else{
          s.box(X(shelf),y+h/2,a,.3,h,.39,[paint,wood,oak,'#70422c'][Math.floor(rand()*4)])
          s.box(X(shelf-.156),y+h*.54,a,.013,.09,.25,cream)
        }
      }
    }
    if(n%3===1){
      for(let j=-4;j<=4;j++){
        const a=z+j*len*.105
        s.box(X(2.28),2.55,a,.78,.05,len*.105,j%2?cream:paint,0,d*.27)
        s.box(X(1.906),2.37,a,.045,.17,len*.105,j%2?cream:paint)
      }
    }
    for(let i=-2;i<=2;i++){
      const a=z+i*len*.18, w=len*.16
      s.box(X(2.45),.46,a,.045,.57,w,wood)
      s.box(X(2.416),.46,a,.03,.53,w-.05,paint)
      const c=goods[(i+3)%goods.length]
      if(i===2&&n%2===0){
        // Beam scales with twin brass pans.
        s.box(X(2.83),1,a,.37,.1,.64,iron)
        s.cyl(X(2.83),1.35,a,.027,.045,.63,brass)
        s.box(X(2.83),1.6,a,.04,.045,.71,brass)
        for(const side of sides){
          const b=a+side*.34
          s.cyl(X(2.83),1.29,b,.16,.09,.06,brass)
          for(const t of sides)s.beam(X(2.83+t*.145),1.31,b,X(2.83),1.6,b,.012,iron)
        }
      }else if(butcher){
        const h=1.7+rand()*.38
        s.box(X(3),2.48,a,.05,.05,w+.16,iron)
        s.cyl(X(3),1.24+h*.5,a,.014,.014,2.48-h,iron)
        s.cyl(X(3),h,a,.06,.16,.39,c)
        s.ball(X(3),h-.19,a,.14,.153,.171,'#d99070')
        s.ball(X(2.8),1.06,a,.17,.11,.24,c)
        for(let j=-1;j<=1;j++)s.box(X(2.8),1.159,a+j*.08,.15,.014,.014,cream)
      }else if(k===4){
        for(let j=0;j<1+(i+3)%3;j++)s.cyl(X(2.8),1.04+j*.17,a,.26,.26,.17,c,14)
      }else{
        s.box(X(2.85),1,a,.79,.13,w,cold?cream:wood)
        for(const t of sides){
          s.box(X(2.85),1.104,a+t*w*.48,.78,.125,.034,wood)
          s.box(X(2.85+t*.38),1.086,a,.035,.093,w,wood)
        }
        if(k===5)s.cyl(X(2.85),1.22,a,.19,.13,.34,iron)
        for(let j=0;j<9;j++){
          const u=X(2.625+j%3*.217+rand()*.025),v=a+(Math.floor(j/3)-1)*w*.28
          if(k===0){
            if(j%3!==0)continue
            s.ball(X(2.87),1.13,v,.243,.055,.088,c)
            s.cyl(X(3.12),1.13,v,.016,.094,.14,c,5,d*pi/2)
            s.ball(X(2.69),1.181,v,.023,.014,.02,iron)
          }else if(k===5){
            const h=1.44+rand()*.36
            s.beam(X(2.85),1.33,a,u,h,v,.035,'#607032')
            s.ball(u,h,v,.098,.085,.092,goods[j%3])
            s.ball(u,h+.067,v,.039,.042,.045,'#f7bb39')
          }else if(k===6&&i%2){
            s.cyl(u,1.23,v,.056,.009,.32,'#e07527',6,rand()*.48)
            s.ball(u,1.4,v,.05,.085,.05,'#507038')
          }else{
            const r=.074+rand()*.04
            s.ball(u,1.06+r,v,r,r,r,c)
            if(k===1)s.cyl(u,1.07+2*r,v,.009,.009,.041,oak,4)
            if(k===3)s.box(u,1.06+2*r,v,.11,.01,.016,cream,.61)
          }
        }
      }
    }
    const a=z+(n%2?1:-1)*len*.18
    const card=tickets[k].clone()
    card.rotation.set(-.23,-d*pi/2,rand()*.17-.085,'YXZ')
    card.position.set(X(2.38),1.2,a)
    s.add(card)
    s.box(X(2.41),1.055,a,.029,.27,.033,wood)
  }

  // The transepts interrupt the long ridges. A single continuous roof
  // would obscure both the change of truss and the cross-avenue daylight.
  // [north, south, ridge, eaves, framing]. The fourth northern bay was
  // still a yard in 1897. Bruton's roof extension is one year later.
  const avenues=[
    [[north(-21)+1,-32,7.69,6.13,'fish'],[-26,-12,7.83,6.34,'wyatt'],[-6,19,8.03,6.48,'wyatt'],[25,35,7.94,6.42,'wyatt']],
    [[north(-7)+1,-32,7.55,6.07,'fish'],[-26,-12,8.48,6.82,'king'],[-6,19,8.78,7.15,'gallery'],[25,35,8.78,7.15,'gallery']],
    [[north(7)+1,-32,8.81,7.05,'king'],[-26,-12,8.81,7.05,'king'],[-6,19,8.64,7.03,'gallery'],[25,35,8.64,7.03,'gallery']],
    [[-26,-12,7.3,5.92,'queen'],[-6,19,7.17,5.88,'king'],[25,35,7.17,5.88,'king']]
  ]
  // Distinct blocks arranged around the New Court and the 1774 market.
  // Individual subdivisions are estimates where the OS hatches the whole plot.
  const blocks=[
    [[0,0],[0,0],[1,1,6],[6,1,6],[3,3,4],[2,2,4],[5,5],[6,6]],
    [[0,0],[0,0],[6,6,5],[5,5,1],[2,2,2],[4,4,2],[1,6],[3,4]],
    [[6,1],[4,4],[2,2,4],[2,2,2],[3,2,2],[2,2,2],[4,3],[5,1]],
    [[5,6],[6,1],[4,2,2],[2,2,2],[2,2,4],[2,2,3],[5,4],[3,3]]
  ]
  const glass=new THREE.MeshBasicMaterial({color:'#cfdfdf',side:THREE.DoubleSide,transparent:true,opacity:.28,depthWrite:false})
  function panes(x,y,z,w,h,angle){
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h,Math.ceil(w/2),1),glass)
    m.rotation.y=angle
    m.position.set(x,y,z)
    s.add(m)
  }
  function pendant(x,z,y){
    s.cyl(x,y-.53,z,.018,.018,1.19,iron)
    s.cyl(x,y-1.15,z,.062,.31,.19,iron,8)
    s.cyl(x,y-1.4,z,.247,.158,.39,'#ffe8ba',8)
    s.cyl(x,y-1.64,z,.19,.072,.095,iron,8)
  }
  function roof(x,start,end,ridge,eaves,kind){
    const z=(start+end)/2,len=end-start,rise=ridge-eaves
    const wyatt=kind==='wyatt',gallery=kind==='gallery'||kind==='king',queen=kind==='queen'
    const trim=wyatt?iron:queen?'#884b38':kind==='fish'?'#b8ab90':'#784331'
    const tie=eaves-1.25,span=3.04,bays=Math.round(len/3)
    for(const d of sides){
      const X=t=>x+d*t,back=depth(x,d),run=(back-3)/2
      // Central valleys in the paired, low W roofs behind the shop fronts.
      for(const k of sides){
        s.box(X(3+run*(1+k/2)),4.87,z,Math.hypot(run,.99)+.035,.14,len,slate,0,-d*k*Math.atan(.99/run))
      }
      s.box(X(3+run),4.47,z,.264,1.8,len,oak)
      s.box(X(back-.15),4.42,z,.39,.14,len,'#484543')
      s.box(X(1.52),ridge-rise/2,z,Math.hypot(span,rise)+.056,.14,len,slate,0,-d*Math.atan(rise/span))
      s.box(X(3),eaves,z,.2,.22,len,trim)
      s.box(X(3),5.43,z,.21,.21,len,trim)
      if(wyatt){
        for(let j=0;j<8;j++)s.box(X(3),5.45+j*(eaves-5.39)/8,z,.17,.054,len,oak,0,d*.52)
      }else{
        panes(X(3),(eaves+5.42)/2,z,len,eaves-5.42,pi/2)
        for(let j=0;j<2*bays;j++)s.box(X(3),(eaves+5.42)/2,start+j*len/(2*bays),.096,eaves-5.42,.08,trim)
      }
      if(gallery){
        s.box(X(2.64),4.17,z,.11,1.28,len,'#556060')
        for(let j=0;j<bays*5;j++)s.box(X(2.56),4.17,start+j*len/(bays*5),.15,1.31,.068,cream)
        for(const y of [3.53,4.25,4.81])s.box(X(2.56),y,z,.15,.098,len,cream)
      }
      s.box(X(2.16),tie,z,.19,.23,len,trim)
      for(let j=0;j<=bays;j++){
        const v=start+j*len/bays
        s.box(X(3),(eaves+tie)/2,v,.17,eaves-tie,.18,trim)
        s.beam(X(3),eaves,v,x,ridge,v,.153,trim)
        s.beam(X(3),tie,v,X(queen?1.22:0),queen?eaves+.71:ridge-.62,v,wyatt?.061:.121,trim)
        if(queen)s.box(X(1.22),tie+(eaves+.89-tie)/2,v,.148,eaves+.89-tie,.146,trim)
        if(j%2===0){
          if(wyatt){
            s.box(X(2.16),tie/2,v,.41,tie,.44,stone)
            s.box(X(2.16),tie-.45,v,.71,.24,.68,cream)
            s.cyl(X(2.16),tie-.22,v,.205,.495,.36,stone,4,0,0,pi/4)
          }else{
            s.cyl(X(2.16),tie/2,v,.073,.11,tie,iron)
            s.cyl(X(2.16),.37,v,.14,.16,.74,iron)
            s.cyl(X(2.16),tie-.51,v,.19,.09,.24,iron)
          }
          s.beam(X(2.16),tie-.64,v,X(.98),tie,v,.078,trim)
          s.block(X(2.16),v,wyatt?.41:.22,.42)
        }
      }
    }
    for(let j=0;j<=bays;j++){
      const v=start+j*len/bays
      s.box(x,tie,v,6.14,.14,.16,trim)
      if(!wyatt)for(let part=0;part<12;part++){
        const u=part*.5-3, h=t=>tie-.79*t*t/9
        s.beam(x+u,h(u),v,x+u+.5,h(u+.5),v,.13,trim)
      }
      if(!queen)s.box(x,(tie+ridge)/2,v,.11,ridge-tie,.12,trim)
      if(j===2)pendant(x,v,tie)
    }
    s.box(x,ridge+.04,z,.19,.16,len,'#847265')
    for(const v of [start,end]){
      s.gable(x,eaves,v,.12,rise,2*span,oak,Math.PI/2)
      for(const d of sides)s.beam(x+d*span,eaves,v,x,ridge,v,.18,cream)
      for(let i=-5;i<=5;i++)s.box(x+i*.53,(tie+eaves)/2,v,.069,eaves-tie,.13,trim)
      s.box(x,eaves,v,6,.16,.15,trim)
    }
  }
  for(let row=0;row<4;row++){
    const x=aisles[row]
    for(const section of avenues[row])roof(x,...section)
    for(const d of sides){
      const back=depth(x,d),width=back-2.3
      const start=north(x+Math.min(2.3*d,back*d))+.44
      const lots=[[start,-31.75],[-26.25,-11.6],[-6.4,19.25],[24.75,34.94]]
      for(let j=0;j<4;j++){
        const [a,b]=lots[j],plan=blocks[row][j*2+(d>0?1:0)]
        s.block(x+d*(back-width/2),(a+b)/2,width,b-a)
        let at=a
        for(let i=0;i<plan.length;i++){
          const to=i===plan.length-1?b:a+(i+1)*(b-a)/plan.length+Math.sin(3*row+j+i+d)*.36
          stall(x,(at+to)/2,d,to-at,plan[i])
          at=to
        }
        // Exposed shop returns on the three cross avenues.
        for(const v of [a,b]){
          if(v===start||v>34)continue
          const sign=v===a?-1:1, u=x+(back+3.3)/2*d,w=back-3.35
          s.box(u,1.65,v,w,3.27,.141,'#8a6952')
          s.box(u,1.73,v+.093*sign,w*.8,1.96,.08,'#445049')
          for(let k=-3;k<=3;k++)s.box(u+k*w*.13,1.73,v+.157*sign,.071,2.04,.08,cream)
          for(const h of [.75,2.17,2.76])s.box(u,h,v+.17*sign,w*.85,.092,.13,cream)
          s.box(u,3.16,v+.15*sign,w,.38,.21,'#383e32')
        }
      }
    }
    // Flashing cut to the sloping north boundary. Leave the unroofed
    // run of Avenue 4 between the two rows of market sheds.
    for(const d of sides){
      const left=x+d*(row===3?2.25:0),right=x+d*depth(x,d)
      const end=row===3?-32:north(x)+3
      const corners=[
        left,3.81,north(left),right,3.81,north(right),
        right,3.97,end,left,3.97,end
      ]
      const sheet=new THREE.BufferGeometry()
      sheet.setAttribute('position',new THREE.Float32BufferAttribute(corners,3))
      sheet.setIndex([0,1,2,0,2,3])
      sheet.computeVertexNormals()
      const flashing=new THREE.Mesh(sheet,new THREE.MeshLambertMaterial({color:slate,side:THREE.DoubleSide}))
      flashing.castShadow=flashing.receiveShadow=true
      s.add(flashing)
    }
  }
  // Cross roofs: Wyatt's shallow U, the tall timber central range and
  // the narrower links alongside the High.
  for(const [z,left,right,ridge] of [[-29,-edge,edge,8.68],[-9,-edge,-9,7.91],[-9,-9,edge,10.12],[22,-edge,edge,8.05]]){
    const mid=(left+right)/2,w=right-left,base=ridge-1.61
    for(const d of sides){
      s.box(mid,ridge-.8,z+d*1.5,w,.17,3.46,slate,0,0,d*.493)
      s.box(mid,base,z+d*3,w,.21,.17,oak)
      s.box(mid,5.17,z+d*3,w,.21,.23,oak)
      panes(mid,(base+5.17)/2,z+d*3,w,base-5.17,0)
      for(let u=left;u<right;u+=1.5)s.box(u,(base+5.17)/2,z+d*3,.085,base-5.17,.13,oak)
    }
    for(let u=left;u<=right;u+=5){
      s.box(u,5.19,z,.14,.12,6.18,oak)
      s.box(u,(5.19+ridge)/2,z,.1,ridge-5.19,.12,oak)
      for(const d of sides)s.beam(u,5.19,z+d*3,u,ridge-.44,z,.14,oak)
    }
    s.box(mid,ridge,z,w,.14,.18,'#776256')
  }
  // The lane between Cornmarket and the west wall was still a blind yard.
  for(const d of sides){
    const x=d*(edge-.09),start=north(x)
    s.box(x,2.2,(35+start)/2,.18,4.4,35-start,stone)
    s.block(x,(35+start)/2,.18,35-start)
  }
  s.box(-14,6.62,26,1.33,5.74,1.54,'#954f37')
  s.box(-14,9.56,26,1.62,.27,1.78,'#aa7654')
  for(const d of sides)s.cyl(-14+d*.35,10,26,.2,.26,.74,'#995835')
  s.sign('DEWER   •   LONDON   •   1839',-21,5.02,-11.84,4.39,.276,iron,cream)
  // Sawdust at the meat stalls, projecting hanging advertisements and
  // curved braces follow Taunt's 1909 view (Oxford Studies HT11025).
  for(const x of aisles.slice(1)){
    for(let i=0;i<38;i++){
      const u=x+(rand()-.5)*3.49,v=3.55+rand()*14
      s.cyl(u,.026,v,.18,.18,.011,i%2?'#c5ac80':'#ac936c',7)
    }
    for(const d of sides){
      const u=x+d*1.94,v=x===-7?7:12
      s.box(u,2.62,v,1.15,.079,.085,iron)
      s.box(u,2.21,v,1.14,.56,.077,oak)
      for(const side of sides){
        s.box(u+side*.39,2.54,v,.034,.193,.044,iron)
        s.sign(d===1?'PRIME BEEF':'OXFORD SAUSAGES',u,2.21,v+side*.045,1.13,.55,'#392923','#f3ddaf',side===1?0:pi)
      }
    }
  }
  s.box(-8.93,.68,10.64,1.17,1.25,.087,cream)
  for(let i=0;i<3;i++){
    const u=-8.93,v=10.64
    s.sign(['REAL','OXFORD','SAUSAGES'][i],u,1.08-i*.374,v+.05,1.15,.391,cream,iron)
  }
  s.block(-8.93,10.64,1.14,.1)
  // Cast-iron tie and suspended clock at the junction with New Court.
  s.box(-11,5.54,-9,.17,.16,6.2,iron)
  s.cyl(-11,4.93,-9,.038,.038,1.12,iron)
  s.cyl(-11,3.97,-9,.679,.679,.26,iron,32,pi/2)
  for(const d of sides){
    const u=-11+d*.152
    s.cyl(u,3.97,-9,.585,.585,.07,cream,32,pi/2)
    for(let i=0;i<12;i++){
      const b=i*pi/6
      s.beam(u+d*.05,3.97+Math.cos(b)*.43,-9+Math.sin(b)*.43,u+d*.05,3.97+Math.cos(b)*.539,-9+Math.sin(b)*.539,.033,iron)
    }
    for(const [y,z] of [[4.21,.21],[4.19,-.36]])s.beam(u+d*.068,3.97,-9,u+d*.068,y,-9+z*d,.046,iron)
  }

  // Market Street frontage. Use the same datum as the hall and measure
  // along the slope of the north wall instead of rotating the building.
  const slope=Math.atan(.35),stretch=1/Math.cos(slope)
  const front=site(-83*Math.sin(slope),83*Math.cos(slope)-35,411.35,276.5,-.217-slope)
  const west=aisles[0]*stretch,east=aisles[3]*stretch
  for(const x of aisles){
    const middle=x*stretch
    for(const d of sides){
      const width=depth(x,d)*stretch-1.86
      const u=middle+d*(1.86+width/2)
      front.box(u,1.84,-34.74,width,3.68,.52,stone)
      front.block(u,-34.74,width,.52)
      front.box(u,3.64,-34.94,width,.22,.28,cream)
      if(x===21)continue
      front.box(middle+d*2,2,-34.89,.57,4,.65,stone)
      front.box(middle+d*2,4,-34.89,.73,.23,.81,cream)
      front.block(middle+d*2,-34.89,.57,.65)
      // Gate leaves fold back parallel to the aisle, leaving it passable.
      const hinge=x+d*1.95
      for(let i=0;i<12;i++){
        const v=north(hinge)+.35+i*.147
        s.box(hinge,1.38,v,.04,2.7,.04,iron)
        s.cyl(hinge,2.83,v,.006,.058,.19,iron,4)
      }
      for(const h of [.32,2.44])s.box(hinge,h,north(hinge)+1.16,.068,.068,1.71,iron)
    }
  }
  front.box(east,1.82,-34.74,3.74,3.64,.52,stone)
  front.block(east,-34.74,3.74,.52)
  // Market Street. The west gable frames the gate, the others have blind arcades.
  function arch(u,y,r,z,width){
    for(let j=0;j<16;j++){
      const a=j*pi/16,b=a+pi/16
      front.beam(u+r*Math.cos(a),y+r*Math.sin(a),z,u+r*Math.cos(b),y+r*Math.sin(b),z,width,cream)
    }
  }
  for(const x of [west,west+4.95,west+9.9]){
    front.box(x,4.69,-34.72,4.95,2.35,.6,stone)
    front.box(x,3.68,-35.11,4.95,.22,.33,cream)
    front.gable(x,5.83,-34.72,.6,1.89,4.95,stone,pi/2)
    for(const d of sides){
      front.beam(x+d*2.47,5.83,-35,x,7.72,-35,.21,cream)
      const u=x+d*2.42
      front.cyl(u,1.82,-35.24,.076,.076,3.64,iron)
      for(const y of [.36,1.86,3.4])front.cyl(u,y,-35.24,.112,.112,.09,iron)
    }
    for(const i of [-1,0,1]){
      const u=x+i*1.11,h=i?1.22:1.48
      front.box(u,4.05+h/2,-35.06,.79,h,.1,'#546266')
      for(const d of sides)front.box(u+d*.47,4.05+h/2,-35.15,.17,h,.21,cream)
      for(let j=1;j<4;j++)front.box(u,4.05+h*j/4,-35.13,.79,.043,.05,cream)
      front.box(u,4.05+h/2,-35.14,.05,h,.05,cream)
      if(i)front.box(u,5.31,-35.14,1.23,.16,.26,cream)
      else{
        front.ball(u,5.53,-35.05,.4,.4,.052,'#546266')
        arch(u,5.53,.48,-35.15,.18)
        front.box(u,6.05,-35.17,.19,.33,.26,cream)
      }
      if(x!==west){
        const v=x+i*1.49
        front.box(v,1.4,-35.046,1.31,1.94,.06,'#c8b392')
        for(const d of sides)front.box(v+d*.685,1.43,-35.09,.1,2.03,.12,stone)
        arch(v,2.41,.685,-35.09,.11)
      }
    }
    front.box(x,3.98,-35.15,3.52,.15,.32,cream)
    front.cyl(x,7.79,-35,.15,.23,.31,stone)
    front.ball(x,8.04,-35,.165,.165,.165,stone)
  }
  // Ox fording the river, the carved cartouche in Fig. 12 of the
  // city heritage statement. The date flanks its upper corners.
  for(const d of sides)front.sign(d===1?'18':'97',west+d*.57,3.7,-35.32,.39,.32,stone,iron,pi)
  front.box(west,3.62,-35.3,.75,.76,.19,stone)
  front.ball(west,3.68,-35.41,.217,.105,.054,cream)
  front.ball(west+.22,3.75,-35.42,.084,.067,.057,cream)
  for(const d of sides){
    front.box(west+d*.156,3.55,-35.41,.048,.144,.079,cream)
    front.cyl(west+.22+d*.052,3.834,-35.41,.004,.021,.085,cream,5)
    for(const y of [3.39,3.46])front.beam(west,y,-35.41,west+d*.3,y-.037,-35.41,.031,cream)
  }
  // Hipped louvred head facing Market Street and the capped north wall.
  const hip=new THREE.BufferGeometry()
  hip.setAttribute('position',new THREE.Float32BufferAttribute([
    -4.5,0,-2.1, 4.5,0,-2.1, 4.5,0,2.1, -4.5,0,2.1, -2.4,1.36,0, 2.4,1.36,0
  ],3))
  hip.setIndex([0,4,5,0,5,1, 1,5,2, 2,5,4,2,4,3, 3,4,0])
  const roofHead=new THREE.Mesh(hip.toNonIndexed(),new THREE.MeshLambertMaterial({color:slate,side:THREE.DoubleSide}))
  roofHead.geometry.computeVertexNormals()
  roofHead.position.set(east,5.03,-34.56)
  roofHead.castShadow=roofHead.receiveShadow=true
  front.add(roofHead)
  for(const d of sides){
    front.box(east+d*4.37,4.32,-34.74,.22,1.66,.33,stone)
    front.beam(east+d*4,3.41,-34.79,east+d*4,4.89,-36.67,.19,oak)
  }
  for(let j=0;j<11;j++)front.box(east,3.72+j*.13,-34.89,8.59,.085,.26,oak,0,0,.46)
}
