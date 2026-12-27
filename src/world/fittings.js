import {spatialIndex} from '../core/spatial.js'

// Read the same four affine columns on either layout. Only members
// reaching the street or a walkable deck enter the physical survey.
export function fittingSurvey(heightAt,deck){
  let rows=new Float64Array(7*4096),used=0
  function measure({values:v,column,start},count,fixed,round){
    let lastX,lastZ,ground,floor
    for(let i=0;i<count;i++){
      const right=start(i),up=right+column,forward=up+column,origin=forward+column
      if(Math.abs(v[up])+Math.abs(v[up+2])>.001)continue
      // Reject the smallest pins before looking up their street. The
      // sum of the projected components bounds the length from above.
      if(Math.abs(v[right])+Math.abs(v[right+2])<.044&&Math.abs(v[forward])+Math.abs(v[forward+2])<.044)continue
      const x=v[origin],z=v[origin+2],h=Math.abs(v[up+1])*.5
      if(!fixed&&(v[origin+1]+h< -3||v[origin+1]-h>5))continue
      const centre=v[origin+1]
      if(x!==lastX||z!==lastZ){
        lastX=x;lastZ=z
        ground=heightAt(x,z)
        floor=undefined
      }
      const raw=centre-(fixed?ground:0)
      if(raw+h< -3||raw-h>5)continue
      floor??=deck(x,z,ground)
      const y=raw+ground-floor
      if(y+h<.22||y-h>(fixed?3.5:1.94))continue
      const u=Math.hypot(v[right],v[right+2]),a=Math.hypot(v[forward],v[forward+2])
      if(!u||!a||Math.max(u,a)<.045)continue
      const c=v[right]/u,s=-v[right+2]/u,w=round?u:u/2,d=round?u:a/2
      // A horizontal beam can clear the street at its middle and foul
      // the rising pavement at either end. Check across the whole span.
      if(y-h>1.94){
        const n=Math.ceil(Math.max(w,d))
        if(n<2)continue
        let low=false
        for(let j=0;j<=n;j++){
          const t=2*j/n-1,a=w>d?t*w:0,b=w>d?0:t*d
          if(centre-h-deck(x+c*a+s*b,z-s*a+c*b)<1.94){low=true;break}
        }
        if(!low)continue
      }
      // A projecting sill limits shoulders but cannot stop a paving slab
      // or hide a narrower plinth which meets the ground.
      const raised=y-h>.15
      if(used===rows.length){
        const next=new Float64Array(used*2)
        next.set(rows)
        rows=next
      }
      rows[used++]=x;rows[used++]=z;rows[used++]=c;rows[used++]=s
      rows[used++]=w;rows[used++]=d;rows[used++]=+raised
    }
  }
  return {measure,finish:()=>rows.subarray(0,used)}
}

export function fittingMask(rows){
  const parts=spatialIndex(3),mask=new Uint8Array(Math.ceil(rows.length/56))
  for(let i=0,id=0;i<rows.length;i+=7,id++){
    const x=rows[i],z=rows[i+1],c=rows[i+2],s=rows[i+3],w=rows[i+4],d=rows[i+5],raised=rows[i+6]
    const nearby=parts.at(x,z)
    let contained=false
    if(nearby)for(let j=0;j<nearby.length;j++){
      const k=nearby[j],l=rows[k+2],t=rows[k+3]
      if(!raised&&rows[k+6])continue
      const dx=x-rows[k],dz=z-rows[k+1],cos=Math.abs(l*c+t*s),sin=Math.abs(l*s-t*c)
      if(Math.abs(l*dx-t*dz)+w*cos+d*sin<=rows[k+4]+.003&&
         Math.abs(t*dx+l*dz)+w*sin+d*cos<=rows[k+5]+.003){contained=true;break}
    }
    if(contained)continue
    const r=Math.abs(c*w)+Math.abs(s*d),b=Math.abs(s*w)+Math.abs(c*d)
    parts.add(i,x-r,z-b,x+r,z+b)
    mask[id>>3]|=1<<(id&7)
  }
  return mask
}

// Compact in place, keeping the original order of the surviving rows.
export function applyFittings(rows,mask){
  if(mask.length!==Math.ceil(rows.length/56))throw Error('Invalid street fitting mask')
  let end=0
  for(let i=0,id=0;i<rows.length;i+=7,id++){
    if(!(mask[id>>3]&(1<<(id&7))))continue
    if(i!==end)for(let j=0;j<7;j++)rows[end+j]=rows[i+j]
    end+=7
  }
  return rows.subarray(0,end)
}
