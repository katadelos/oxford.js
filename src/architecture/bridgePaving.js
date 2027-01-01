import {Color} from 'three'
import {mouldings} from './nearby.js'
import {flags,layPaving} from '../survey/flagstones.js'

// Continue the street section over a separate deck. Each run ends at a
// change of direction in the parapet. Let the flags fan out at a refuge
// while the edging and the three short channel stones keep their course.
export function bridgePaving(f,{joints,kerb,edge,road,walk,offset}){
  const pt=(x,z,y)=>[x,y,offset?offset(x,z):z]
  const stones=[],draw=mouldings(f,640),fill=new Color('#908673')
  for(let i=1;i<joints.length;i++){
    const start=joints[i-1],end=joints[i],n=Math.max(1,Math.round((end-start)/1.14))
    const station=j=>start+(end-start)*Math.min(n,Math.max(0,j))/n
    const rows=Math.max(1,Math.round(((edge(start)+edge(end))/2-kerb-.19)/.86))
    for(const k of [-1,1]){
      function flag(j,r,tint){
        const stagger=r>0&&r%2===0?.5:0
        const a=station(j-stagger),b=station(j+1-stagger)
        const point=(x,s)=>{
          const z=kerb+(s ? .19+(s-1)*(edge(x)-kerb-.19)/rows : 0)
          return pt(x,k*z,walk(x,z))
        }
        const l=k>0?a:b,h=k>0?b:a
        stones.push(...point(l,r),...point(h,r),...point(h,r+1),...point(l,r+1),tint)
      }
      for(let j=0;j<n;j++){
        const a=station(j),b=station(j+1)
        flag(j,0,flags.length)
        for(let r=1;r<=rows;r++)flag(j,r,(3*j+2*r+k+i)%flags.length)
        // The joint is sunk into a continuous riser on both exposed faces.
        const side=(x,z,y)=>pt(x,k*z,y)
        for(const at of [()=>kerb,edge]){
          const u=at(a),v=at(b)
          draw(fill,side(a,u,road(a,u)-.19),side(b,v,road(b,v)-.19),
            side(b,v,walk(b,v)-.016),side(a,u,walk(a,u)-.016))
        }
        for(let p=0;p<3;p++){
          const u=a+(b-a)*p/3,v=a+(b-a)*(p+1)/3
          const l=k>0?u:v,h=k>0?v:u
          const lip=(x,w)=>side(x,kerb-w,road(x,kerb-w)+(w ? .013 : .009))
          stones.push(...lip(l,.218),...lip(h,.218),...lip(h,0),...lip(l,0),flags.length+1)
        }
      }
      for(let r=2;r<=rows;r+=2)flag(n,r,(2*r+i)%flags.length)
    }
  }
  layPaving(f,stones)
}
