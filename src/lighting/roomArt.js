// Painted elevations for non-enterable rooms. One square spans about
// 4.3 × 3.3 m. Keep both returns distinct and the two free-standing
// elevations transparent down to their feet. The room shader places
// them in metres, casts the sightline and lights the furnishings.
//
// Original studies. Taunt POX0104141 and 0103813 establish the different
// registers at the Roebuck. For a dining-room precedent see Bedford
// Lemere BL16201 (1900), table linen, bent backs, palms and hanging lights.
// The grouped pictures, wire and mantel china in POX0071810 (Cote House,
// sale catalogue 1920, later comparison only) inform the drawing room.
// All plans, uses within a floor, colours and individual objects inferred.
export const roomWidth=2048,roomHeight=3072

const oak=0x815032,walnut=0x502f21,honey=0xb67c47,ebony=0x31201a,ink=0x201918
const gilt=0xdbad58,brass=0x93612d,cream=0xf0e4c9,linen=0xd3c7ae,ecru=0xa59b85
const tileBlue=0x446275,slate=0x3b4b51,iron=0x393635,pewter=0x999a8e,green=0x375041
const claret=0x79312a,moss=0x727944,ochre=0xc19859,teal=0x2e6363

function tint(c,k){
  return (Math.min(255,(c>>16)*k)<<16)|(Math.min(255,((c>>8)&255)*k)<<8)|Math.min(255,(c&255)*k)
}
function draught(bytes,width){
  // Same contiguous tile order in a single WebGPU map or a stack
  // of independently filtered WebGL layers.
  const stride=width/256
  let start
  function tile(index){
    start=(Math.floor(index/stride)*width+index%stride)*256
  }
  function rect(x,y,w,h,c){
    const a=Math.max(0,Math.round(x)),b=Math.min(256,Math.round(x+w)),v=Math.min(256,Math.round(y+h))
    for(let j=Math.max(0,Math.round(y));j<v;j++){
      let k=4*(start+j*width+a)
      for(let i=a;i<b;i++){
        bytes[k++]=c>>16;bytes[k++]=(c>>8)&255;bytes[k++]=c&255;bytes[k++]=255
      }
    }
  }
  function oval(x,y,w,h,c){
    for(let i=-h;i<=h;i++){
      const r=w*Math.sqrt(1-(i/(h+.3))**2)
      rect(x-r,y+i,2*r+1,1,c)
    }
  }
  function line(x,y,a,b,c,d=1){
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-a),Math.abs(y-b))))
    for(let i=0;i<=n;i++)rect(x+(a-x)*i/n,y+(b-y)*i/n,d,d,c)
  }
  // Top-to-bottom profile. Twin highlights are useful at this scale
  // for distinguishing a glass chimney from the brass socket below.
  function turned(x,y,profile,c,polish=false){
    for(let i=1;i<profile.length;i++){
      const [t,w]=profile[i-1],[b,u]=profile[i]
      for(let j=t;j<b;j++){
        const r=w+(u-w)*(j-t)/(b-t)
        rect(x-r,y+j,2*r,1,tint(c,.59))
        rect(x-r+1,y+j,r*1.6,1,c)
        if(r>2)rect(x-r*.49,y+j,1,1,polish?cream:tint(c,1.38))
        if(polish&&r>4)rect(x+r*.71,y+j,1,1,tint(c,1.32))
      }
    }
  }
  function bead(x,y,w,h,c){
    rect(x,y,w,h,tint(c,.58));rect(x+1,y+1,w-2,h-2,c)
    rect(x+2,y+1,w-4,1,tint(c,1.49));rect(x+1,y+2,1,h-4,tint(c,1.16))
  }
  function shelf(x,y,w,c=oak){
    rect(x,y,w,4,tint(c,.54));rect(x-1,y-1,w+1,3,c);rect(x-1,y-1,w+1,1,tint(c,1.5))
  }
  function field(x,y,w,h,c){
    bead(x,y,w,h,c);rect(x+3,y+3,w-6,h-6,tint(c,.65));bead(x+5,y+5,w-10,h-10,c)
  }
  return {tile,rect,oval,line,turned,bead,shelf,field}
}

