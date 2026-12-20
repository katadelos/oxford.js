import * as T from 'three'
import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {masonry} from '../../architecture/materials.js'
import {face,sash,pitch,opening,door,arch,pediment,stack,ash,trim,pane,iron,oak,slate,pi,sides} from '../../architecture/range.js'

// HE 1047066. The 1933 ground-floor doorway replaces the entrance
// up the double stairs. Compare the Oxfordshire Health Archives engraving
// (1863–65), the two views into the court in Oxford History, "The Radcliffe
// Infirmary" (second by Taunt), and the rear view of 3 April 2009.
// Earth 335:90 plan and 246:24, 154:35, 338:32 obliques; EA 1m surface
// minus terrain gives 13 m parapets and ridges just over 16 m.
const stone='#c4b392',light='#dbc9a7',lead='#626264',red='#a05a43',tile='#914f3a'
const R=pi/2

function wall(f,x,z,w,d,h,c=stone){
  masonry(f,x,h/2-.69,z,w,h+1.38,d,c,0,c===red?'brick':'ashlar')
  f.block(x,z,w,d)
}

// Two pitches on all four slopes, with a short ridge on the hips.
function mansard(f,w,d,h){
  const vertices=[]
  function rim(a,b,y){return [[-a,y,b],[a,y,b],[a,y,-b],[-a,y,-b]]}
  const base=rim(w/2,d/2,h),bend=rim(w/2-1.18,d/2-1.18,h+2.46)
  const top=rim((w-d)/2,0,h+3.66)
  for(let j=0;j<4;j++){
    const k=(j+1)%4
    for(const [a,b] of [[base,bend],[bend,top]]){
      vertices.push(...a[j],...a[k],...b[k])
      if(b!==top||j%2===0)vertices.push(...a[j],...b[k],...b[j])
    }
    f.beam(...base[j],...bend[j],.086,lead)
    f.beam(...bend[j],...top[j],.077,lead)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.computeVertexNormals()
  const roof=new T.Mesh(geo,new T.MeshLambertMaterial({color:slate}))
  roof.castShadow=roof.receiveShadow=true
  f.add(roof)
}

function cornice(f,w){
  for(const [y,h,d] of [[.4,.82,.24],[3.43,.25,.23],[4.18,.15,.19],[12.19,.18,.26],[12.39,.23,.53],[13.04,.16,.33]])
    f.box(0,y,.057,w,h,d,y===.4?ash:light)
  f.box(0,12.71,.013,w,.62,.23,stone)
}

function dormer(f,x){
  const a=face(f,x,-.48)
  a.box(0,13.47,-.8,1.59,1.41,1.6,lead)
  sash(a,0,13.61,1.19,1.06)
  a.box(0,14.24,-.72,1.81,.136,1.83,light)
  arch(a,0,14.26,.87,.22,.08,.116)
}

function windows(f,x,basement=true){
  if(basement)sash(f,x,1.86,1.44,1.36)
  for(const y of [5.68,10.19])sash(f,x,y,1.48,2.39)
}

function entrance(f){
  pediment(f,0,12.55,10.76,2.42)
  for(const [r,z,c] of [[.666,.28,ash],[.512,.32,pane]])f.cyl(0,13.51,z,r,r,.153,c,24,0,R)
  for(let i=0;i<4;i++){
    const a=i*pi/4
    f.beam(-.48*Math.cos(a),13.51-.48*Math.sin(a),.423,.48*Math.cos(a),13.51+.48*Math.sin(a),.423,.048,trim)
  }
  sash(f,0,10.19,1.57,2.41)
  door(placed(f,0,0,0,3.65),0,2.11,3.18)
  for(const k of sides){
    f.box(k*1.32,5.33,.22,.31,3.51,.39,light)
    f.box(k*1.32,6.97,.24,.53,.31,.54,ash)
  }
  f.box(0,7.28,.24,3.76,.317,.79,light)
  f.box(0,3.53,1.49,4.01,.288,3.28,light)
  for(const k of sides){
    f.box(k*1.71,1.53,1.52,.52,3.71,3,stone)
    f.block(k*1.71,1.52,.52,3)
    for(let i=0;i<20;i++){
      const x=k*(2.13+.297*i),h=3.49-i*.175
      f.box(x,h/2-.31,1.56,.299,h+.62,2.62,stone)
      f.box(x,h,1.56,.34,.132,2.71,light)
      f.box(x,h+.47,2.81,.046,1.01,.046,iron)
      if(i%5===0)f.box(x,h+.46,2.8,.147,1.1,.147,iron)
    }
    f.beam(k*1.96,4.61,2.8,k*7.97,1.08,2.8,.086,iron)
    f.obstacle(k*4.98,1.56,5.99,2.62,0)
  }
  for(let j=-7;j<=7;j++)f.box(j*.244,4.18,2.81,.041,1.01,.052,iron)
  f.box(0,4.63,2.81,4,.086,.091,iron)
  door(f,0,1.57,2.55)
  arch(f,0,2.57,.94,.54,.14,.245)
}

function main(f){
  wall(f,0,-7.59,29.51,15.18,12.61)
  const rear=face(f,0,-15.18,pi)
  for(const k of sides)mansard(face(f,0,-7.59+k*3.79),37,7.59,12.57)
  cornice(f,29.51)
  cornice(rear,29.51)
  wall(f,0,.37,10.12,.74,12.61)
  const centre=face(f,0,.74)
  cornice(centre,10.12)
  entrance(centre)
  for(const k of sides){
    windows(centre,k*3.19)
    for(const j of [6.89,9.96,13.07]){
      windows(f,k*j)
      windows(rear,k*j)
    }
    for(const j of [6.98,12.57]){
      dormer(f,k*j)
      dormer(rear,k*j)
      for(const z of [-5.67,-10.22]){
        f.box(k*j,15.57,z,.68,4.61,1.81,stone)
        f.box(k*j,17.91,z,.83,.189,1.98,ash)
      }
    }
    const wing=face(f,k*18.84,2.53)
    wall(wing,0,-10.89,8.26,21.78,12.61)
    mansard(face(wing,0,-10.89,R),21.79,8.26,12.57)
    for(const side of [wing,face(wing,0,-21.78,pi)]){
      cornice(side,8.26)
      for(const j of sides)windows(side,j*1.53)
      dormer(side,0)
    }
    const flank=face(wing,k*4.13,-10.89,k*R)
    cornice(flank,21.77)
    for(let i=-2;i<=2;i++)windows(flank,i*3.69)
    for(const u of [-5,0,5])dormer(flank,u)
    // Buckeridge's 1869 sanitary towers in the rear angles.
    const t=face(rear,k*12.99,2.01)
    t.cyl(0,6.18,0,2.57,2.57,14.14,stone,8)
    t.block(0,0,4.57,4.57)
    for(const y of [3.41,12.3,13.21])t.cyl(0,y,0,2.72,2.72,.221,trim,8)
    for(let j=-2;j<=2;j++){
      const a=face(face(t,0,0,(j+.5)*pi/4),0,2.383)
      for(const h of [5.69,10.18])opening(a,0,h,.52,2.39,1,2)
    }
    t.cyl(0,14.24,0,1.72,2.61,2.02,lead,8)
    t.cyl(0,15.29,0,1.86,1.86,.147,lead,8)
  }
  // The Board Room projects between the towers with a three-sided bay.
  const board=face(rear,0,4.33)
  wall(rear,0,1.04,7.91,2.08,12.61)
  wall(board,0,-1.13,3.42,2.26,12.61)
  mansard(face(board,0,-4.37,R),8.74,7.91,12.57)
  cornice(board,3.42)
  windows(board,0)
  for(const k of sides){
    const side=face(rear,k*2.83,3.21,k*pi/4)
    wall(side,0,-.81,3.2,1.62,12.61)
    cornice(side,3.19)
    windows(side,0)
  }
}

function lancet(f,x,y,w,h){
  const r=w/2
  for(const [e,z,c] of [[.137,.03,trim],[0,.128,pane]]){
    f.box(x,y+h/2,z,w+2*e,h,.18,c)
    f.gable(x,y+h,z,.18,w*.8+e*1.81,w+2*e,c,R)
  }
  f.box(x,y-.073,.141,w+.287,.15,.364,light)
  for(let i=1;i<4;i++)f.box(x,y+h*i/4,.241,w,.039,.067,iron)
}

// HE 1047067. A.W. Blomfield's chapel, consecrated June 1865.
// The bellcote is above the projecting vestry by the eastern gable.
function chapel(f){
  const a=face(f,0,-3.92)
  masonry(a,0,3.04,0,20.87,8.37,7.84,ash)
  a.block(0,0,20.87,7.84)
  pitch(a,0,7.22,0,20.87,7.84,5.76,tile,stone)
  for(const k of sides){
    const side=face(a,0,3.92*k,k===1?0:pi)
    side.box(0,.46,0,21.18,.92,.49,stone)
    side.box(0,6.99,.047,21.22,.24,.44,trim)
    for(let i=0;i<6;i++){
      const x=(i-2.5)*3.44
      if(k<0||i!==0&&i!==4){
        for(const j of sides)lancet(side,x+j*.466,2.02,.647,2.58)
        for(const [r,z,c] of [[.452,.074,trim],[.319,.173,pane]])side.cyl(x,5.57,z,r,r,.14,c,12,0,R)
      }
    }
    for(let j=-3;j<=3;j++){
      const x=j*3.44
      side.box(x,2.55,.261,.63,6.19,.72,stone)
      for(const y of [1.07,4,5.74])side.box(x,y,.29,.71,.212,.92,trim,0,0,.42)
    }
    const end=face(a,k*10.44,0,k*R)
    for(const j of sides){
      end.beam(0,13.03,.091,3.99*j,7.25,.091,.239,light)
      end.box(j*3.52,3.01,.35,.72,7.68,.91,ash)
    }
    for(let j=-1;j<=1;j++)lancet(end,1.42*j,2.91,1.12,j?3.19:4.39)
    for(const j of sides)end.beam(j*2.31,6.24,.23,0,9.27,.23,.174,trim)
    end.cyl(0,10.36,.159,.32,.32,.246,iron,14,0,R)
    end.box(0,13.49,0,.129,1.2,.139,trim)
    end.box(0,13.63,0,.75,.139,.139,trim)
  }
  const porch=face(f,-8.59,1.19)
  wall(porch,0,-.6,3.49,1.21,4.13)
  pitch(face(porch,0,-1.52,R),0,4.13,0,3.23,3.49,2.21,tile,stone)
  door(porch,0,1.71,2.83)
  pediment(porch,0,3.24,2.76,1.83)
  arch(porch,0,2.93,1.05,.78,.335,.238)
  const cote=face(f,5.16,1.42)
  cote.cyl(0,2.53,0,2.07,2.07,6.28,stone,8)
  cote.cyl(0,7.49,0,.39,2.26,3.77,tile,8)
  for(const j of [-1,0,1])lancet(face(face(cote,0,0,(j+.5)*pi/4),0,1.911),0,2.09,.78,1.96)
  cote.box(0,8.11,-1.21,1.49,4.62,1.47,stone)
  for(const k of sides)cote.box(k*.752,11.46,-1.19,.273,2.46,1.58,ash)
  cote.cyl(0,11.2,-1.16,.265,.491,.79,'#756748',12)
  pitch(face(cote,0,-1.21,R),0,12.62,0,1.73,1.86,1.96,tile,ash)
  cote.box(0,15.01,-1.2,.117,1.13,.125,iron)
  cote.box(0,15.15,-1.2,.69,.118,.121,iron)
}

// John Bell's 1857 Triton. Interpretive figure and water jet.
function fountain(f){
  const bronze='#596859',water='#8caaa1'
  f.cyl(0,.123,0,4.33,4.51,.44,ash,36)
  f.cyl(0,.364,0,4.02,4.02,.19,water,36)
  for(let i=0;i<36;i++){
    const a=i*pi/18,x=Math.sin(a)*4.21,z=Math.cos(a)*4.21
    f.box(x,.45,z,.749,.31,.438,trim,a)
    f.obstacle(x,z,.749,.31,.438,a)
  }
  f.cyl(0,.78,0,.48,1.07,.79,stone,12)
  f.cyl(0,1.29,0,1.41,.43,.52,stone,18)
  f.cyl(0,1.61,0,1.43,1.43,.14,trim,18)
  f.cyl(0,1.71,0,1.32,1.32,.08,water,18)
  f.ball(0,1.87,0,.47,.37,.42,bronze)
  f.ball(.04,2.41,-.07,.29,.51,.21,bronze)
  f.ball(.02,3.03,0,.145,.218,.187,bronze)
  for(const k of sides){
    f.beam(k*.24,2.69,-.064,k*.37,2.68,.281,.158,bronze)
    f.beam(k*.37,2.68,.281,.12*k,3.05,.32,.126,bronze)
    f.ball(.42*k,2.06,.07,.32,.16,.161,bronze)
    f.beam(k*.48,2.12,.063,k*.73,2.31,-.29,.17,bronze)
  }
  f.cyl(0,3.25,.321,.192,.068,.544,bronze,9)
  f.cyl(0,4.16,.321,.02,.061,1.478,'#ced4bf',7)
}

function courtyard(s,site,g){
  const gravel='#c8b28b'
  g.box(0,-.116,20,51,.336,37,gravel)
  for(const k of sides)g.box(k*12.64,-.087,2.26,22.7,.311,4.22,gravel)
  g.cyl(0,.023,22.61,9.02,9.02,.124,'#7b884d',48)
  fountain(site(0,22.61))
  for(const k of sides){
    for(let j=-1;j<=1;j++){
      const x=k*(19.63+j*.17),z=18.38+j*7.47
      g.cyl(x,.048,z,2.28,2.28,.149,'#79864a',20)
      for(let i=0;i<6;i++){
        const a=i*pi/3
        g.ball(x+Math.cos(a)*1.28,.447,z+Math.sin(a)*1.28,.72,.49,.71,'#586039')
      }
    }
    for(const [x,z,h] of [[16,6,8],[9,33,4.3],[22,33,7.53],[22,10,6.41]])tree(s,...g.point(x*k,z),h)
  }
  // HE 1369463: stone piers with balls, cast gates. Keep the
  // fence shown by Taunt, missing at the later listing survey.
  const gate=site(0,37.14)
  for(const k of sides){
    for(const [h,w] of [[.58,1.27],[3.35,1.35],[3.52,1.49]])gate.box(k*2.91,h,0,w,.22,w,trim)
    gate.box(k*2.91,1.29,0,1.08,4.16,1.08,stone)
    gate.ball(k*2.91,3.99,0,.429,.463,.429,light)
    gate.block(k*2.91,0,1.11,1.11)
    const fence=face(gate,k*3.49,0,k===1?-.025:pi-.025)
    const w=k===1?30.07:23.2
    fence.box(w/2,.11,0,w,1.53,.47,stone)
    fence.box(w/2,.923,0,w,.164,.59,trim)
    fence.block(w/2,0,w,.47,false)
    for(const [a,length,y,height] of [[fence,w,1.01,1.55],[face(gate,k*2.34,0,R),2.21,.18,2.29]]){
      for(const dy of [.12,.89])a.box(length/2,y+height*dy,0,length,.062,.082,iron)
      const count=Math.ceil(length/.188)
      for(let i=0;i<=count;i++)a.box(i*length/count,y+height/2,0,i%9?.041:.087,height,.051,iron)
    }
  }
  // Shrub beds beside the cross wings, clear of the steps.
  for(const k of sides){
    for(let i=0;i<11;i++){
      const x=k*(11.78+i*.913),z=4.81+.64*Math.sin(i*1.22)
      g.ball(x,.61,z,1.12,.914+.19*Math.cos(i*1.78),1.02,i%2?'#535e32':'#65713d')
      for(let j=-1;j<=1;j++)g.ball(x+.28*j,1.35+.13*Math.cos(i+j),z+.63,.148,.153,.148,i%3?'#b0806a':'#d8b270')
    }
  }
}

// Oxford City Council, Jericho Study, appendix 2. The plans of 1875
// and 1924 distinguish the 1894 wards from the later operating theatres,
// nurses' buildings and the 1913 outpatient block on the OS mosaic.
// Compare OS 1873–76 (Radcliffe Observatory Heritage Statement, Sept 2025, p.25). Lost
// wards, service structures and links have inferred roofs and elevations.
function grounds(s,site,g){
  function ward(x,z,w,d,h,r,n,floors=2,c=stone,a=0){
    const f=face(site(x,z),0,0,a)
    wall(f,0,0,w,d,h,c)
    pitch(f,0,h,0,w,d,r,c===red?tile:slate,c)
    f.box(0,h-.146,0,w+.24,.287,d+.24,trim)
    for(const k of sides){
      const side=face(f,0,k*d/2,k===1?0:pi)
      const end=face(f,k*w/2,0,k*R)
      for(let i=0;i<n;i++){
        const u=w*((i+.5)/n-.5)
        for(let j=0;j<floors;j++){
          const y=h*(j+.539)/floors
          if(!j&&i===Math.floor(n/2))door(side,u,1.29,2.69,oak)
          else sash(side,u,y,1.36,Math.min(2.62,h/floors*.617))
        }
      }
      for(const j of sides)for(let i=0;i<floors;i++)sash(end,d*.224*j,h*(i+.536)/floors,1.29,2.36)
      if(w>13)stack(f,k*(w/2-2.34),h+r-.07,0,3,c)
    }
    return f
  }
  // South strip: Accident, outpatient hall, laboratory and mortuary.
  ward(-29,-35,35.63,10.17,8.38,3.32,10,2,'#b6a177',R)
  for(const k of sides)ward(-29+k*5.29,-51.04,4.27,4.56,8.39,1.78,1)
  ward(-26.13,-9.69,17.47,5.58,4.39,1.72,5,1,stone,R)
  ward(-26.37,1.87,5.51,6.54,4.64,1.55,2,1)
  ward(-29.75,17.32,28.07,13.92,6.08,3.49,8,1,stone,R)
  ward(-29.91,33.94,11.94,6.83,5.32,2.89,3,1)
  ward(-39.94,34.41,8.11,6.43,4.63,2.16,2,1)
  ward(-41,-13.01,35.63,5.66,3.86,1.92,6,1,red,R)
  // Northern links and the women's and children's blocks behind.
  ward(25.65,-3.07,6.79,11.96,7.69,2.86,2)
  ward(27.37,-29.34,42.39,3.13,3.63,1.29,9,1,stone,R)
  ward(29.07,-43.31,21.91,9.94,7.92,3.12,6,2,stone,R)
  ward(19.07,-67.58,26.76,10.16,8.86,3.33,7)
  ward(22.48,-67.58,19.11,5.64,8.41,2.73,5,2,stone,R)
  ward(24.51,-98.09,20.11,7.82,5.97,2.81,6,1)
  ward(28.11,-98.09,13.42,7.91,6.04,2.88,4,1,stone,R)
  // New laundry and drying yard to the south. Marlborough and
  // Rowney extend westwards towards the back of St Paul's.
  ward(-49.64,-134.88,33.94,9.94,5.63,3.76,8,1,red,R-.21)
  ward(-55.35,-139.21,15.01,4.41,4.36,2.16,4,1,red,R-.21)
  site(-48,-117).cyl(0,8.45,0,.763,1.31,18.87,red,12)
  ward(14.77,-156.37,36.51,10.21,9.27,3.51,10,2,red,R-.22)
  ward(14.77,-156.37,14.58,8.43,9.82,3.01,3,2,red,-.22)
  for(const k of sides)ward(14.77+k*3.46,-156.37+k*15.99,5.92,5.91,9.69,2.15,2,2,red,-.22)
  function path(points,width){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[X,Z]=points[i]
      const d=Math.hypot(X-x,Z-z),n=Math.ceil(d/3)
      for(let j=0;j<n;j++){
        const t=(j+.5)/n
        g.box(x+(X-x)*t,-.061,z+(Z-z)*t,d/n+.26,.239,width,'#c3b196',Math.atan2(z-Z,X-x))
      }
    }
  }
  path([[0,-20],[0,-42],[-1,-62],[-2,-89],[-4,-114],[-5,-129],[-9,-143],[-22,-150],[-37,-147],[-44,-138]],2.73)
  path([[-2,-89],[12,-89],[24,-89]],1.89)
  path([[-1,-75],[-21,-76],[-27,-68],[-27,-54]],2.14)
  path([[0,-33],[-10,-30],[-15,-26],[-15,-19]],1.87)
  path([[0,-33],[10,-30],[15,-26],[15,-19]],1.87)
  path([[-27,-68],[-36,-89],[-45,-113],[-47,-120]],2.63)
  path([[0,-69],[6,-69]],1.88)
  path([[-6,-133],[14,-133],[14,-139]],2.41)
  path([[-22,-150],[-44,-165]],2.31)
  for(let j=0;j<7;j++)for(const k of sides)tree(s,...g.point(-3.63+k*4.09-j*.29,-88-j*7.12),6.76+(j*5)%4)
  for(const [x,z,h] of [[-19,-65,9],[-23,-86,11],[-16,-112,7],[-33,-98,10],[-41,-108,8],
    [-32,-128,7],[-29,-136,11],[7,-123,9],[11,-132,7],[15,-110,9],[-41,18,6],[-41,9,7]])tree(s,...g.point(x,z),h)
}

