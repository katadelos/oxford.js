const top=.77,steps=24,rise=.16,floor=top-steps*rise
const head=166.1,tread=.3,foot=head+steps*tread,width=2.4,centre=12.84
const inner=centre-width/2,outer=centre+width/2,end=foot+width
export function stairHeight(u,v){
  if(u>=inner&&u<=outer&&v>=head&&v<=end)
    return top-rise*Math.min(steps,1+Math.floor((v-head)/tread))
}

export {top,steps,rise,floor,head,tread,foot,width,centre,inner,outer,end}
