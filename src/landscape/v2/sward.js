import * as T from 'three'
import {turf} from './fieldAssets.js'

// One square metre at the walker, two metres across in the outer ring.
// Local y is a fraction of standing height: both renderers use it for
// wind, so a folded flag leaf moves with the node where it joins the culm.
export function sward(kind,close){
  let seed=1901
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const p=[],c=[],indices=[]
  function point(x,y,z,light,dry){
    p.push(x,y,z)
    c.push(light*(1+.61*dry),light*(1-.057*dry),light*(.92-.32*dry))
    return p.length/3-1
  }
  // A ribbon passing through successive pairs of edges. Spare the last
  // joint on far blades but keep the turn of the tips on sedges.
  function ribbon(x,z,a,dry){
    const u=Math.cos(a),v=Math.sin(a),dx=-v,dz=u
    let last
    return (r,y,w,light)=>{
      const l=point(x+u*r+dx*w,y,z+v*r+dz*w,light,dry)
      if(last!==undefined)indices.push(last,last+1,l)
      if(w){
        point(x+u*r-dx*w,y,z+v*r-dz*w,light*1.1,dry)
        if(last!==undefined)indices.push(l,last+1,l+1)
      }
      last=l
    }
  }

  // Four drills, with short leaves opening alternately from the stem.
  // Below an ear the stalk stays thin. Above a reaped row leave blunt
  // broken ends and a few lengths of straw lodged between the drills.
  function drill(){
    // A distant patch spans twice the ground. Keep all eight drills
    // in phase with the close stalks and thin along the rows instead.
    const cut=kind==='stubble',ear=kind==='grain',n=close?7:4,rows=close?4:8
    for(let row=0;row<rows;row++)for(let i=0;i<n;i++){
      const x=(row+.5+(rand()-.5)*.28)/rows-.5,z=(i+rand())/n-.5
      const dir=rand()*Math.PI*2,h=.81+rand()*.26
      const bend=(cut?.032:.087)*rand(),width=close?.005:.006
      const stalk=ribbon(x,z,dir,rand()*.19),top=ear?h*.865:h
      stalk(0,-.16,width*1.58,.31)
      stalk(bend,top,cut?.005:close?.0027:.0038,.84)
      const X=x+bend*Math.cos(dir),Z=z+bend*Math.sin(dir)
      if(!close){
        if(cut)continue
        // The broad flag leaves, not outsized culms, close the drills
        // in the middle distance. Leave a torn fringe of paler ears.
        const flag=ribbon((x+X)*.5,(z+Z)*.5,dir+1.67,rand()*.14)
        flag(0,.5*(top-.16),.007,.47)
        flag(.049,top*.78,.012,.76)
        flag(.138,top*.7,0,1.03)
        if(ear){
          const spike=ribbon(X,Z,dir,.29+.19*rand())
          spike(0,top,.006,.88)
          spike(.011,h*.958,.0075,1.26)
          spike(.024,h,0,1.48)
        }
        continue
      }
      if(cut){
        // Several tillers spring together. Keep the ragged sloping
        // break across the handful rather than a single flat peg.
        for(let j=0;j<3;j++){
          const tiller=ribbon(x,z,dir+j*2.4,.12+.32*rand())
          tiller(.009,-.12,.005,.44)
          tiller(.017+.049*rand(),h*(.62+.38*rand()),.004,1.12)
        }
        if(rand()<.63){
          const straw=ribbon(X,Z,dir+.53,.48)
          straw(0,.04,.007,.63)
          straw(.08,.22,.006,.94)
          straw(.19,.03,0,1.14)
        }
        continue
      }
      for(const sign of [-1,1]){
        const f=sign===1?.59:.28
        // The buried end of the culm starts below local zero.
        const along=(top*f+.16)/(top+.16)
        const leaf=ribbon(x+(X-x)*along,z+(Z-z)*along,dir+sign*1.54,0)
        leaf(0,top*f,.006,.49)
        leaf(.074,top*(f+.19),.011,.85)
        leaf(.19,top*(f+.11),0,1.12)
      }
      if(!ear)continue
      // A second, later tiller turns away at the base of the plant.
      // Its ear hangs below the main one, filling the gap at shoulder
      // height without forming another level rim across the whole stand.
      const d=dir+2.52,lower=h*(.69+.23*rand())
      const tiller=ribbon(x,z,d,.13)
      tiller(0,-.071,.006,.37)
      tiller(.075,lower*.81,.003,.79)
      tiller(.089,lower*.94,.011,1.09)
      tiller(.112,lower,0,1.34)
      // Offset the ranks either side of a continuous, bowed rachis.
      const tilt=.011+rand()*.038
      const spike=ribbon(X,Z,dir,.34)
      spike(0,top,.003,.81)
      spike(tilt*.39,h*.917,.008,1.03)
      spike(tilt*.83,h*.976,.007,1.13)
      spike(tilt,h*1.04,0,1.37)
      // Alternate spikelets up the two ranks, close against the rachis.
      for(let j=0;j<7;j++){
        const t=j/7,offset=tilt*(.065+.91*t)
        const seed=ribbon(X+offset*Math.cos(dir),Z+offset*Math.sin(dir),dir+(j%2?1:-1)*1.47,.49)
        seed(0,h*(.871+.136*t),.0035,.86)
        seed(.014-.005*t,h*(.891+.136*t),.005,1.13)
        seed(.016-.006*t,h*(.921+.136*t),0,1.26)
      }
    }
  }

  function grass(){
    const rush=kind==='rush',bent=kind==='bent',cut=kind==='swath'
    const heads=kind==='seed'||rush||bent
    // Interlock banks of short, folded stems with taller leaves. Give
    // their crests the same seasonal and wind transform as the stand.
    if(close&&!rush)for(const [i,tuft] of turf.entries()){
      const a=i*2.4,r=.1+.12*Math.sqrt(i)
      const x=r*Math.cos(a),z=r*Math.sin(a),h=(cut?5.5:bent?6.1:8.9)
      const dx=1.55*Math.cos(a),dz=1.55*Math.sin(a)
      tuft((l,m,n,tone)=>{
        for(const [u,y,v] of [l,m,n]){
          indices.push(p.length/3)
          p.push(x+dx*u-dz*v,y*h-.066,z+dz*u+dx*v)
          const dry=bent||cut?.74:.05
          c.push(tone[0]*(1+.64*dry),tone[1]*(1-.13*dry),tone[2]*(.89-.24*dry))
        }
      })
    }
    const n=close?(rush?5:7):7
    const clump=i=>(i+.5+(rand()-.5)*(i===0||i===n-1?.95:1.47))/n-.5
    for(let i=0;i<n*n;i++){
      const x=clump(i%n),z=clump(Math.floor(i/n))
      // Neighbouring tillers lean away from a shared crown. Keep the
      // smaller rosettes between the tall clumps, including in hay.
      const vigour=.5+.29*Math.cos(14*x+7*z)+.21*Math.sin(19*z-5*x)
      const scale=.27+.56*rand()+.48*vigour,shade=.61+.31*rand()+.15*vigour,dir=rand()*Math.PI*2
      const count=close?(rush?9:vigour>.64?7:4):vigour>.57?4:3
      for(let j=0;j<count;j++){
        const a=dir+j*2.4+.84*rand(),dry=bent?.24+.58*rand():.09*rand()
        const spread=Math.min(.017,.5-Math.abs(x),.5-Math.abs(z))*Math.sin(j*1.41)
        const blade=ribbon(x-spread*Math.sin(dir),z+spread*Math.cos(dir),a,dry)
        // Young upright leaves emerge from a lower fan of old blades.
        // The latter arch across the neighbouring roots.
        const low=!rush&&j%2===1
        const h=scale*(.57+.62*rand())*(low?.33+.24*rand():1)
        const r=(rush?.27:bent?.28:low?.19:.108)*(.48+.75*rand())
        const w=(close?(rush?.011:low?.009:.0055):low?.019:.012)*(.66+.64*rand())
        blade(0,low?-.11:-.2,w,shade*(rush?.34:.51))
        if(close||low&&j===1){
          blade(r*(.28+.18*rand()),h*(low?.88:.61),w*.79,shade*.77)
          if(rush)blade(r*.63,h*.83,w*.49,shade)
        }
        blade(r,h*(bent?.25:rush?.69:low?.36:.71+.34*rand()),0,shade*(low?.84:1.02))
      }
      if(heads&&rand()<(rush?.61:.066+.29*vigour)){
        const stalk=ribbon(x,z,dir,.32),h=.79+.43*rand(),curl=bent?.21:.039+.093*rand()
        stalk(0,-.12,close?.0025:.006,.41)
        stalk(curl*.61,h*.78,.0025,.81)
        stalk(curl,h*(bent?.64:1),close?.006:.011,.96)
        stalk(curl*1.25,h*(bent?.47:1.09),0,1.16)
        if(close&&!rush&&!bent)for(const sign of [-1,1]){
          const u=.73*curl
          const spikelet=ribbon(x+u*Math.cos(dir),z+u*Math.sin(dir),dir+sign*1.36,.43)
          spikelet(0,h*.85,.002,.87)
          spikelet(.022,h*.93,.005,1.02)
          spikelet(.049,h*.99,0,1.13)
        }
      }
      // White's Farm, Cowley, 1901 (Picture Oxon POX0111458): loose
      // straggling hay over short turf by the rick. Swaths inferred.
      if(cut&&rand()<.43){
        const straw=ribbon(x,z,Math.PI*.5+(rand()-.5)*1.79,.31)
        straw(0,.04,.004,.64)
        straw(.11,.2+.32*rand(),.005,.93)
        straw(.17+.13*rand(),.11,0,.89)
      }
    }
  }

  if(kind==='grain'||kind==='shoot'||kind==='stubble')drill()
  else grass()
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

// An overturned slice has a short dark cut, a broken crest and a long
// falling shoulder. The 25 cm pitch is an estimate, parallel to the
// cereal drills. Keep the same section when the outer mesh spans 2 m.
export function furrows(close){
  const p=[],c=[],index=[],step=close?1:2,stations=close?7:2
  let seed=1904
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  function point(x,y,z,k){
    p.push(x,y,z)
    c.push(k,k*.97,k*.92)
    return p.length/3-1
  }
  const stride=close?5:3
  for(let row=0;row<4*step;row++){
    const x=row*.25/step-.5
    for(let j=0;j<=stations;j++){
      const z=(j/stations-.5)*1.038
      const crest=(.79+.32*rand())*(j&&j<stations?1:.88)
      const shift=(rand()-.5)*.028/step,shade=.81+.35*rand()
      const k=point(x,-.32,z,.44*shade)
      if(close)point(x+.052+shift,.79*crest,z,.65*shade)
      point(x+.092/step+shift,crest,z,1.17*shade)
      if(close)point(x+.166+shift,.48*crest,z,shade)
      point(x+.25/step,-.32,z,.5*shade)
      if(j)for(let i=k;i<k+stride-1;i++)index.push(i-stride,i,i+1,i-stride,i+1,i-stride+1)
    }
    if(!close)continue
    // Crumbs of soil standing proud of the freshly turned face.
    for(let i=0;i<5;i++){
      const a=x+.114+.072*rand(),z=(i+rand())*.18-.45
      const w=.019+.03*rand(),h=(.198+x-a)*7+.28+.27*rand(),v=.79+.45*rand()
      const k=point(a-w,.13,z,.57*v)
      point(a,.07,z+w*1.45,.61*v)
      point(a+w,.11,z,.77*v)
      point(a,.03,z-w*1.8,.58*v)
      point(a-w*.22,h,z+w*.38,1.32*v)
      for(let j=0;j<4;j++)index.push(k+j,k+(j+1)%4,k+4)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return geo
}
