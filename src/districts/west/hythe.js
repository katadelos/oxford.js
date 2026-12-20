import {placed} from '../../core/placement.js'
import {masonry} from '../../architecture/materials.js'

// OS plot boundaries, Curthoys (Oxoniensia 82), Oxford Heritage Walks 4,
// and the Oxford Canal Heritage Trail. Lost cottages use inferred sash
// spacing. The Nag's Head addressed Fisher Row before its rebuilding.
export function hythe(s){
  const red='#a56248',buff='#c4a477',chalk='#e0d7bd',iron='#343637',glass='#334146',slate='#555456',gold='#eed399'
  function row(x,z,X,Z,widths,d,h,c,pub='',side=false){
    const a=Math.atan2(z-Z,X-x),l=Math.hypot(X-x,Z-z)
    let left=0
    for(const [i,size] of widths.entries()){
      const w=size*l/widths.reduce((a,b)=>a+b),u=(left+w/2)/l
      left+=w
      const m=x+(X-x)*u,n=z+(Z-z)*u,f=placed(s.level(m,n),m,n,a,0)
      const H=h+(widths.length>4?.19*(i%3):0),r=d*.31,depth=d+(i%3===1?.74:0)
      const body=c||[red,'#ab7156','#9b5d44','#beba9f','#af7455'][i%5]
      const name=i===widths.length-1?pub:'',paint=name?'#374738':['#413f32','#4b3731','#344740','#343539'][i%4]
      masonry(f,0,H/2-.49,-depth/2,w,H+.98,depth,body,0,body===chalk?'ashlar':'brick')
      f.block(0,-depth/2,w,depth)
      f.gable(0,H,-depth/2,w,r,depth,body)
      for(const k of [-1,1]){
        f.box(0,H+r/2,-depth/2+k*depth/4,w+.04,.137,Math.hypot(depth/2,r)+.21,slate,0,0,k*Math.atan2(2*r,depth))
        f.box(0,H-.095,(k-1)*depth/2,w,.17,.37,iron)
      }
      f.box(0,H+r,-depth/2,w+.08,.15,.29,'#765844')
      const stack=w*.5-.49
      f.box(stack,H+r+.12,-depth/2,.81,2.19,1.26,red)
      f.box(stack,H+r+1.13,-depth/2,.92,.18,1.43,buff)
      for(let k=-1;k<=1;k++)f.cyl(stack,H+r+1.49,-depth/2+k*.41,.135,.152,.59,'#a05f43',9)
      function front(p,L,bays,title,back=false){
        const floors=H>7.8?3:2,step=L/bays
        p.box(0,.29,.031,L,.64,.17,title?paint:'#887a6b')
        for(let j=0;j<bays;j++){
          const q=(j+.5)*step-L/2
          for(let t=0;t<floors;t++){
            const y=H*(t+.53)/floors
            if(!t&&j===(title?1:i%2?0:bays-1)){
              p.box(q,1.24,.067,1.16,2.48,.19,paint)
              p.box(q,2.29,.17,.92,.27,.05,glass)
              p.box(q,2.57,.17,1.42,.134,.38,chalk)
              if(!back)for(const k of [-1,1]){
                p.box(q+k*.604,1.21,.128,.093,2.45,.15,buff)
                for(const Y of [.61,1.59])p.box(q+k*.236,Y,.176,.36,.75,.054,'#584738')
              }
              continue
            }
            const b=Math.min(step*.66,title?1.82:1.24),v=t===2?1.19:1.66
            p.box(q,y,.067,b,v,.16,glass)
            for(const k of [-1,1]){
              p.box(q+k*b/2,y,.159,.071,v,.062,chalk)
              p.box(q,y+k*v/2,.126,b+.23,.134,.284,k<0?chalk:buff)
              if(!back)p.box(q+k*b/6,y,.163,.03,v,.05,chalk)
            }
            p.box(q,y,.173,b,.074,.05,chalk)
            if(!back)for(const k of [-1,1])p.box(q,y+k*v*.25,.155,b,.029,.05,chalk)
          }
          if(title)p.box(q-step/2,1.48,.149,.22,2.96,.32,paint)
        }
        if(title){
          p.sign(title,0,3.04,.26,L,.71,paint,gold)
          p.box(0,3.44,.17,L+.15,.097,.64,buff)
          p.box(-L*.34,4.16,.93,.08,.1,1.88,iron)
          for(const k of [-1,1])p.sign(title,-L*.34+.05*k,3.65,1.32,1.1,.88,paint,gold,k*Math.PI/2)
        }
        if(H>8)p.box(0,H/3,.061,L,.158,.224,buff)
      }
      front(f,w,w>7?3:2,side?'':name)
      front(placed(f,0,-depth,Math.PI,0),w,2,'',true)
      if(i===0||name){
        const k=side?-1:name?1:-1
        front(placed(f,k*w/2,-depth/2,k*Math.PI/2,0),depth,3,side?name:'')
      }
      f.cyl(-w/2+.093,H/2,.158,.051,.051,H,iron,6)
    }
  }
  // North pavement, interrupted by the depot access.
  row(-334,196,-278,180,[9,5,5,4,5,5,5,5,4,5,4],9.46,8.36)
  row(-278,180,-251,172,[5,5,5,6,6],10.32,6.58,red)
  row(-251,172,-230,165,[8,7,6],12,9.35,buff)
  row(-220,162,-192,153,[6,5,5,9],9.28,8.81,red,'RUNNING HORSES')
  // South side faces north, ending at the railway hotel garden.
  row(-183,167,-194,170.6,[11],10.49,6.31,chalk,'NAG’S HEAD',true)
  row(-202,174,-245,187,[7,6,7,5,6,6,6],9.12,7.93)
  row(-245,187,-301,203,[7,5,6,5,7,7,5,6,7],8.73,6.23)
  row(-301,203,-329,211,[7,7,6,8],8.13,8.49,red)
  // Upper Fisher Row. Front towards the stream, rear towards the coal yard.
  row(-208,141,-231,119,[4,4,4,4,4,4,4],8.71,5.63,red)
  row(-231,119,-259,99,[4,5,4,5,5,4,4],8.34,5.81)
  row(-260,98,-280,85,[6,4,6,6],7.46,6.24,buff)
  row(-281,84,-295,75,[6,7],6.22,5.94,red)
  row(-315,59,-345,37,[7,6,6,6,6],6.61,5.59,red)
}
