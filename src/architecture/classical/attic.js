// The pier axes carry through a continuous coping with raised individual
// caps. End stations can differ from the regular interior divisions.
export function panelledAttic(f,{id='attic',stations,base,top,stone,trim,depth=.57,
    width=.85,cap=.14,lift=.19,projection=.092}){
  const h=top-base-cap
  if(!(h>.3&&cap>0&&depth>projection&&projection>0&&stations.length>1))
    throw Error('Invalid attic dimensions')
  const edge=width/2
  for(const [i,x] of stations.entries()){
    f.part(id+'-pier-'+(i+1),{kind:'pier',x,y:(base+top+lift)/2,width,height:top+lift-base,projection})
    f.box(x,base+(h+lift)/2,(projection-depth)/2,width,h+lift,depth+projection,stone)
    f.box(x,top+lift-cap/2,(projection-depth)/2,width+.14,cap,depth+projection+.18,trim)
    if(!i)continue
    const mid=(stations[i-1]+x)/2,w=x-stations[i-1]-2*edge
    if(w<=.14)throw Error('Attic panels need clear space between piers')
    f.box(mid,base+h/2,-depth/2-.04,w,h,depth-.08,stone)
    for(const y of [base+.053,top-cap-.053])f.box(mid,y,-.043,w,.106,.138,trim)
    f.box(mid,top-cap/2,-depth/2,w,cap,depth+.13,trim)
  }
}
