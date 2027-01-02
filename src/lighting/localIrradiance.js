// Runs on the live packed district, including streamed interior batches.
// A quarter-metre survey spans 32 × 32 × 16 m. The inner 24 × 24 × 12 m
// is published. Keep four metres of input beyond each horizontal edge
// and above the roof so a moving survey shares its important occluders.
export function irradianceWorker(){
  const n=128,plane=n*n,count=plane*64
  const cells=new Uint32Array(count),sky=new Uint32Array(count),beam=new Float32Array(count)
  const byte=x=>Math.min(255,Math.max(0,x+.5))|0
  const paint=(r,g,b)=>byte(r*255)|byte(g*255)<<8|byte(b*255)<<16
  function paintCell(i,rgb,a){
    if(a>cells[i]>>>24)cells[i]=rgb|a<<24
  }

  // A shelf can be thinner than a transport cell but still obstruct the
  // whole upper aperture at a point on the wall behind it. For the lower
  // nine metres test twice across and three times vertically per cell.
  // One byte covers half a metre with a shared bit at each end for PCF.
  const area=96*96,detail=new Uint8Array(4*area*18),columns=new Uint32Array(detail.buffer)
  function obstruct(x,y,z){
    if(x<32||x>=224||z<32||z>=224||y<0||y>=108)return
    const i=4*((y/6|0)*area+(z>>1)*96+(x>>1)-16*97)+2*(z&1)+(x&1)
    const bit=y%6+1
    detail[i]|=1<<bit
    if(bit===1&&y>=6)detail[i-4*area]|=128
    if(bit===6&&y<102)detail[i+4*area]|=1
  }
  function packDetail(words){
    // Three vacant 48² tiles. Store the four quadrants of each full
    // plane on consecutive slices; leave the ray steps and plates intact.
    for(let y=0;y<18;y++)for(let j=0;j<96;j++)for(let x=0;x<96;x+=48){
      const layer=(y%6)*4+(j>=48?2:0)+(x>=48?1:0)
      const out=layer*sheet+(192+(y>=6?48:0)+j%48)*288+192+(y<6||y>=12?48:0)
      const i=y*area+j*96+x
      words.set(columns.subarray(i,i+48),out)
    }
  }

  // Convert static batches to world coordinates once, even across
  // several survey moves. The shared colour column is linear already.
  function unpack({matrix:m,positions,indices,poses,stride,colours,palette,uniform,scale,diameter,cylinder,sphere,finishes,plate}){
    function transform(row,i,x,y,z,s,point){
      row[i]=s*(m[0]*x+m[4]*y+m[8]*z)+(point?m[12]:0)
      row[i+1]=s*(m[1]*x+m[5]*y+m[9]*z)+(point?m[13]:0)
      row[i+2]=s*(m[2]*x+m[6]*y+m[10]*z)+(point?m[14]:0)
    }
    if(indices){
      for(let i=0;i<positions.length;i+=3)
        transform(positions,i,positions[i],positions[i+1],positions[i+2],1,true)
      if(plate)return {plates:plateEdges(positions,indices)}
      // Project onto the plane with greatest area. Thin valley sheets
      // stay closed without filling the clear slots beside them.
      const a=[0,0,0],b=[0,0,0],c=[0,0,0],normal=[0,0,0]
      const projected=new Float32Array(indices.length/3*11),tint=uniform&&paint(...uniform)
      let used=0
      for(let k=0;k<indices.length;k+=3){
        const firstVertex=indices[k]*3,next=indices[k+1]*3,lastVertex=indices[k+2]*3
        a[0]=positions[firstVertex]*4
        a[1]=positions[firstVertex+1]*4
        a[2]=positions[firstVertex+2]*4
        for(let j=0;j<3;j++){
          b[j]=4*(positions[next+j]-positions[firstVertex+j])
          c[j]=4*(positions[lastVertex+j]-positions[firstVertex+j])
        }
        for(let j=0;j<3;j++){
          const u=(j+1)%3,v=(j+2)%3
          normal[j]=b[u]*c[v]-b[v]*c[u]
        }
        let w=0
        for(let j=1;j<3;j++)if(Math.abs(normal[j])>Math.abs(normal[w]))w=j
        if(Math.abs(normal[w])<.05)continue
        const u=(w+1)%3,v=(w+2)%3
        for(const p of [a,b,c]){
          projected[used++]=p[u];projected[used++]=p[v];projected[used++]=p[w]
        }
        projected[used++]=w
        const rgb=palette||colours,offset=palette?3*colours[indices[k]]:firstVertex
        projected[used++]=tint??paint(rgb[offset]*scale,rgb[offset+1]*scale,rgb[offset+2]*scale)
      }
      return {triangles:projected.slice(0,used)}
    }
    const solids=new Float32Array(poses.length/stride*15)
    let k=0
    for(let i=0,id=0;i<poses.length;i+=stride,id++){
      const code=finishes?.[id]
      if((code&56)!==56&&((code&7)===4||(code&56)===32))continue
      for(let j=0;j<4;j++){
        const at=i+j*stride/4
        const size=j===3||j===1&&!sphere?1:diameter
        transform(solids,k+3*j,poses[at],poses[at+1],poses[at+2],size,j===3)
      }
      const a=solids[k]**2+solids[k+1]**2+solids[k+2]**2
      const b=solids[k+3]**2+solids[k+4]**2+solids[k+5]**2
      const c=solids[k+6]**2+solids[k+7]**2+solids[k+8]**2
      if(Math.max(a*b,a*c,b*c)<.004**2)continue
      for(let j=0;j<3;j++)solids[k+12+j]=colours[3*id+j]*scale
      k+=15
    }
    return {solids:k===solids.length?solids:solids.slice(0,k),cylinder,sphere}
  }

  // Transparent faces never block skylight. Record the bottom edge and
  // head of each shop plate separately, omitting the small bottle facets
  // carried in the same batch. Each splayed cheek has its own normal.
  const glazing=new Uint32Array(96*96)
  function plateEdges(p,indices){
    const edges=[]
    for(let k=0;k<indices.length;k+=3){
      for(let j=0;j<3;j++){
        const a=3*indices[k+j],b=3*indices[k+(j+1)%3],c=3*indices[k+(j+2)%3]
        if(Math.abs(p[a+1]-p[b+1])>.01||p[c+1]-p[a+1]<.38)continue
        edges.push(p[a],p[a+2],p[b],p[b+2],p[a+1],p[c+1])
      }
    }
    return new Float32Array(edges)
  }
  function plateSurvey(edges,x0,y0,z0){
    for(let k=0;k<edges.length;k+=6){
      const x=edges[k]-x0,z=edges[k+1]-z0,u=edges[k+2]-x0,v=edges[k+3]-z0
      const w=Math.hypot(u-x,v-z)
      if(w<.075)continue
      const nx=(z-v)/w,nz=(u-x)/w
      const sill=byte((edges[k+4]-y0)*255/12),head=byte((edges[k+5]-y0)*255/12)
      if(head<=sill)continue
      const packed=byte(128+127*nx)|byte(128+127*nz)<<8|sill<<16|head<<24
      const left=Math.max(0,Math.floor(4*Math.min(x,u))-3),right=Math.min(96,4*Math.max(x,u)+3)
      const first=Math.max(0,Math.floor(4*Math.min(z,v))-3),last=Math.min(96,4*Math.max(z,v)+3)
      for(let j=first;j<last;j++)for(let i=left;i<right;i++){
        const a=(i+.5)*.25-x,b=(j+.5)*.25-z
        const along=a*nz-b*nx,depth=-a*nx-b*nz
        // The previous view's depth belongs to the opaque stock. Include
        // the half metre behind each sheet but leave passers-by in front.
        if(along>=-.06&&along<=w+.06&&depth>=-.12&&depth<=.56)glazing[96*j+i]=packed
      }
    }
  }
  function measure({solids,triangles,cylinder,sphere,plates},{x,y,z}){
    const x0=x-16,y0=y-3,z0=z-16
    if(plates)return plateSurvey(plates,x0+4,y0,z0+4)
    if(triangles){
      const origin=[4*x0,4*y0,4*z0],stride=[1,plane,n],extent=[128,64,128]
      const rate=[2,3,2],point=[0,0,0]
      for(let k=0;k<triangles.length;k+=11){
        const w=triangles[k+9],u=(w+1)%3,v=(w+2)%3
        const a=triangles[k]-origin[u],b=triangles[k+1]-origin[v],c=triangles[k+2]-origin[w]
        const du=triangles[k+3],dv=triangles[k+4],dh=triangles[k+5]
        const eu=triangles[k+6],ev=triangles[k+7],eh=triangles[k+8]
        const left=Math.max(0,Math.floor(a+Math.min(0,du,eu)))
        const right=Math.min(extent[u],a+Math.max(0,du,eu))
        const first=Math.max(0,Math.floor(b+Math.min(0,dv,ev)))
        const last=Math.min(extent[v],b+Math.max(0,dv,ev))
        if(left>=right||first>=last)continue
        const inverse=1/(du*ev-dv*eu)
        for(let j=first;j<last;j++)for(let i=left;i<right;i++){
          const x=i+.5-a,y=j+.5-b
          const s=(x*ev-y*eu)*inverse,t=(y*du-x*dv)*inverse
          if(s<0||t<0||s+t>1)continue
          const h=Math.floor(c+s*dh+t*eh)
          if(h>=0&&h<extent[w])paintCell(i*stride[u]+j*stride[v]+h*stride[w],triangles[k+10],255)
        }
        for(let j=first*rate[v];j<last*rate[v];j++)for(let i=left*rate[u];i<right*rate[u];i++){
          const x=(i+.5)/rate[u]-a,y=(j+.5)/rate[v]-b
          const s=(x*ev-y*eu)*inverse,t=(y*du-x*dv)*inverse
          if(s<0||t<0||s+t>1)continue
          point[u]=i;point[v]=j;point[w]=Math.floor((c+s*dh+t*eh)*rate[w])
          obstruct(point[0],point[1],point[2])
        }
      }
      return
    }
    // Invert the affine basis, including the shear of mitred returns.
    // The extra half cell in each face test models fractional coverage.
    const m=solids,u=new Float64Array(9),half=new Float64Array(3),limit=new Float64Array(3)
    for(let k=0;k<m.length;k+=15){
      const px=(m[k+9]-x0)*4,py=(m[k+10]-y0)*4,pz=(m[k+11]-z0)*4
      const dx=2*(Math.abs(m[k])+Math.abs(m[k+3])+Math.abs(m[k+6]))
      const dy=2*(Math.abs(m[k+1])+Math.abs(m[k+4])+Math.abs(m[k+7]))
      const dz=2*(Math.abs(m[k+2])+Math.abs(m[k+5])+Math.abs(m[k+8]))
      if(px+dx<=0||px-dx>=n||py+dy<=0||py-dy>=64||pz+dz<=0||pz-dz>=n)continue
      const rgb=paint(m[k+12],m[k+13],m[k+14])
      for(let j=0;j<9;j+=3){
        const b=k+(j+3)%9,c=k+(j+6)%9
        const a0=m[b+1]*m[c+2]-m[c+1]*m[b+2]
        const a1=m[b+2]*m[c]-m[c+2]*m[b]
        const a2=m[b]*m[c+1]-m[c]*m[b+1]
        const weight=1/Math.sqrt(a0*a0+a1*a1+a2*a2)
        u[j]=a0*weight;u[j+1]=a1*weight;u[j+2]=a2*weight
        half[j/3]=2*Math.abs(m[k+j]*u[j]+m[k+j+1]*u[j+1]+m[k+j+2]*u[j+2])
        limit[j/3]=Math.max(half[j/3],.25*Math.abs(u[j]),Math.abs(u[j+1])/6,.25*Math.abs(u[j+2]))
      }
      const left=Math.max(0,Math.floor(px-dx)),right=Math.min(n,px+dx)
      const first=Math.max(0,Math.floor(pz-dz)),last=Math.min(n,pz+dz)
      const low=Math.max(0,Math.floor(py-dy)),high=Math.min(64,py+dy)
      for(let h=low;h<high;h++)for(let j=first;j<last;j++)for(let i=left;i<right;i++){
        const a=i+.5-px,b=h+.5-py,c=j+.5-pz
        const r=Math.abs(a*u[0]+b*u[1]+c*u[2]),s=Math.abs(a*u[3]+b*u[4]+c*u[5])
        const t=Math.abs(a*u[6]+b*u[7]+c*u[8])
        const ix=half[0]+.5-r,iy=half[1]+.5-s,iz=half[2]+.5-t
        if(ix<=0||iy<=0||iz<=0)continue
        if((sphere||cylinder)&&(r/(half[0]+.24))**2+(t/(half[2]+.24))**2+
          (sphere?(s/(half[1]+.24))**2:0)>1)continue
        const coverage=Math.min(1,ix*1.4)*Math.min(1,iy*1.4)*Math.min(1,iz*1.4)
        paintCell(h*plane+j*n+i,rgb,byte(255*coverage))
        if(h>=36||i<16||i>=112||j<16||j>=112)continue
        for(let y=0;y<3;y++)for(let z=0;z<2;z++)for(let x=0;x<2;x++){
          const p=a+x*.5-.25,q=b+(y-1)/3,f=c+z*.5-.25
          const R=Math.abs(p*u[0]+q*u[1]+f*u[2])
          if(R>limit[0])continue
          const S=Math.abs(p*u[3]+q*u[4]+f*u[5])
          if(S>limit[1])continue
          const T=Math.abs(p*u[6]+q*u[7]+f*u[8])
          if(T>limit[2])continue
          if((sphere||cylinder)&&(R/limit[0])**2+(T/limit[2])**2+(sphere?(S/limit[1])**2:0)>1)continue
          obstruct(2*i+x,3*h+y,2*j+z)
        }
      }
    }
  }

  // Two elevations in each quarter of the sky plus the zenith. Ray
  // bundles spread slightly with distance. Grazing rays visit both
  // crossed cells to keep a thin shelf from disappearing between steps.
  const width=n+4,size=width*width
  let above=new Float32Array(size*9).fill(1),below=above.slice()
  function skylight(){
    above.fill(1)
    for(let h=63;h>=0;h--){
      for(let j=0;j<n;j++)for(let x=0;x<n;x++){
        const i=h*plane+j*n+x,k=(j+2)*width+x+2
        const pass=1-(cells[i]>>>24)/255
        const up=above[k]
        let east=0,south=0,west=0,north=0
        for(let a=0;a<4;a++){
          const d=a===0?1:a===1?width:a===2?-1:-width
          const slot=k+(2*a+1)*size
          const cross=a%2?1:width
          const mid=.43*above[slot+d]+.31*above[slot]+.13*(above[slot+d-cross]+above[slot+d+cross])
          const low=.64*above[slot+size+2*d]+.36*above[slot+size+d]
          const prior=d===1?x===n-1:d===-1?!x:d===width?j===n-1:!j
          const step=d===1||d===-1?d:d===width?n:-n
          const grazing=low*(prior?1:1-.75*(cells[i+step]>>>24)/255)
          const lobe=.67*mid+.33*grazing
          if(a===0)east=lobe
          else if(a===1)south=lobe
          else if(a===2)west=lobe
          else north=lobe
          below[slot]=pass*mid
          below[slot+size]=pass*grazing
        }
        const side=.25*(east+west+north+south)
        below[k]=pass*(.84*up+.16*side)
        sky[i]=byte(255*(.36*up+.64*side))|byte(128+127*(east-west))<<8|
          byte(128+127*(south-north))<<16|byte(255*side)<<24
      }
      const next=above;above=below;below=next
    }
  }

  // A covered walk sees the bright street near the horizon even when
  // all the inclined sky rays strike the soffit. Project the visible
  // vertical extent of this opening into the passage. A change of
  // direction at a wall or low beam extinguishes a ray; only the first
  // diffuse return below may turn a corner.
  // Scan a horizontal slice in eight directions. Read only the original
  // inclined field on every pass, so a ray cannot turn a corner by using
  // the result of an earlier sweep. The two side cells at a diagonal
  // crossing prevent leaks through the corner of a thin masonry return.
  const lateral=new Float32Array(plane*3)
  function sideLight(){
    function line(start,dx,dz,count){
      const step=dx+n*dz,diagonal=dx!==0&&dz!==0
      const decay=diagonal?.896:.925,weight=diagonal?.70710678:1
      let open=0
      for(let k=0,i=start;k<count;k++,i+=step){
        if(diagonal&&k)open*=1-Math.min(cells[i-dx]>>>24,cells[i-n*dz]>>>24)/255
        const here=sky[i]&255,extra=Math.max(0,open-here)
        const p=3*(i%plane)
        lateral[p]+=extra
        lateral[p+1]-=dx*extra*weight
        lateral[p+2]-=dz*extra*weight
        open=Math.max(open*decay,here)*(1-(cells[i]>>>24)/255)
      }
    }
    for(let y=0;y<48;y++){
      const base=y*plane
      lateral.fill(0)
      for(let j=0;j<n;j++){
        line(base+j*n,1,0,n)
        line(base+j*n+n-1,-1,0,n)
        line(base+j,0,1,n)
        line(base+(n-1)*n+j,0,-1,n)
        for(const dx of [-1,1]){
          const start=base+(dx>0?0:n-1)
          for(const dz of [-1,1]){
            const corner=start+(dz>0?0:(n-1)*n)
            line(corner+j*dx,dx,dz,n-j)
            if(j)line(corner+j*dz*n,dx,dz,n-j)
          }
        }
      }
      for(let i=0;i<plane;i++){
        const p=3*i,extra=lateral[p]
        if(extra<1)continue
        const v=sky[base+i]
        const x=byte((v>>8&255)+.175*lateral[p+1])
        const z=byte((v>>16&255)+.175*lateral[p+2])
        sky[base+i]=byte((v&255)+.05*extra)|x<<8|z<<16|byte((v>>>24)+.14*extra)<<24
      }
    }
  }

  // Sweep the current sun along its dominant axis, bilinearly projecting
  // the unoccluded area of the previous slice. These soft shadows are
  // only for light reflected *from* a surface. Direct shadows retain the
  // renderer's actual projection and blocker test.
  function sunlight({x,y,z}){
    if(y<=0){beam.fill(0);return}
    let axis=plane,u=1,v=n,a=y,b=x,c=z,length=64
    if(Math.abs(x)>y&&Math.abs(x)>Math.abs(z)){
      axis=1;u=n;v=plane;a=x;b=z;c=y;length=n
    }else if(Math.abs(z)>y){
      axis=n;u=1;v=plane;a=z;b=x;c=y;length=n
    }
    const du=b<0?-u:u,dv=c<0?-v:v
    const duv=du+dv,step=a>0?-axis:axis,first=a>0?(length-1)*axis:0
    const s=Math.abs(b/a),t=Math.abs(c/a)
    const aa=(1-s)*(1-t),ab=s*(1-t),ba=(1-s)*t,bb=s*t
    const rows=count/length/n
    beam.fill(1)
    for(let h=1;h<length;h++)for(let j=1;j<rows-1;j++){
      let i=first+h*step+j*v+u
      for(let k=1;k<n-1;k++,i+=u){
        const p=i-step
        const light=aa*beam[p]+ab*beam[p+du]+ba*beam[p+dv]+bb*beam[p+duv]
        beam[i]=light*(1-(cells[i]>>>24)/255)
      }
    }
  }

  // Trace the space between the solids without marching through clear
  // air. Each half-metre cube encloses eight detail samples. Two sweeps
  // in the 26-neighbour metric bound the distance in any ray direction.
  // Keep a solid border and reserve 125 mm for the trilinear fringe.
  const gap=new Uint8Array(50*50*26)
  function fromNeighbours(i,d){
    const j=i-d*50,k=i-d*2500
    return 1+Math.min(gap[i-d],gap[j-1],gap[j],gap[j+1],
      gap[k-51],gap[k-50],gap[k-49],gap[k-1],gap[k],gap[k+1],
      gap[k+49],gap[k+50],gap[k+51])
  }
  function clearSteps(words){
    for(let y=0;y<24;y++)for(let z=0;z<48;z++){
      let i=(y+1)*2500+(z+1)*50+1,k=2*y*plane+(2*z+16)*n+16
      for(let x=0;x<48;x++,i++,k+=2){
        const j=k+plane
        const block=cells[k]|cells[k+1]|cells[k+n]|cells[k+n+1]|
          cells[j]|cells[j+1]|cells[j+n]|cells[j+n+1]
        gap[i]=(block>>>24)?0:fromNeighbours(i,1)
      }
    }
    for(let y=23;y>=0;y--)for(let z=47;z>=0;z--){
      let i=(y+1)*2500+(z+1)*50+48,out=y*sheet+(z+192)*288+239
      for(let x=47;x>=0;x--,i--,out--){
        const d=gap[i]=Math.min(gap[i],fromNeighbours(i,-1))
        words[out]=Math.max(0,Math.ceil((.5*d-.625)/.24))
      }
    }
  }

  // Gather diffuse radiance from the surface facing the receiving
  // cell, never the bright back of an opaque shutter. A partially
  // filled cell both scatters and transmits. Store the two RGB terms
  // independently so a passing cloud cannot extinguish skylight.
  const sheet=288*288,address=new Uint32Array(count)
  function resolve(sun,pixels=new Uint8Array(sheet*25*4)){
    const words=new Uint32Array(pixels.buffer)
    words.fill(0)
    for(let h=0;h<48;h++)for(let j=16;j<112;j++){
      let slot=(h%24)*sheet+(j-16+(h>=24?96:0))*288
      for(let i=h*plane+j*n+16,x=0;x<96;x++,i++,slot++){
        const cell=cells[i],a=cell>>>24,scale=a/255
        address[i]=slot
        words[slot]=sky[i]
        const hit=(h%24)*sheet+(192+j-16)*288+(h>=24?96:0)+x
        words[hit]=byte((cell&255)*scale)|byte((cell>>8&255)*scale)<<8|byte((cell>>16&255)*scale)<<16|a<<24
      }
    }
    function gather(axis,u,v,length,columns,rows,cosine,exchange){
      const start=axis<0?-(length-1)*axis:0,step=Math.abs(axis)
      const vertical=step===plane
      const decay=.90
      // A roll, desk or counter above the floor occupies a larger
      // solid angle than an equally distant object on its horizon.
      const overhead=axis===-plane,reach=overhead?.72:.46,weight=overhead?65:42
      for(let j=0;j<rows;j++)for(let k=0;k<columns;k++){
        const base=start+j*v+k*u
        let r=0,g=0,b=0,sr=0,sg=0,sb=0,contact=0
        for(let h=1,i=base+axis;h<length;h++,i+=axis){
          const source=cells[i-axis],opacity=(source>>>24)/255
          const pass=(1-opacity)*decay
          r*=pass;g*=pass;b*=pass;sr*=pass;sg*=pass;sb*=pass
          contact*=reach*(1-opacity)
          const at=address[i]
          if(opacity>0){
            const red=source&255,green=source>>8&255,blue=source>>16&255
            if(exchange){
              // Return the incident field from the exposed side of
              // the next surface. One projected face of the six sees
              // the patch. Never turn a ray through the solid itself.
              if(at){
                const p=(at+96)*4,q=p+384,f=opacity*(1/6)/255
                r+=pixels[p]*red*f;g+=pixels[p+1]*green*f;b+=pixels[p+2]*blue*f
                sr+=pixels[q]*red*f;sg+=pixels[q+1]*green*f;sb+=pixels[q+2]*blue*f
              }
            }else{
              const light=sky[i],zenith=(light&255)/255,side=(light>>>24)/255
              const moment=((light>>(step===1?8:16)&255)-128)/127
              const exposure=vertical?(axis>0?zenith:.18*side):
                Math.max(0,.16*zenith+.36*side+(axis>0?.25:-.25)*moment)
              // Sky inside a recess can be two orders of magnitude
              // fainter than an exposed surface. Give these coefficients
              // extra precision; the sun has its own normalisation.
              const skyFactor=opacity*exposure*1.25
              const sunFactor=opacity*beam[i]*cosine*.65
              r+=red*skyFactor;g+=green*skyFactor;b+=blue*skyFactor
              sr+=red*sunFactor;sg+=green*sunFactor;sb+=blue*sunFactor
              contact+=opacity*weight
            }
          }
          if(!at||exchange&&r+g+b+sr+sg+sb<.5)continue
          const p=(at+96)*4,q=p+384
          pixels[p]=byte(pixels[p]+r);pixels[p+1]=byte(pixels[p+1]+g);pixels[p+2]=byte(pixels[p+2]+b)
          pixels[q]=byte(pixels[q]+sr);pixels[q+1]=byte(pixels[q+1]+sg);pixels[q+2]=byte(pixels[q+2]+sb)
          pixels[p+3]=byte(pixels[p+3]+contact)
          pixels[q+3]=cells[i]>>>24
        }
      }
    }
    for(const exchange of [false,true])for(const sign of [-1,1]){
      gather(sign,n,plane,n,n,48,Math.max(0,sign*sun.x),exchange)
      gather(sign*n,1,plane,n,n,48,Math.max(0,sign*sun.z),exchange)
      gather(sign*plane,1,n,64,n,n,Math.max(0,sign*sun.y),exchange)
    }
    // Duplicate the common plane at y=6 m. Rows 0–95 contain the
    // lower field, rows 96–191 the upper half. The last row of tiles
    // carries both halves of the premultiplied reflection volume.
    words.copyWithin(24*sheet,96*288,192*288)
    for(let j=192;j<288;j++)words.copyWithin(24*sheet+j*288,j*288+96,j*288+192)
    clearSteps(words)
    packDetail(words)
    for(let j=0;j<96;j++)words.set(glazing.subarray(96*j,96*j+96),24*sheet+(192+j)*288+192)
    return pixels
  }
  let cache=new Map()
  self.onmessage=({data:{packets,active,measure:changed,centre,sun,recycle}})=>{
    if(changed){
      for(const [id,chunk] of packets)cache.set(id,unpack(chunk))
      const next=new Map()
      cells.fill(0)
      detail.fill(0)
      glazing.fill(0)
      for(const id of active){
        const chunk=cache.get(id)
        measure(chunk,centre)
        next.set(id,chunk)
      }
      cache=next
      skylight()
      sideLight()
    }
    sunlight(sun)
    const pixels=resolve(sun,recycle)
    self.postMessage(pixels,[pixels.buffer])
  }
}
