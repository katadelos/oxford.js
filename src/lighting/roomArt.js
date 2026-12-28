// Period furnishing studies for closed windows. One 128 px square spans
// a wall of about four metres. Keep the kitchen plainer than the parlour,
// and leave the store and the workroom without domestic fittings. The
// last two squares are separate, premultiplied planes standing on the floor.
// These are inferred room types, not a census of any particular building.
export function roomArt(bytes){
  const wall=[0xb19778,0x7c8772,0xb7ad92,0x858f87,0xc3b99e,0xa99981,0x9d907c]
  const cloth=[0x793d32,0x355047,0x765441,0x414454,0x8e6745,0x4f575a,0x64342a]
  const oak=0x724c32,wood=0x4c3529,dark=0x29221c,honey=0x997048,brass=0xbe995a
  const linen=0xe6d8bb,shade=0xbaaa8f,iron=0x363332
  let offset
  function tile(row,col){offset=4*128*(row*512+col)}
  function rect(x,y,w,h,c){
    const l=Math.max(0,x|0),r=Math.min(128,(x+w)|0),b=Math.min(128,(y+h)|0)
    for(let v=Math.max(0,y|0);v<b;v++){
      let k=offset+4*(512*v+l)
      for(let i=l;i<r;i++){
        bytes[k++]=c>>16;bytes[k++]=(c>>8)&255;bytes[k++]=c&255;bytes[k++]=255
      }
    }
  }
  function oval(x,y,w,h,c){
    for(let j=-h;j<=h;j++){
      const r=Math.round(w*Math.sqrt(1-(j/(h+.25))**2))
      rect(x-r,y+j,2*r+1,1,c)
    }
  }
  function door(x,y,c){
    rect(x-2,y-3,35,131-y,wood)
    rect(x,y,30,128-y,c)
    for(const u of [x+3,x+16])for(const [v,h] of [[y+4,36],[y+47,128-y-52]]){
      rect(u,v,11,h,wood);rect(u+1,v+2,9,h-3,oak)
    }
    rect(x+25,y+42,3,2,brass)
  }
  function drawers(x,y,w,count){
    rect(x,y,w,128-y,wood);rect(x-1,y-2,w+2,3,honey)
    const h=Math.floor((124-y)/count)
    for(let i=0;i<count;i++){
      const v=y+2+i*h
      rect(x+2,v,w-4,h-1,oak);rect(x+3,v,w-6,1,honey)
      for(const k of [x+6,x+w-9])rect(k,v+Math.floor(h/2),3,1,brass)
    }
  }
  function books(x,y,w,i){
    let u=x
    for(let j=0;u<x+w-2;j++){
      const h=6+(i+j*3)%5,d=1+(j+i)%3
      rect(u,y-h,d,h,cloth[(j+i)%7])
      if(d>1)rect(u,y-h+2,d,1,j%4?brass:linen)
      u+=d+Number(j%5===3)
    }
  }
  function press(x,y,w,stock){
    rect(x,y,w,128-y,wood);rect(x-2,y-3,w+4,3,honey)
    if(!stock)drawers(x,y+56,w,3)
    for(let i=0;i<(stock?5:4);i++){
      const v=y+14+i*(stock?17:14)
      rect(x+2,v-(stock?14:12),w-4,stock?14:12,dark)
      if(stock){
        for(let j=0;j<3;j++){
          const a=x+4+15*j,h=7+(i+j)%3*2
          rect(a,v-h,13,h,(i+j)%2?honey:oak)
          rect(a+4,v-h+2,5,3,shade)
        }
      }else books(x+3,v,w-6,i)
      rect(x+1,v,w-2,1,oak)
    }
  }
  function picture(x,y,w,h){
    rect(x-1,y,w+1,h+2,wood);rect(x,y,w,h,brass)
    rect(x+2,y+2,w-4,h-4,linen);rect(x+4,y+4,w-8,h-8,0x88959a)
    for(let j=4;j<w-4;j++){
      const k=5+Math.floor(h*.23+2*Math.sin(j*.25))
      rect(x+j,y+h-k,1,k-4,j<w*.5?0x414834:0x625b41)
    }
    rect(x+9,y+7,2,h-14,0x514732)
  }
  function grate(x){
    rect(x,83,44,45,wood);rect(x-3,81,50,3,oak)
    rect(x+4,87,36,41,shade);rect(x+8,89,28,39,iron)
    rect(x+11,97,22,30,0x191515)
    for(let v=113;v<125;v+=4)rect(x+11,v,22,1,0x594a3d)
    rect(x+3,73,5,8,0x475359);rect(x+4,70,3,4,0x5f6766)
    rect(x+31,70,10,11,wood);oval(x+36,74,3,3,linen);rect(x+36,72,1,3,dark)
  }
  function table(x,w,y=95){
    for(const a of [x+2,x+w-5]){
      rect(a,y,3,128-y,wood);rect(a-1,y+6,5,3,oak)
      rect(a,y+9,1,119-y,honey)
    }
    rect(x,y,w,7,wood);rect(x-1,y-2,w+2,3,oak)
    rect(x-1,y-2,w+2,1,honey)
  }
  function chair(x,c){
    for(const u of [x,x+15]){
      rect(u,86,2,42,wood);rect(u,90,1,17,honey)
    }
    rect(x-1,86,19,4,oak);rect(x+6,89,5,19,wood)
    rect(x-1,106,19,5,c);rect(x,111,17,2,wood);rect(x,120,16,1,wood)
  }
  function pot(x,y){
    for(let i=0;i<9;i++)rect(x-4-(i>>2),y-i-1,8+2*(i>>2),1,0x924e33)
    rect(x-7,y-10,14,3,0xb07554)
    for(let i=0;i<7;i++){
      const dx=i*4-12,len=16-Math.abs(dx)
      for(let j=0;j<=len;j++)rect(x+Math.round(j*dx/len),y-10-j,1,1,0x38402a)
      oval(x+dx,y-10-len,3,5,i%2?0x536031:0x36452a)
    }
  }
  for(let i=0;i<7;i++){
    for(let side=0;side<2;side++){
      tile(i,side)
      rect(0,0,128,128,wall[i])
      const panel=i===1||i===3
      if(i<4)for(let x=0;x<128;x+=8){
        rect(x,0,1,123,wall[i]-0x0b0907)
        if(i===0||i===2)for(let y=11;y<120;y+=12){
          const u=x+3+(y%24===11?1:-1)
          rect(u,y,1,4,wall[i]-0x171412);rect(u-1,y+1,3,1,wall[i]-0x171412)
        }
      }
      rect(0,0,128,4,i<4?linen:shade);rect(0,4,128,2,oak)
      if(i<4)rect(0,18,128,1,honey)
      if(panel){
        rect(0,89,128,39,wood)
        for(let u=0;u<128;u+=16)rect(u+2,94,12,28,oak)
      }
      rect(0,122,128,6,wood)
      if(side){
        door(i%2?64:31,43,i===2?shade:oak)
        if(i<4)picture(i%2?22:80,42,31,29)
        else rect(4,36,18,92,wood)
        continue
      }
      switch(i){
        case 0:
          picture(52,35,46,34);grate(53);drawers(8,93,34,3);break
        case 1:
          press(4,32,47,false);press(51,32,47,false);break
        case 2:
          door(11,44,shade);drawers(73,90,43,4)
          oval(95,69,13,18,wood);oval(95,69,11,16,0x75817b);break
        case 3:
          press(79,34,43,false);picture(18,34,43,30)
          drawers(6,76,65,5);break
        case 4:
          rect(25,48,76,80,oak);rect(28,50,70,42,wood)
          for(const y of [64,82]){
            for(let x=35;x<97;x+=14){
              oval(x,y-6,6,6,linen);oval(x,y-6,4,4,0x61737b);oval(x,y-6,3,3,shade)
            }
            rect(27,y,72,2,honey)
          }
          drawers(24,91,78,3);break
        case 5:
          door(8,41,oak);press(63,34,54,true);break
        case 6:
          rect(22,0,6,128,wood);rect(100,0,6,128,wood)
          rect(0,25,128,6,oak);rect(25,32,76,2,0x766757)
          for(let j=0;j<3;j++)rect(36+j*19,102+j*5,18,26-j*5,honey)
      }
    }
    tile(i,2)
    switch(i){
      case 0:
        table(16,43);pot(49,93)
        for(let j=0;j<3;j++)rect(19+j,91-j*2,13,2,cloth[j])
        break
      case 1:
        table(42,62);books(47,93,21,1)
        rect(82,90,12,3,oak);rect(86,74,3,17,brass)
        oval(87,74,5,5,0x896241);oval(87,68,5,6,0xeee0ba);rect(86,57,3,7,shade)
        break
      case 2:
        rect(29,101,67,5,iron);rect(30,91,65,11,linen);oval(45,88,14,4,shade)
        rect(59,90,36,21,0x835247);rect(61,90,3,21,0xb48767)
        for(const x of [27,95]){
          rect(x,78,2,50,iron);oval(x+1,77,2,2,brass)
        }
        break
      case 3:
        table(11,68);drawers(13,98,20,3)
        rect(41,89,20,4,linen);rect(22,87,6,6,iron)
        for(let j=0;j<11;j++)rect(23+(j>>1),88-j,1,1,brass)
        break
      case 4:
        table(62,53,93);oval(86,85,10,5,linen);rect(76,81,21,2,0x68737b)
        rect(66,80,6,11,0x65412f);rect(67,75,3,5,0x674a31);break
      case 5:
        table(15,95,91)
        for(let j=0;j<6;j++){
          const x=19+j*10
          rect(x,70,7,19,cloth[j]);rect(x+2,66,3,5,wood);rect(x,77,7,6,linen)
        }
        break
      case 6:
        rect(17,102,40,26,oak);rect(18,102,38,2,wood);rect(23,103,3,25,honey)
    }
    tile(i,3)
    if(i===0)chair(72,cloth[0])
    if(i===1)chair(24,cloth[1])
    if(i===2){table(8,26);oval(21,90,8,3,linen);rect(24,77,6,12,shade)}
    if(i===3){drawers(85,85,29,4);books(88,83,21,3)}
    if(i===4){table(10,30,99);pot(23,97)}
    if(i===5)for(let j=0;j<4;j++)rect(70+j%2*18,114-(j>>1)*14,17,14,j%2?oak:honey)
  }
}