export function roomArt(bytes,width){
  const {tile,rect,oval,line,turned,bead,shelf,field}=draught(bytes,width)
  function picture(x,y,w,h,subject=false,frame=brass){
    line(x+3,y,x+w/2,y-9,walnut);line(x+w/2,y-9,x+w-3,y,walnut)
    rect(x+2,y+3,w+1,h+1,walnut);bead(x,y,w,h,frame)
    rect(x+3,y+3,w-6,h-6,cream);rect(x+5,y+5,w-10,h-10,subject===true?0x604c3b:0x94a5a3)
    if(subject==='river'){
      // A low punt passing the willow. Keep the pole as a broken
      // reflection against the silver water.
      const bank=y+Math.round(h*.54),a=x+Math.round(w*.53)
      rect(x+5,y+5,w-10,bank-y-5,0xccc1a2)
      for(let j=5;j<w-5;j++){
        const rise=3+2*Math.sin(j*.31)
        rect(x+j,bank-rise,1,rise+1,0x72724c)
        if(j%2===0)rect(x+j,bank+1,1,rise,0x637163)
      }
      line(x+11,bank+4,x+15,bank-11,walnut,2)
      for(let j=0;j<7;j++){
        const v=bank-9-3*Math.sin(j*.53)
        oval(x+8+2*j,v,3,4,j<3?green:moss)
        line(x+8+2*j,v,x+7+2*j,v+7+j%3,green)
      }
      rect(a-7,bank+7,18,2,walnut);line(a-8,bank+6,a+10,bank+6,brass)
      line(a+10,bank+9,a+3,bank-9,ink)
      rect(a+4,bank,3,6,slate);oval(a+5,bank-2,1,2,walnut);rect(a+3,bank-4,5,1,cream)
      for(let j=0;j<3;j++)rect(a-4+3*j,bank+10+j,8-j*2,1,slate)
    }else if(subject==='bridge'){
      // Sepia etching of an arched bridge and gate tower.
      rect(x+5,y+5,w-10,h-10,linen)
      const base=y+h-10
      for(let j=6;j<w-6;j+=2)line(x+j,base,x+j,base-3-(j*7)%9,ecru)
      rect(x+5,base-8,w-10,9,walnut);rect(x+5,base-7,w-10,4,honey)
      for(let j=12;j<w-10;j+=12)oval(x+j,base,5,4,linen)
      rect(x+12,base-19,9,11,brass);rect(x+12,base-19,2,11,ebony)
      for(let j=12;j<=20;j+=4)rect(x+j,base-21,2,3,walnut)
      rect(x+16,base-16,2,4,walnut)
      for(let j=6;j<w-10;j+=5)rect(x+j,base+1+j%3,4,1,brass)
    }else if(subject==='herbarium'){
      rect(x+5,y+5,w-10,h-10,0xd9c8a7)
      const a=x+Math.round(w/2),b=y+h-9
      for(const k of [-1,1]){
        line(a,b,a+8*k,b-20,green)
        for(let j=1;j<=4;j++)oval(a+k*(2*j+2),b-j*4,3,1,moss)
        for(let j=0;j<6;j++)oval(a+8*k+4*Math.sin(j*1.047),b-20+3*Math.cos(j*1.047),2,2,k<0?claret:tileBlue)
        oval(a+8*k,b-20,2,2,gilt)
      }
    }else if(subject){
      const a=x+w/2,b=y+h*.44,r=Math.round(w*.14)
      oval(a-1,b-2,r+1,r+3,ebony);oval(a+1,b,r-1,r,honey)
      rect(a-r+2,b+r-1,2*r-3,6,linen)
      for(let i=0;i<r+1;i++)rect(a-w*.3+i,y+h-6-i,w*.6-2*i,1,ink)
      line(a,b+r,a+2,b+r+5,cream,2)
    }else{
      const base=y+h-5
      for(let j=5;j<w-5;j++){
        const v=Math.min(h-10,Math.round((h-10)*(.47+.16*Math.sin(.2*j))))
        rect(x+j,base-v,1,v,moss);rect(x+j,base-v*.44,1,v*.44,0x374637)
      }
      const a=x+Math.round(w*.36),b=y+Math.round(h*.48)
      rect(a-4,b,10,6,linen);rect(a+2,b-6,3,8,ecru);line(a+2,b-6,a+3,b-10,ebony)
      rect(a-5,b-1,7,2,claret)
    }
  }
  function door(x,c=oak,open=false){
    rect(x-6,83,69,173,ebony);bead(x-5,80,67,176,c);shelf(x-8,79,72,c)
    if(open){
      rect(x,86,56,170,ink);rect(x+14,103,42,145,0x72604e);rect(x+16,105,40,5,walnut)
      rect(x+17,127,24,67,ebony);rect(x+18,128,22,65,0x869495)
      rect(x+28,127,2,67,walnut);rect(x+17,157,24,2,walnut)
      rect(x+6,194,50,54,0x422c25)
    }
    const w=open?25:55
    bead(x,86,w,170,c)
    for(const u of [x+2,x+w/2])for(const [v,h] of [[90,77],[173,73]])field(u,v,w/2-2,h,c)
    rect(x+w-8,163,4,10,ebony);oval(x+w-7,167,2,2,gilt);rect(x+w-7,166,1,1,cream)
  }
  function clock(x,y){
    bead(x-13,y-24,26,24,walnut);oval(x,y-23,12,8,walnut)
    oval(x,y-17,10,11,brass);oval(x,y-17,8,9,cream)
    for(let i=0;i<12;i++)rect(x+6*Math.sin(i*.524),y-17-7*Math.cos(i*.524),1,1,iron)
    line(x,y-17,x-4,y-20,ink);line(x,y-17,x+1,y-24,ink)
    shelf(x-15,y-4,30,walnut)
  }
  function vase(x,y,c=tileBlue){
    turned(x,y,[[ -22,5],[-20,6],[-18,3],[-14,3],[-11,7],[-7,7],[-2,4],[0,5]],c,true)
    rect(x-6,y-11,12,2,cream);rect(x-5,y-3,10,1,gilt)
  }
  function grate(x,c=walnut,stove=false){
    rect(x+1,150,106,106,ebony);field(x,151,103,105,c)
    shelf(x-3,149,110,c);shelf(x-5,145,114,c)
    rect(x+12,168,79,88,iron)
    for(const u of [x+14,x+79])for(let j=0;j<7;j++){
      const v=171+11*j
      bead(u,v,10,10,stove?pewter:teal);oval(u+4,v+4,2,2,stove?slate:ochre)
    }
    if(stove){
      field(x+24,187,53,66,iron)
      for(const v of [190,221]){
        bead(x+49,v,24,26,iron)
        line(x+53,v+5,x+61,v+5,pewter,2)
      }
      for(let v=194;v<250;v+=5)rect(x+29,v,17,2,ink)
      shelf(x+18,186,65,iron)
    }else{
      oval(x+51,203,25,24,ink);rect(x+26,203,51,51,ink)
      for(let j=0;j<9;j++)oval(x+31+5*j,239-(j*7)%9,3,3,j%3?iron:claret)
      for(let v=226;v<251;v+=6)rect(x+29,v,46,2,0x675851)
      for(const u of [x+29,x+72]){rect(u,223,3,32,brass);oval(u+1,222,2,3,gilt)}
    }
    rect(x-3,253,111,3,slate)
  }
  function chest(x,y,w,n=3,c=oak){
    rect(x+4,y+4,w-8,252-y,ebony);rect(x,y,w,249-y,walnut)
    shelf(x-2,y-1,w+4,c)
    const h=(244-y)/n
    for(let j=0;j<n;j++){
      const v=y+4+j*h
      bead(x+2,v,w-4,h-1,c)
      for(const u of [x+w*.24,x+w*.76]){
        oval(u,v+h*.5,3,2,ebony);rect(u-2,v+h*.5-1,5,1,gilt)
      }
    }
  }
  function books(x,y,w,i=0){
    for(let j=0;x<w-2;j++){
      const h=13+(5*j+i)%9,d=2+(j*3+i)%5
      rect(x,y-h,d,h,[claret,walnut,moss,slate,oak,teal,ebony][(i+j)%7])
      rect(x,y-h+2,d,1,gilt);rect(x,y-3,d,1,brass)
      if(d>3)rect(x+1,y-h+5,d-1,3,j%2?ink:linen)
      x+=d+1
    }
  }
  function folios(x,y,n){
    for(let j=0;j<n;j++){
      const u=x+(j*3)%5,v=y-j*6
      rect(u,v-6,23,6,j%2?teal:claret);rect(u+2,v-5,21,4,ecru)
      rect(u+1,v-4,21,1,cream);rect(u,v-5,1,4,gilt)
    }
  }
  function stock(x,y,w,type){
    rect(x,y,w,256-y,walnut);shelf(x-3,y-4,w+6)
    const n=type==='books'?5:3,h=Math.floor((183-y)/n)
    for(let j=0;j<n;j++){
      const v=y+(j+1)*h
      rect(x+3,v-h+2,w-6,h-2,ink)
      if(type==='books')books(x+5,v-1,x+w-7,2*j)
      if(type==='files'){
        for(let u=x+6;u<x+w-12;u+=10){
          const height=h-5-(u+j)%5
          rect(u,v-height,9,height,((u+j)%3?oak:moss));rect(u+1,v-height+4,7,6,linen)
          rect(u+2,v-height+6,4,1,walnut);oval(u+4,v-6,2,2,ebony)
        }
      }
      if(type==='linen')for(let u=x+6;u<x+w-22;u+=24){
        for(let m=0;m<(u*2+j)%3+3;m++){
          const c=[cream,ecru,linen,tileBlue][(m+j+u)%4]
          bead(u,v-6*m-6,23,6,c);rect(u+19,v-6*m-5,1,3,brass)
        }
      }
      if(type==='china')for(let u=x+16;u<x+w-10;u+=23){
        if(j===2&&u>x+w*.48){tea(u,v-1);continue}
        if(j===1&&u<x+22){vase(u,v-1,green);continue}
        const rim=j===0?tileBlue:teal
        oval(u,v-13,10,12,linen);oval(u,v-13,8,10,rim);oval(u,v-13,7,9,cream)
        for(let k=0;k<6;k++)oval(u+5*Math.sin(k*1.047),v-13+6*Math.cos(k*1.047),1,1,rim)
        oval(u,v-13,2,2,rim)
      }
      if(type==='bar')for(let u=x+10;u<x+w-8;u+=11)bottle(u,v-1,j+u)
      shelf(x+1,v,w-2)
    }
    chest(x,185,w)
  }
  function bottle(x,y,j){
    const c=[green,slate,walnut,0x624226,teal][j%5],h=17+j%6
    turned(x,y,[[-h,2],[-h+5,2],[-h+7,4],[-1,4],[0,3]],c,true)
    rect(x-2,y-h,4,2,brass);rect(x-3,y-11,6,6,j%2?linen:ochre);rect(x-2,y-9,4,1,walnut)
  }
  function glass(x,y){
    oval(x,y-10,3,4,pewter);rect(x-2,y-13,1,5,cream)
    rect(x,y-7,1,6,linen);rect(x-2,y-1,5,1,cream)
  }
  function tea(x,y){
    oval(x+8,y-8,4,4,cream);oval(x+8,y-8,2,3,slate)
    turned(x,y,[[-13,8],[-10,8],[-4,6],[-2,4],[0,5]],linen,true)
    rect(x-7,y-11,14,2,tileBlue);rect(x-11,y-2,22,2,cream)
  }
  function pot(x,y,tall=false){
    const m=tall?2.1:1
    for(let j=0;j<13;j++){
      const d=(j-6)*6*m,h=m*(31+((7*j)%11)-Math.abs(j-6)*2)
      let a=x,b=y-17
      for(let i=1;i<=14;i++){
        const t=i/14,u=x+d*t,v=y-17-h*t*(1.86-t)
        line(a,b,u,v,green,2)
        if(i>2&&i<13)for(const k of [-1,1]){
          const tip=tall?6:4
          line(a,b,a+tip*k,b+tip+2,(i+j)%3?0x44562c:moss,2)
        }
        a=u;b=v
      }
    }
    turned(x,y,[[-23,15],[-20,15],[-18,13],[-1,9],[0,9]],tall?oak:0x9c5136)
    rect(x-14,y-21,28,2,honey)
    if(tall)for(let i=-2;i<3;i++)line(x+6*i,y-20,x+4*i,y-1,walnut)
  }
  function lamp(x,y){
    turned(x,y,[[-38,3],[-26,4],[-20,2]],linen,true)
    turned(x,y,[[-26,4],[-17,10],[-14,9]],cream,true)
    turned(x,y,[[-15,4],[-11,6],[-8,5],[-6,2],[-3,3],[0,10]],brass,true)
  }
  function pendant(x,drop,arms=0){
    turned(x,0,[[0,10],[4,6],[7,3],[drop-10,2],[drop,6]],brass,true)
    if(arms)for(const s of [-1,1]){
      line(x,drop,x+s*arms,drop-7,brass,3)
      turned(x+s*arms,drop,[[-8,3],[-4,5],[5,9],[7,10]],linen,true)
    }
    turned(x,drop,[[0,4],[2,8],[10,11],[17,9],[19,4]],cream,true)
    rect(x-9,drop+3,18,1,gilt)
  }
  // Sliding pendant on a weighted cord. The metal hat reflects light
  // onto a work bench. A second strap carries the counterweight.
  function workLight(x,y){
    bead(x-12,0,23,6,iron);oval(x,7,5,5,brass);oval(x,7,3,3,walnut)
    line(x-5,7,x-5,31,ink);turned(x-5,31,[[0,2],[4,4],[15,4],[17,2]],brass,true)
    line(x+5,7,x+5,y-18,ink,2);line(x+5,y-18,x,y-12,walnut,2)
    turned(x,y,[[-14,4],[-9,7],[-7,7],[1,17],[3,17]],teal)
    turned(x,y,[[3,8],[11,7],[14,3]],cream,true)
    rect(x-17,y+2,34,2,brass)
  }
  function table(x,w,cloth=false,y=195){
    for(const u of [x+6,x+w-7]){
      turned(u,y,[[3,4],[13,4],[15,2],[17,4],[22,3],[250-y,2],[253-y,3],[256-y,2]],oak)
    }
    bead(x+2,y+1,w-4,10,walnut);shelf(x-1,y,w+2)
    if(cloth){
      rect(x-3,y-1,w+6,30,linen)
      for(let i=0;i<w+6;i+=3){
        const v=29+Math.round(3*Math.cos(i*.18))
        rect(x-3+i,y,3,v,tint(linen,.88+.13*Math.sin(i*.32)))
        rect(x-3+i,y+v-4,3,2,cream)
      }
      for(const u of [x-3,x+w-4])rect(u,y+1,7,41,ecru)
      rect(x-3,y-2,w+6,3,cream)
    }
  }
  function seat(x,c=oak){
    for(const u of [x+1,x+27]){
      line(u,184,u,218,walnut,3);line(u,218,u+(u<x+12?-2:2),253,oak,3)
      rect(u,186,1,26,honey)
    }
    oval(x+15,184,14,6,oak);oval(x+15,186,11,4,c)
    for(let i=0;i<5;i++)line(x+6+i*5,188,x+8+i*4,217,walnut,2)
    bead(x-1,217,34,7,c);rect(x+2,238,26,2,walnut)
  }
  function couch(x,c,w=73){
    for(const u of [x+6,x+w-9])rect(u,222,4,34,walnut)
    oval(x+w/2,193,w*.49,17,c);bead(x+2,192,w-4,49,c)
    for(let i=8;i<w-4;i+=9)for(let j=0;j<3;j++)oval(x+i+3*(j%2),196+j*6,1,1,brass)
    for(const u of [x+3,x+w-4]){oval(u,211,6,6,oak);bead(u-3,209,7,30,walnut)}
    bead(x+6,217,w-12,11,tint(c,1.2));shelf(x+2,240,w-4,walnut)
  }
  function desk(x,w){
    table(x,w);chest(x+2,200,w*.28,3,walnut)
    bead(x+12,193,w-19,2,green);folios(x+4,192,2)
    rect(x+w*.47,191,19,2,cream);rect(x+w*.5,189,13,2,linen)
    bead(x+w-20,184,8,9,teal);line(x+w-16,185,x+w-7,166,ebony,2)
  }
  function wash(x){
    table(x,56,false,189);shelf(x,213,56)
    turned(x+18,187,[[-10,13],[-7,12],[-2,7],[0,6]],cream,true)
    rect(x+5,177,26,2,tileBlue);oval(x+49,172,5,6,linen);oval(x+49,172,3,4,ecru)
    turned(x+41,187,[[-23,7],[-21,6],[-15,4],[-10,8],[-4,8],[-1,6],[0,7]],cream,true)
    rect(x+33,179,16,1,tileBlue);rect(x+4,186,12,22,linen);rect(x+4,204,12,2,teal)
  }
  function bed(x,c){
    rect(x+1,219,124,5,iron);rect(x+4,205,118,15,ecru)
    oval(x+28,201,21,7,cream);rect(x+3,204,118,7,linen)
    rect(x+49,202,73,27,c)
    for(let i=0;i<70;i+=4)rect(x+49+i,203,2,26,tint(c,.81))
    for(let j=0;j<3;j++)rect(x+52+j*4,203,2,26,linen)
    for(const [i,u] of [x,x+123].entries()){
      rect(u,177+15*i,4,79-15*i,iron);rect(u,177+15*i,1,69-15*i,pewter)
      oval(u+1,174+15*i,4,5,gilt);oval(u,172+15*i,1,1,cream)
      rect(u-1,185+15*i,6,3,brass)
    }
  }
  function mirror(x,y){
    oval(x+2,y,24,34,ebony);oval(x,y,24,34,oak);oval(x,y,21,31,gilt)
    oval(x,y,20,30,slate);oval(x,y-4,19,26,0x8c9d96)
    line(x-17,y+2,x+7,y-26,linen,2);line(x-15,y+6,x+9,y-21,pewter,3)
  }
  function piano(x){
    bead(x,146,101,103,walnut);shelf(x-2,144,105,walnut)
    for(let j=0;j<3;j++)field(x+3+j*32,150,31,32,oak)
    for(let i=0;i<2;i++){
      rect(x+35+16*i,161,15,19,cream)
      for(let j=0;j<4;j++)rect(x+36+16*i,164+4*j,12,2,pewter)
    }
    rect(x+4,185,93,6,cream)
    for(let i=0;i<44;i++)if(i%7!==2&&i%7!==6)rect(x+5+2*i,185,1,4,ink)
    shelf(x,192,101,ebony);field(x+11,198,79,48,walnut)
    for(const u of [x+5,x+93])turned(u,194,[[0,4],[11,3],[18,5],[52,2],[62,4]],oak)
    for(const u of [x+42,x+55])rect(u,239,5,9,gilt)
  }
  function parcel(x,y,w,h,c){
    bead(x,y,w,h,c)
    rect(x+w*.3,y,1,h,linen);rect(x,y+h*.49,w,1,linen)
    rect(x+w*.46,y+h*.19,10,6,cream);rect(x+w*.49,y+h*.26,6,1,walnut)
  }
  function cage(x,y,w){
    for(let i=2;i<w;i+=5){
      rect(x+i,y,1,181-y,gilt)
      if(i%4===2)rect(x+i-1,y+4,3,2,honey)
    }
    for(let j=0;j<4;j++)rect(x,y+8*j,w,1,brass)
    for(const u of [x,x+w-4]){
      turned(u+2,y,[[0,4],[6,4],[7,2],[174-y,2],[181-y,5]],walnut)
      oval(u+2,y-5,4,5,gilt)
    }
    shelf(x-2,y-3,w+4,walnut)
    bead(x,180,w,76,walnut)
    for(let j=0;j<3;j++)field(x+3+j*w/3,190,w/3-6,56,oak)
    shelf(x-4,179,w+8,ebony)
  }
  function machine(x){
    table(x-8,69)
    oval(x+24,233,17,18,iron);oval(x+24,233,14,15,walnut)
    for(let j=0;j<10;j++)line(x+24,233,x+24+15*Math.sin(.628*j),233+16*Math.cos(.628*j),brass)
    rect(x,189,48,5,iron);rect(x+30,167,9,24,ink);oval(x+30,169,8,6,ink)
    bead(x+7,163,26,8,ink);rect(x+6,166,3,21,iron);rect(x+6,185,1,5,pewter)
    oval(x+42,168,3,12,iron);rect(x+40,169,2,4,pewter);line(x+12,165,x+32,165,gilt)
    for(let i=0;i<4;i++)rect(x-10+i*6,190-i,6,24+4*i,i%2?teal:green)
  }
  function salon(x){
    table(x,76,true);tea(x+16,192);glass(x+29,192);vase(x+45,192,teal);glass(x+65,192)
    for(let j=-2;j<=2;j++){
      line(x+45,170,x+45+4*j,159+j*j,green)
      oval(x+45+4*j,159+j*j,3,3,j%2?claret:ochre)
    }
  }
  function stair(){
    for(let i=0;i<13;i++){
      const x=35+i*14,y=252-i*12
      rect(x,y,14,256-y,walnut);shelf(x-2,y,16)
      rect(x+2,y-63,3,63,oak);rect(x+2,y-58,1,40,honey)
      oval(x+3,y-26,3,4,walnut)
    }
    line(30,189,215,30,walnut,6);line(30,188,215,29,honey,2)
    for(const [u,v] of [[28,182],[208,26]]){
      bead(u,v,9,74,oak);oval(u+4,v-6,6,7,honey)
    }
  }

  // West End Woollen Factory, NHLE 1213992. Witney Wool Trail, stop 23
  // describes hand weaving here. Keep out the overhead steam drive of
  // the separate power-loom shed (Taunt POX0122128, 1898). Compare the
  // large hand wheel of the West End quilling frame in POX0440862, an
  // undated, probably later reference. Frame and cloth check inferred.
  function handloom(){
    // Splayed oak feet, heddle rails and suspended reed.
    for(const x of [17,169]){
      bead(x,63,10,193,oak);bead(x-4,248,19,8,walnut)
      for(const y of [77,168,235])oval(x+4,y,2,2,ebony)
    }
    bead(11,67,173,11,walnut);bead(14,66,168,6,honey)
    for(const x of [37,147]){
      line(x,76,x+4,121,ink,2);line(x+9,76,x+5,121,linen)
      oval(x+4,77,5,5,brass);oval(x+4,77,2,2,ink)
    }
    for(let x=41;x<155;x+=2){
      const c=x%14===1?tileBlue:x%4===1?ecru:linen
      rect(x,119,1,45,c);line(x,162,Math.round(98+(x-98)*1.07),174,c)
    }
    for(const y of [114,124,155,164])bead(32,y,131,5,oak)
    for(const x of [31,157])bead(x,83,7,90,walnut)
    bead(12,168,171,11,walnut);shelf(16,167,166)
    // Shuttle, cloth falling over the breast beam, striped selvedge.
    oval(93,163,15,3,honey);rect(84,162,18,2,ink);rect(87,162,12,1,cream)
    rect(39,170,118,36,linen);rect(39,170,118,6,cream)
    for(let x=39;x<157;x+=9)rect(x,177,2,29,ecru)
    for(const y of [182,185,198,200])rect(39,y,118,2,tileBlue)
    rect(39,203,118,4,0x92826c)
    bead(11,206,173,7,oak);bead(18,231,156,8,walnut)
    for(let j=0;j<4;j++)line(73+14*j,213,64+17*j,253,oak,4)
    // Hand wheel driving the small winding spindle.
    for(const x of [192,242])bead(x,207,5,49,oak)
    shelf(187,206,65);bead(214,154,6,52,walnut)
    for(let j=0;j<40;j++){
      const p=j*Math.PI/20,q=(j+1)*Math.PI/20
      const x=216+30*Math.cos(p),y=163+36*Math.sin(p)
      line(x,y,216+30*Math.cos(q),163+36*Math.sin(q),oak,4)
      if(j%5===0)line(x,y,216,163,honey,2)
    }
    oval(217,164,5,6,walnut);oval(217,164,2,3,brass)
    line(217,164,230,152,iron,2);oval(231,153,2,3,honey)
    line(248,164,204,202,linen);rect(193,201,19,2,iron)
    turned(199,205,[[-8,5],[-6,4],[-2,4],[0,5]],cream)
  }

  // Ground colour, trim, wallpaper/dado. Only the back has a mantel
  // when the door clears it on the return. Keep the utility rooms bare.
  const finishes=[
    [0xb19379,claret,1],[0x818674,moss,2],[0xd4c4a4,tileBlue,3],[0xb2ad8e,green,0],
    [0x906244,walnut,2],[0xd1b795,teal,1],[0x8e8372,claret,2],
    [0xb9a895,slate,0],[0xb8aa91,claret,1],[0xa49780,walnut,0],
    [0x92936c,green,1],[0x917c67,oak,2],[0x9aa49c,slate,0],[0xbab096,oak,2],
    [0xa8957a,iron,0],[0xcbbd9b,green,1],[0xb6a383,ebony,0],[0xb79e7e,oak,2]
  ]
  function wall(i){
    const [colour,c,decor]=finishes[i]
    rect(0,0,256,256,colour)
    if(decor===1){
      const fibre=tint(colour,.82)
      for(let v=22;v<249;v+=18)for(let u=v%36;u<256;u+=36){
        for(const k of [-1,1]){
          line(u,v+8,u+8*k,v,fibre);line(u,v-8,u+8*k,v,fibre)
          oval(u+3*k,v-2,1,2,fibre);oval(u+3*k,v+2,2,1,fibre)
        }
        oval(u,v,1,2,tint(colour,.69));oval(u+18,v,1,1,fibre)
      }
    }
    if(decor===2){
      rect(0,157,256,99,walnut)
      for(let u=1;u<256;u+=32)field(u,166,30,71,oak)
      shelf(0,157,256,walnut);rect(0,152,256,2,gilt)
    }
    if(decor===3){
      rect(0,140,256,116,pewter)
      for(let u=0;u<256;u+=9)for(let v=142;v<246;v+=11){
        rect(u,v,8,10,v===142?tileBlue:linen)
        if(v===142)oval(u+4,v+4,2,2,linen)
      }
    }
    rect(0,0,256,4,cream);rect(0,4,256,3,ecru)
    if(decor===1||decor===2){
      rect(0,7,256,12,c)
      for(let u=0;u<256;u+=10){
        oval(u,12,3,3,tint(c,1.5));oval(u,12,1,1,ochre)
        line(u+2,14,u+8,10,ochre)
      }
      rect(0,19,256,2,linen);rect(0,21,256,2,walnut)
      shelf(0,41,256,c)
    }
    rect(0,245,256,11,walnut);rect(0,245,256,2,tint(c,1.33))
    rect(0,253,256,3,ebony)
  }
  for(let i=0;i<finishes.length;i++){
    const page=5*i
    tile(page);wall(i)
    switch(i){
      case 0: // Parlour
        grate(85);picture(119,75,42,57,true);vase(91,144);vase(182,144);clock(136,144)
        chest(9,187,61);folios(23,186,3);break
      case 1: // Music room
        piano(82);picture(107,80,62,46,'river');pot(45,256,true);vase(170,143)
        picture(209,95,31,38,true);break
      case 2: // Scullery range
        grate(28,iron,true);stock(159,75,79,'china');bottle(47,144,2)
        shelf(29,103,90);vase(53,102,teal);tea(100,102);break
      case 3: // Dairy or cottage kitchen
        stock(12,61,100,'china');door(170,oak,true)
        shelf(111,129,51);bottle(121,127,3);bottle(147,128,6);break
      case 4: // Taproom
        stock(9,69,78,'bar');mirror(125,106);stock(165,69,81,'bar')
        shelf(86,144,80,walnut);bottle(99,143,5);bottle(149,143,9);break
      case 5: // Dining room
        door(20,walnut,true);picture(138,73,78,56,'bridge')
        chest(117,178,111,2,walnut);vase(131,177);vase(216,177);clock(174,177);break
      case 6: // Hotel lounge
        picture(19,79,57,51,'herbarium');grate(98);mirror(149,99);vase(107,144);vase(188,144)
        couch(7,tileBlue);break
      case 7: // Lodging room
        door(32);chest(138,166,78,5);picture(158,96,37,43,true,oak)
        folios(148,165,2);lamp(205,165);break
      case 8: // Guest room
        field(13,74,63,182,oak);shelf(10,73,69);rect(62,148,4,5,gilt)
        mirror(157,124);chest(116,167,84,4,walnut);vase(131,166,teal);break
      case 9: // Unpapered garret
        for(const x of [31,208])bead(x,0,13,256,walnut)
        shelf(0,37,256,walnut);line(41,82,83,43,oak,7);door(120,oak)
        parcel(22,213,62,43,honey);parcel(32,183,45,30,oak);break
      case 10: // College sitting room
        grate(26);clock(73,144);picture(34,62,36,45,true);picture(78,71,43,32)
        picture(52,112,25,23);picture(84,110,21,25,true);door(174,walnut,true)
        vase(43,144);vase(116,144);break
      case 11: // Library
        stock(8,49,72,'books');stock(80,49,71,'books');picture(177,68,56,61,true)
        chest(164,187,81);folios(192,186,4);break
      case 12: // Accounts
        stock(11,60,62,'files');picture(98,79,49,38,'bridge',ebony);door(175)
        shelf(78,152,80);clock(133,151);folios(82,151,3);break
      case 13: // Banking hall
        field(16,81,53,104,iron);oval(40,133,14,15,slate);oval(40,133,5,6,brass)
        for(let j=0;j<6;j++)line(40,133,40+12*Math.cos(j*1.047),133+12*Math.sin(j*1.047),pewter)
        door(153,walnut);clock(181,75);break
      case 14: // Merchant's warehouse
        stock(120,49,65,'linen');stock(185,49,65,'files')
        for(const v of [92,138,184,230]){
          for(let j=0;j<3;j++)parcel(10+j*32,v-28-(v+j*7)%14,30,28+(v+j*7)%14,j===1?honey:oak)
          shelf(5,v,105)
        }
        for(const u of [5,109])rect(u,49,4,207,ebony)
        break
      case 15: // Dressmaker
        stock(9,64,78,'linen');mirror(147,120);chest(112,169,67,4)
        // Canvas form, pin cushion and a strip of braid.
        turned(217,256,[[-138,4],[-130,5],[-126,17],[-108,13],[-97,9],[-81,14],[-74,14],[-73,2],[-6,2],[0,17]],ochre)
        rect(207,157,20,3,walnut);oval(134,164,6,4,claret);break
      case 16: // Joiner's bench
        door(21,oak,true);shelf(111,91,136)
        for(let j=0;j<8;j++){
          const x=121+16*j
          rect(x,94,2,29,iron);bead(x-2,92,7,13,walnut)
          if(j%3===0)rect(x-5,119,12,5,slate)
        }
        for(let i=0;i<4;i++)line(118+9*i,249,151+9*i,137,i%2?oak:honey,7)
        break
      case 17: // Stair lobby, upper landing
        door(15,oak);picture(123,75,37,46,true);stair();break
    }
    tile(page+1);wall(i)
    if([0,2,4,6,8,11,13,15].includes(i))door(72,i===13?walnut:oak,i===4||i===11)
    if([0,1,5,6,8,10,11,13].includes(i)){
      const subject=i===8||i===11||i===6?true:i===10||i===13?'bridge':i===5?'river':i===0?'herbarium':false
      picture(163,82,56,42,subject)
    }
    if(i===1||i===5||i===12)grate(33,walnut)
    if(i===7||i===10||i===9)chest(29,176,70,4)
    if(i===3||i===14)stock(93,68,101,i===3?'china':'linen')
    if(i===16){
      // A rack near the bench keeps backsaws by their handles.
      shelf(51,89,145,walnut)
      for(const [u,h] of [[67,61],[103,74],[137,49],[166,83]]){
        rect(u,97,12,h,pewter);rect(u,97,3,h,brass)
        for(let j=0;j<h;j+=3)rect(u+12,97+j,2,2,slate)
        oval(u+7,95,9,10,oak);oval(u+7,95,5,6,walnut);oval(u+7,95,3,4,honey)
      }
      chest(33,191,87,3);parcel(42,168,52,22,oak)
    }
    if(i===17){picture(30,68,54,42);picture(111,113,35,48,true)}
    tile(page+2);wall(i)
    if([0,5,10,11,12].includes(i)){
      picture(32,68,40,51,i===5||i===12?'herbarium':true)
      picture(89,79,53,36,i===10?'bridge':i===0||i===11?'river':false)
    }
    if(i===1||i===6||i===14||i===15||i===17)door(139,walnut)
    if(i===4||i===6)couch(22,green,94)
    if(i===3||i===7||i===8){chest(112,192,76);vase(124,191)}
    if(i===2||i===9||i===16){
      for(let j=0;j<3;j++){
        const y=99+j*34
        for(const x of [102,190]){
          line(x,y+3,x+11,y+14,walnut,3);rect(x+11,y,3,17,oak)
        }
        shelf(92,y,122)
      }
      if(i===2){
        for(const x of [113,131,149,185])bottle(x,98,x)
        for(const x of [109,131,187])tea(x,132)
        for(let j=0;j<5;j++)turned(152,166-4*j,[[-7,17],[-5,16],[0,11]],j%2?tileBlue:linen)
      }else if(i===9){
        parcel(97,109,34,23,walnut);parcel(151,140,52,26,honey)
      }else{
        for(const x of [117,133,152])bottle(x,98,7)
        for(let j=0;j<4;j++)bead(97+3*j,160-j*6,79-j*2,6,j%2?oak:honey)
      }
    }
    if(i===11||i===12||i===13)stock(169,61,74,i===11?'books':'files')

    tile(page+3)
    switch(i){
      case 0: couch(117,claret,113);lamp(68,193);table(39,57);break
      case 1: seat(125,claret);table(34,57);vase(46,193);folios(62,193,1);break
      case 2: table(79,119);bottle(94,193,4);tea(121,193);bottle(182,193,2);break
      case 3: seat(175);table(29,93);tea(47,193);vase(96,193);break
      case 4: table(25,214,false,174);field(27,179,210,77,walnut)
        for(let j=0;j<4;j++)field(31+50*j,181,49,68,oak)
        for(const x of [62,80,98]){
          turned(x,173,[[-40,2],[-34,4],[-28,3],[-11,2],[-8,5],[0,7]],brass,true)
          oval(x,134,3,4,cream)
        }
        glass(129,172);bottle(188,172,3);glass(205,172);break
      case 5: pendant(111,53,39);salon(38);salon(159);break
      case 6: pendant(129,40,33);couch(148,claret,92);table(31,75);folios(44,193,2);tea(88,193);break
      case 7: bed(89,tileBlue);break
      case 8: bed(18,claret);seat(177,claret);break
      case 9: table(26,88);parcel(40,168,42,25,oak);break
      case 10: pendant(91,47);desk(104,108);couch(17,green);break
      case 11: desk(25,113);pot(204,256,true);break
      case 12: desk(84,138);lamp(154,192);break
      case 13: cage(35,129,76);cage(141,129,79);pendant(103,43,29);break
      case 14: parcel(24,213,96,43,oak);parcel(39,159,64,54,honey);parcel(148,211,68,45,oak);break
      case 15: machine(64);seat(160,teal);break
      case 16: table(53,150,false,188)
        for(let j=0;j<4;j++)bead(111+4*j,182-6*j,71-4*j,6,honey)
        bead(63,182,33,4,walnut);bead(76,175,9,8,iron);break
      case 17: pendant(171,56);break
    }
    tile(page+4)
    switch(i){
      case 0: seat(74,green);pot(153,256);break
      case 1: couch(108,teal,129);break
      case 2: seat(46);break
      case 3: wash(147);break
      case 4: seat(95,claret);seat(147,claret);break
      case 5: seat(75,walnut);seat(137,walnut);pot(215,256,true);break
      case 6: pot(65,256,true);seat(172,claret);break
      case 7: wash(29);break
      case 8: wash(177);break
      case 9: parcel(161,218,53,38,honey);break
      case 10: seat(135,green);table(38,46);lamp(61,193);break
      case 11: seat(86,claret);break
      case 12: seat(181,green);parcel(29,221,57,35,honey);break
      case 13: desk(47,88);break
      case 14: parcel(172,194,53,62,honey);break
      case 15: table(118,94);folios(175,193,3);pot(145,193);break
      case 16: workLight(103,68)
        for(let j=0;j<4;j++)line(149+12*j,249,121+12*j,101,oak,7)
        break
      // The stair has no loose piece on the landing. The spare
      // near layer is used instead by the West End weaving rooms.
      case 17: handloom();break
    }
  }

  // Separate floor and ceiling plans keep the carpet well short of the
  // skirting. A drawn lace net is sampled at the reveal only.
  tile(90)
  for(let x=0;x<256;x+=12){
    rect(x,0,12,256,tint(oak,.89+.04*((x/12)%5)));rect(x,0,1,256,walnut)
    rect(x,29+x*53%187,12,1,walnut)
  }
  tile(91);field(0,0,256,256,claret);bead(12,12,232,232,teal);field(21,21,214,214,claret)
  for(let j=0;j<17;j++)for(let k=0;k<17;k++){
    const x=32+j*12,y=32+k*12
    oval(x,y,4,4,(j+k)%2?brass:walnut);oval(x,y,2,2,(j+k)%2?claret:ochre)
  }
  for(const [r,c] of [[66,walnut],[64,ochre],[61,teal],[51,cream],[47,claret],[25,brass],[22,teal],[11,gilt]])oval(128,128,r,r,c)
  tile(92);rect(0,0,256,256,linen)
  for(let j=0;j<3;j++){
    const u=8+3*j
    for(const x of [u,255-u]){rect(x,u,1,256-2*u,ecru);rect(u,x,256-2*u,1,ecru)}
  }
  for(const [r,c] of [[34,ecru],[32,cream],[28,linen],[24,ecru],[21,cream],[10,ecru],[8,linen]])oval(128,128,r,r,c)
  for(let i=0;i<18;i++)oval(128+17*Math.sin(i*.349),128+17*Math.cos(i*.349),3,4,linen)
  tile(93)
  for(let y=0;y<256;y+=6){
    for(let x=-3;x<256;x+=6){
      const u=x+(y%12===0?3:0)
      line(u,y,u-3,y+6,linen);line(u,y,u+3,y+6,cream)
    }
  }
  for(let v=8;v<256;v+=19)for(let u=14;u<256;u+=26){
    const x=u+(v%38===8?12:0)
    for(const k of [-1,1]){oval(x+4*k,v,2,1,cream);oval(x,v+4*k,1,3,cream)}
    oval(x,v,2,2,linen)
  }
  // The lower half of these two tiles belongs to the atmosphere.
  // One is the underside of a boarded floor. The other has shallow
  // plaster fields between timber ribs with bosses at the crossings.
  tile(94)
  for(let j=0;j<16;j++){
    const x=16*j,c=[0xad8661,0xb09572,0xa08061,0xb69770][j%4]
    rect(x,0,16,128,c);rect(x,0,1,128,walnut);rect(x+1,0,1,128,tint(c,1.18))
    rect(x+1,16+24*(j%5),15,1,walnut)
    for(const z of [11,57,109])rect(x+4,z,2,1,walnut)
  }
  for(const y of [13,61,110]){
    rect(0,y-3,256,13,0x64452c);rect(0,y,256,7,oak)
    rect(0,y+6,256,1,honey);rect(0,y-1,256,1,walnut)
  }
  tile(95);rect(0,0,256,128,walnut)
  for(const x of [4,88,172])for(const y of [3,45,87]){
    bead(x,y,80,38,oak);bead(x+4,y+2,72,34,honey)
    bead(x+6,y+4,68,30,ecru);rect(x+9,y+6,62,26,linen)
    oval(x+40,y+19,8,4,ecru);oval(x+40,y+19,6,3,cream)
  }
  for(const x of [86,170])for(const y of [43,85]){
    oval(x,y,9,4,walnut);oval(x,y,6,3,honey);oval(x,y,3,2,brass)
  }
}
