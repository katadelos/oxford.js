import {Color} from 'three'
import {profile,course} from '../../architecture/geometry/moulding.js'
import {mouldings} from '../../architecture/nearby.js'
import {section} from '../../architecture/profiles.js'
import {sides,pi} from '../../architecture/range.js'

const bath='#c6aa7e',pale='#e4dcc7'
const shelf=profile(-.024,0,.004).projection(.134).fillet(.028).cavetto(.069,.069)
  .projection(.032).fillet(.051).weather(.197,.036).points
const cornice=profile(-.03,0,.004).projection(.127).fillet(.035).ovolo(.041,.042)
  .fillet(.045).projection(.062).cymaRecta(.092,.083).fillet(.066).weather(.282,.063).points

export function ledge(f,x,y,w,c=pale,large=false,z=0){
  course(f,new Color(c),[[x-w/2,y,z],[x+w/2,y,z]],large?cornice:shelf,{range:185})
}

export function casing(f,x,y,w,h,{colour=pale,hood=false,brackets=false,gable=false}={}){
  const r=w/2,t=y+h/2,b=y-h/2,draw=mouldings(f),dress=new Color(colour)
  section([[x-r,b],[x-r,t],[x+r,t],[x+r,b]],
    [[0,-.01],[0,.055],[.032,.055],[.056,.031],[.102,.031],[.115,.074],[.139,.074],[.139,-.008]],
    (...p)=>draw(dress,...p))
  if(hood||gable)ledge(f,x,t+.129,w+.52,colour)
  if(gable){
    const span=Math.min(w+.42,2.23),rise=span*.213
    f.gable(x,t+.284,.091,.202,rise,span,colour,pi/2)
    section([[x-span/2,t+.283],[x,t+.283+rise],[x+span/2,t+.283]],
      [[0,.18],[0,.219],[.047,.219],[.088,.265],[.119,.265],[.119,-.01]],(...p)=>draw(dress,...p))
  }
  if(!brackets)return
  ledge(f,x,b-.179,w+.52,colour)
  for(const k of sides){
    const u=x+k*(r-.048)
    f.box(u,b-.256,.067,.13,.16,.162,colour)
    f.cyl(u,b-.271,.145,.073,.073,.154,colour,10,pi/2)
    if(hood||gable){
      const v=x+k*(r+.103)
      f.box(v,t-.015,.078,.128,.273,.132,colour)
      f.cyl(v,t+.067,.139,.082,.082,.156,colour,10,pi/2)
    }
  }
}

// Google Street View, March/July 2026, both corners of King Edward St.
// Stock brick with Bath stone bands, alternating quoins, consoles and
// narrower centre pediments over triplets. Finishes and stone colour inferred.
export function codd(f,{bays,wide=0,ends=[],parapet}){
  const w=f.w
  for(const y of [3.789,7.318,10.38,13.242])ledge(f,0,y,w+.09,bath,y>13)
  f.box(0,13.831,-.071,w,.656,.317,parapet)
  ledge(f,0,14.105,w+.112,bath)
  const n=Math.round(w/.337)
  for(let i=0;i<n;i++)f.box(w*((i+.5)/n-.5),13.147,.091,.127,.211,.219,bath)
  for(const k of ends)for(let i=0;i<23;i++){
    const a=i%2?.342:.526
    f.box(k*(w-a)/2,4.153+i*.394,.031,a,.364,.108,bath)
  }
  for(let j=0;j<3;j++){
    const group=j<wide,count=group?1:bays
    const y=[5.52,8.921,11.896][j],height=[2.084,1.934,1.542][j]
    const width=group?(wide===1?3.876:3.114):Math.min(1.308,w/bays-.986)
    for(let i=0;i<count;i++){
      const x=w*((i+.5)/count-.5),stage=['first','second','attic'][j]
      const id=group?stage:stage+'-'+(i+1)
      if(group){
        // Centre sash and narrower flanking lights have their own reveals.
        const side=(width-1.32-.32)/2
        for(const k of [-1,0,1]){
          const u=x+k*(width-side)/2
          f.opening({id:id+(k<0?'-left':k?'-right':''),kind:'sash',x:u,y,width:k?side:1.32,
            height,lights:k?1:2,rows:2})
          if(k)f.box(x+k*.74,y,.041,.159,height,.134,bath)
        }
      }else f.opening({id,kind:'sash',x,y,width,height,lights:2,rows:2})
      casing(f,x,y,width,height,{colour:bath,brackets:true,gable:!j,hood:j===1})
    }
  }
}

export function coddEntry(f,paint,name){
  f.door({id:'shop-door',x:0,width:1.761,height:2.355,sill:.1,paint,
    paired:true,kind:'glazed',fanlight:'square',fanHeight:.54})
  f.sign(name,0,3.373,.427,f.w,.612,paint,'#ead29c')
  for(const k of sides){
    const x=k*(f.w/2-.246)
    f.box(x,1.39,.116,.472,3.87,.496,bath)
    f.box(x,.163,.15,.55,.322,.524,bath)
    f.box(x,2.975,.15,.582,.219,.576,bath)
    for(const u of [-.129,0,.129])f.cyl(x+u,1.526,.359,.043,.043,2.383,bath,8)
    for(const u of [-.164,.164])f.cyl(x+u,2.943,.461,.101,.101,.116,bath,10,0,pi/2)
  }
  ledge(f,0,3.644,f.w+.04,paint,false,.374)
}

// Iron shop cresting, visible against the light wall in Bellamy's 1900
// plate. Decouple its fine scrolls from the structural sash joinery.
export function crest(f,width,x=0,z=.607){
  const draw=mouldings(f,85),paint=new Color('#342f28'),n=Math.round(width/.286)
  f.box(x,3.845,z,width,.031,.04,'#352e26')
  for(let j=0;j<n;j++){
    const u=x+width*((j+.5)/n-.5)
    const leaf=[[u-.112,3.777],[u,3.891],[u+.112,3.777]]
    section(leaf,[[0,z],[.021,z]],(...p)=>draw(paint,...p))
    draw(paint,[u-.016,3.697,z],[u+.016,3.697,z],[u+.015,3.935,z],[u-.015,3.935,z])
    draw(paint,[u-.045,3.935,z],[u+.045,3.935,z],[u,4.024,z])
  }
}
