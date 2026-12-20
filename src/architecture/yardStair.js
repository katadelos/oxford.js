import {iron,stone} from './range.js'

// The landing is centred on the upper doorway. The flight rises from
// the left, parallel to the elevation. Only the ground route is walkable.
export function yardStair(f,{id,x,sill,width=1.42,landing=1.94,paint}){
  const n=Math.ceil(sill/.18),step=sill/n,going=.29
  const head=x-landing/2,foot=head-going*(n-1),end=x+landing/2
  const z=.09+width/2
  f.part(id,{kind:'stair',x:(foot+end)/2,y:sill/2,width:end-foot,height:sill,depth:width})
  f.obstacle((foot+end)/2,z,end-foot,width)
  for(let j=0;j<n-1;j++)
    f.box(foot+(j+.5)*going,(j+1)*step-.052,z,going+.026,.104,width,paint)
  // Cross-joists bear on the two rails between the landing posts.
  // Leave the brace off the wall side, clear of the lower windows.
  f.box(x,sill-.056,z,landing,.112,width,paint)
  for(const u of [head,x,end])f.box(u,sill-.179,z,.124,.14,width,paint)
  for(const side of [.14,width+.04]){
    f.beam(foot,-.1,side,head,sill-.21,side,.19,paint)
    f.beam(foot,1,side,head,sill+1,side,.099,paint)
    f.beam(foot,.52,side,head,sill+.52,side,.069,paint)
    f.box(x,sill-.33,side,landing,.17,.14,paint)
    for(let j=0;j<3;j++){
      const a=j/3
      f.box(foot+(head-foot)*a,.47+sill*a,side,.098,1.17,.098,paint)
    }
    for(const u of [head,end]){
      f.box(u,sill/2+.57,side,.147,sill+1.04,.147,paint)
      f.box(u,-.16,side,.27,.56,.254,stone)
      f.box(u,sill+1.108,side,.184,.054,.184,paint)
      f.box(u,sill-.323,side,.171,.258,.169,iron)
    }
  }
  f.beam(head,.35,width+.04,end,sill-.31,width+.04,.13,paint)
  for(const u of [head,end]){
    f.beam(u,sill-.93,.14,u,sill-.24,z,.105,paint)
    f.beam(u,sill-.93,width+.04,u,sill-.24,z,.105,paint)
    for(const y of [sill-.36,sill-.273])f.cyl(u,y,width+.135,.025,.025,.043,iron,6,0,Math.PI/2)
  }
  for(const h of [.52,1]){
    f.box(x,sill+h,width+.04,landing,.094,.1,paint)
    f.box(end,sill+h,z,.1,.094,width,paint)
  }
}