export function infirmary(s){
  const frame=face(s,13.69,-587.14,2.032)
  const site=(x,z)=>{
    const [a,b]=frame.point(x,z)
    return placed(s.level(a,b),a,b,2.032,0)
  }
  main(site(0,0))
  chapel(face(site(23.4,23.73),0,0,-R))
  const corridor=face(site(26.8,7.62),0,0,-R)
  wall(corridor,0,0,11.83,3.38,3.91)
  pitch(corridor,0,3.91,0,11.83,3.38,1.54,slate,stone)
  for(let j=0;j<4;j++)opening(face(corridor,0,1.69),(j-1.5)*2.81,2.11,1.29,1.88,2)
  courtyard(s,site,frame)
  grounds(s,site,frame)
  eyeHospital(s)
  school(s)
}

// Oxfordshire Health Archives, Oxford Eye Hospital: lease from 1894;
// the 1945 photograph gives the gabled ends, rendered walls and bands.
// Historic England, The Fever Wards, Stamford Hospital, fig.9 and
// appendix (Oxford): two two-storey pavilions with central link and
// separate kitchen. Use the early outline in Jericho Study, app.2,
// no.13; omit the later front hut and east link enclosing the yard.
function eyeHospital(s){
  const lime='#d5c8ae',tawny='#a08568'
  const f=placed(s.level(-135.7,-483.55),-135.7,-483.55,-.752,0)
  function pavilion(b,w,d,h){
    b.box(0,h/2-.51,0,w,h+1.02,d,lime)
    b.block(0,0,w,d)
    for(const [y,H] of [[.27,.68],[h/2,.26],[h-.18,.29]])b.box(0,y,0,w+.28,H,d+.28,tawny)
    pitch(b,0,h,0,w,d,d*.33,slate,lime)
    for(const k of sides){
      if(w>10)stack(b,k*(w/2-1.52),h+d*.33-.3,0,2,red)
      const end=face(b,k*w/2,0,k*R)
      if(w<10)continue
      for(const j of sides){
        for(const y of [2.19,h-2.07])sash(end,j*d*.226,y,1.43,2.26,2)
        end.beam(j*d*.519,h,.113,0,h+d*.33+.117,.113,.215,light)
      }
      end.cyl(0,h+1.12,.137,.496,.496,.177,tawny,16,0,R)
      end.cyl(0,h+1.12,.238,.324,.324,.107,pane,16,0,R)
    }
  }
  for(const k of sides){
    const b=face(f,k===1?0:-.74,k===1?-5.23:-22.77)
    pavilion(b,k===1?21.51:19.98,10.39,8.37)
    for(const j of sides){
      const side=face(b,0,j*5.19,j===1?0:pi)
      for(const x of [-8.9,-5.88,-2.92,.16,3.25,6.27,8.84]){
        for(const y of [2.27,6.39]){
          if(x===.16&&y<3)door(side,x,1.39,2.97)
          else sash(side,x,y,1.41,2.31,2)
        }
      }
    }
    const tower=face(b,-3.02,k*6.42,k===1?0:pi)
    pavilion(face(tower,0,0,R),2.67,4.23,8.57)
    const front=face(tower,0,1.34)
    for(const y of [2.29,6.42])opening(front,0,y,1.82,2.11,2)
    for(const j of sides)front.beam(j*2.21,8.57,.093,0,10.04,.093,.154,trim)
    front.cyl(0,9,.115,.286,.286,.18,pane,16,0,R)
  }
  const link=face(f,-7.28,-14,R)
  wall(link,0,0,7.54,3.62,4.14)
  pitch(link,0,4.14,0,7.54,3.62,1.81,slate,stone)
  for(let j=-1;j<=1;j++)sash(face(link,0,1.81),j*2.2,2.41,1.16,1.58,2)
  const kitchen=face(f,-12.13,-14.02)
  wall(kitchen,0,0,6.41,6.03,4.44,red)
  pitch(kitchen,0,4.44,0,6.41,6.03,2.31,tile,red)
  stack(kitchen,-2.53,6.72,0,3,red)
  for(const k of sides)sash(face(kitchen,0,3.02*k,k===1?0:pi),0,2.29,1.31,1.72)
  const grounds=face(s,-135.7,-483.55,-.752)
  grounds.box(.42,-.07,12.41,2.39,.247,25.01,'#c3ad89')
  grounds.box(13.52,-.083,-3.01,3.67,.26,25.37,'#c3ad89')
  grounds.box(7.12,-.087,8.64,13.26,.24,2.37,'#c3ad89')
  grounds.box(-10.86,-.09,3.76,2.11,.249,19.18,'#c3ad89',R)
  grounds.box(-17.91,-.11,-6,2.75,.31,20.83,'#c3ad89')
  const wallFace=face(f,.42,21.6)
  for(const k of sides){
    const w=k>0?20.03:21.2
    const b=face(wallFace,k*(w/2+1.86),0)
    b.box(0,-.07,0,w,1.59,.374,stone)
    b.box(0,.792,0,w,.154,.527,trim)
    b.block(0,0,w,.43,false)
    for(const y of [1.03,1.93])b.box(0,y,0,w,.05,.061,iron)
    for(let i=0;i<Math.floor(w*5);i++)b.box(-w/2+i*.2,1.52,0,.033,1.38,.033,iron)
    wallFace.box(k*1.94,1.02,0,.59,2.86,.6,stone)
    wallFace.box(k*1.94,2.48,0,.76,.239,.74,light)
  }
  // Sign wording follows the lease. Position and lettering inferred.
  wallFace.sign('OXFORD EYE HOSPITAL',-4.61,1.58,.13,3.29,.516,'#2f3b37',trim)
  for(const [x,z,h] of [[-18,7,8],[-16,16,6],[-13,18,9],[-9,17,7],[8,18,6],[18,-1,7],[17,-13,8]])tree(s,...grounds.point(x,z),h)
}

