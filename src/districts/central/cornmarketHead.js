import {run,face,pitch,stack,arch,pi,sides,slate,iron,brick,cream,stone,gilt} from '../../architecture/range.js'
import {block,elevation,cased,opening,sash} from './cornmarket.js'
import {material} from '../../architecture/materials.js'

const wine='#622b33',green='#233f36',blue='#243748',brown='#593725'
// Before the bank. Oxford History, Cornmarket west 33–37,
// directory tables and caption to HE CC75/00147. Wilkins's 1907
// rebuild at 36 has three plaster gables and two shops. Rudge-Whitworth
// at 36A is listed from 1911. Paintwork and displays inferred.
const plots=[
  [[251.69,113.14],13.16,9.74,'EDWIN SAUNDERS  •  SPECTACLE MAKER','optician',blue],
  [[253.62,119.43],13.28,9.74,'THOMAS GRUBB  •  CORN MERCHANT','corn',green],
  [[255.87,126.73],14.19,10.1,'ALDEN & CO.  •  BOOKSELLERS','books',wine],
  [[259.04,137.06],13.1,9.35,'NORTHGATE TAVERN','pub',brown],
  [[261.09,143.73],15.12,12.735,'UNDERHILL  •  GROCERS','tea',green]
]
export const headIds=plots.map((_,i)=>'cornmarket/'+(33+i))
export function cornmarketHead(only){
  for(const [i,[south,depth,h,name,trade,tint]] of plots.entries()){
    const id=headIds[i],number=i+33
    if(only&&id!==only)continue
    const north=i?plots[i-1][0]:[249.64,106.46]
    const last=number===37,alden=number===35,tavern=number===36,rise=alden?2.53:2.76
    const f=block(run(...south,...north),id,h,depth,last||tavern?brick:stone,
      'west '+number+', 1911 directory and HE CC75/00147 caption',
      {role:last||tavern?'brick':'ashlar',ends:last?[-1]:!i?[1]:[],roof:{rise}})
    const {box,w}=f
    const end=tavern?material('render',cream):stone
    pitch(f,0,h,-depth/2,w,depth,rise,slate,end)
    if(tavern){
      f.shop({id:f.key('shop'),x:-w/4,width:w/2,name,trade,tint,entry:-1})
      f.shop({id:f.key('shop'),x:w/4,width:w/2,name:'RUDGE-WHITWORTH',trade:'cycles',tint:blue,entry:1})
      roadster(f,w/4-.592)
      f.sign('OXFORD BREWERY LTD.',-w*.248,6.647,.413,4.162,.319,brown,gilt)
      for(const k of sides){
        opening(f,k*w*.248,5.12,2.42,2.316,3,1,stone)
        for(const x of [-1.47,1.47])box(k*w*.248+x,5.159,.088,.217,2.71,.286,stone)
      }
      const plaster=elevation(f.model,'upper',face(f,0,.16),{base:6.6,top:9.53,wall:end,skin:true})
      box(0,6.621,.146,w,.186,.43,stone)
      for(const j of [-1,0,1]){
        const x=j*w/3
        f.gable(x,9.53,-1.46,3.37,2.158,w/3,end,pi/2)
        for(const k of sides){
          box(x+k*w/12,10.609,-1.39,Math.hypot(w/6,2.158)+.23,.139,3.57,slate,0,-k*Math.atan2(2.158,w/6))
          box(x+k*.725,10.003,.266,.099,.982,.095,stone)
          box(x+k*w/6,8.168,.22,.084,2.924,.139,iron)
        }
        box(x,10.531,.265,.123,1.938,.114,stone)
        opening(plaster,x,8.32,2.58,1.507,5,1,stone)
        for(const k of sides)box(x+k*.887,7.226,.221,.139,.472,.284,stone)
      }
    }else f.shop({id:f.key('shop'),width:w,name,trade,tint,entry:1,awning:number===34})
    if(alden){
      // The Venetian window, asymmetrical outer sash and paired dormers.
      sash(f,-w*.32,5.31,1.07,2.31)
      sash(f,-w*.32,8.44,1.13,1.64)
      sash(f,w*.179,8.44,1.42,1.64)
      const u=w*.156
      f.opening({id:'venetian',kind:'fan',x:u,y:5.47,width:1.34,height:2.51,lights:3,rows:4})
      for(const k of sides)sash(f,u+k*1.163,5.18,.64,1.79,1)
      arch(f,u,6.055,.759,.739,.136,.128,stone)
      for(const k of sides){
        box(k*1.73,h+.714,-1.56,1.73,1.5,3.22,cream)
        const dormer=cased(f.model,'dormer-'+k,face(f,k*1.73,.058),{width:1.73,base:h,top:h+1.5})
        sash(dormer,0,h+.739,1.29,1.036,2)
        box(k*1.73,h+1.54,-1.56,1.87,.14,3.44,slate)
      }
    }else if(last){
      // c.1860 brick return at St Michael's Street; the projecting cast
      // iron lamp is recorded by Oxford History at No. 37 from c.1895.
      const side=f.left
      for(const y of [3.74,6.64,9.6,12.62]){
        box(0,y,.091,w+.07,.167,.354,stone)
        side.box(0,y,.091,depth,.167,.354,stone)
      }
      for(const y of [5.203,8.15,11.14]){
        for(const j of [-1,0,1]){
          sash(f,j*2.015,y,1.173,1.846)
          if(y<6)arch(f,j*2.015,6.173,.743,.614,.224,.119,cream)
        }
        for(const j of [-5.52,-2.89,.22,4.526])sash(side,j,y,1.06,1.74)
      }
      side.shop({id:side.key('shop'),width:depth,name:'UNDERHILL  •  TEAS & PROVISIONS',trade:'tea',tint:green})
      box(-w/2+.11,6.847,1.019,.089,.102,2.163,iron)
      box(-w/2+.11,6.418,.926,.075,.081,1.916,iron,0,0,-.461)
      f.cyl(-w/2+.11,6.461,1.987,.328,.194,.563,cream,6)
      f.cyl(-w/2+.11,6.864,1.987,.073,.411,.255,iron,6)
    }else if(!tavern){
      const n=2
      for(let i=0;i<n;i++)for(const y of [5.107,8.072])sash(f,((i+.5)/n-.5)*w,y,1.367,y<6?1.964:1.462)
    }
    if(number===33){
      const side=f.right
      for(const u of [-4.829,-1.609,1.609,4.829])for(const y of [1.691,5.16,8.142])sash(side,u,y,y<2?2.22:1.405,1.922)
      side.box(0,3.182,.184,depth,.618,.446,blue)
      side.sign('EDWIN SAUNDERS',0,3.19,.426,5.17,.51,blue,gilt)
    }
    stack(f,w*.32,h+rise-.06,-depth*.52,3,brick)
  }
}

export function roadster(f,u){
  // HE CC72/02293, caption at Oxford History 36. A roadster
  // displayed broadside to the glass above the stall board.
  for(const k of sides){
    for(let i=0;i<20;i++){
      const a=i*Math.PI/10
      f.box(u+k*.567+.367*Math.cos(a),1.046+.367*Math.sin(a),.401,.124,.039,.042,iron,0,a+Math.PI/2)
      if(i<10)f.box(u+k*.567,1.046,.388,.701,.011,.014,stone,0,a)
    }
  }
  for(const [x,y,X,Y] of [[-.567,1.046,-.228,1.657],[-.567,1.046,0,1.046],[0,1.046,-.276,1.815],
    [0,1.046,.411,1.625],[-.228,1.657,.411,1.625],[.567,1.046,.345,1.904]]){
    f.box(u+(x+X)/2,(y+Y)/2,.444,Math.hypot(X-x,Y-y),.048,.04,green,0,Math.atan2(Y-y,X-x))
  }
  f.box(u-.317,1.814,.444,.29,.076,.122,brown)
  f.box(u+.453,1.904,.444,.252,.045,.131,cream)
  f.cyl(u,1.046,.498,.114,.114,.065,gilt,12,0,pi/2)
}