// 119A Walton Street, HE 1047104. Earth 51:23 and 340:30 show the
// canted bay and gabled porch. Exclude the later flat-roof side infill.
function school(s){
  const f=placed(s.level(-125,-442),-125,-442,-.794,0),cream='#d8cbb1',dress='#bd9d7b'
  function block(b,w,d,h,r){
    b.box(0,h/2-.52,0,w,h+1.04,d,cream)
    b.block(0,0,w,d)
    pitch(b,0,h,0,w,d,r,slate,cream)
    b.box(0,h-.114,0,w+.16,.167,d+.28,dress)
  }
  function lattice(b,x,y,w,h){
    opening(b,x,y,w,h,2,0,dress)
    const count=6
    for(let i=0;i<count;i++)for(const k of sides){
      const v=y-h/2+(i+.5)*h/count
      for(const j of sides){
        const a=x+w*.25*k
        b.beam(a,v-j*h/(2*count),.178,a+k*.189*w,v,.178,.027,trim)
        b.beam(a,v-j*h/(2*count),.178,a-k*.189*w,v,.178,.027,trim)
      }
    }
  }
  const apron=face(s,-125,-442,-.794)
  apron.box(.18,-.071,1.14,12.72,.237,2.67,ash)
  const hall=face(f,-1.33,-14.61,R)
  block(hall,18.62,7.74,5.29,4.93)
  block(face(f,2.22,-3.22),6.56,6.44,6.91,3.06)
  const gable=face(f,-3.16,-2.84,R)
  block(gable,5.78,4.34,7.33,3.67)
  stack(f,-1.72,9.29,-3.38,2,dress)
  stack(f,4.44,9.79,-3.22,2,dress)
  const oriel=face(f,-3.16,.05)
  oriel.box(0,1.42,.37,2.42,3.96,.74,dress)
  for(const [x,z,a,w] of [[0,1.11,0,1.54],[-.979,.66,-.811,1.24],[.979,.66,.811,1.24]]){
    const b=face(oriel,x,z,a)
    b.box(0,1.56,-.29,w,4.16,.58,cream)
    lattice(b,0,2.17,w*.72,1.93)
    b.box(0,3.43,.025,w+.14,.22,.234,dress)
    for(const j of [-1,0,1])b.box(j*w/3,3.84,0,w/5,.46,.264,dress)
  }
  lattice(oriel,0,5.83,1.46,2.08)
  for(const y of [2.23,5.69])lattice(f,.67,y,1.23,1.52)
  const porch=face(f,3.81,.91)
  block(face(porch,0,-.99,R),2.17,2.83,3.19,1.84)
  door(porch,0,1.48,2.69)
  arch(porch,0,2.72,.92,.459,.193,.19,dress)
  for(const k of sides){
    porch.beam(0,5.12,.18,1.52*k,3.17,.18,.178,trim)
    oriel.beam(0,11.09,.15,2.27*k,7.33,.15,.198,trim)
    const side=face(hall,0,k*3.86,k===1?0:pi)
    for(let i=-2;i<=2;i++){
      const a=face(side,3.57*i,0)
      lattice(a,0,2.73,1.47,2.38)
      a.box(0,5.61,-.92,2.41,2.32,1.85,cream)
      pitch(face(a,0,-1.11,R),0,6.77,0,2.56,2.49,1.48,slate,cream)
      lattice(a,0,5.96,1.17,1.54)
    }
  }
}
