// John Cairns, Duke Humfrey's ceiling, shows alternating red and green
// strapwork, counterchanged curls and the two pages of the book.
// The Bodleian's Arts End detail (7 July 2024) has several looser
// cartouches on a dark ground. Colours before restoration inferred.
export function paintCeiling(g){
  const ochre='#bc8949',red='#983f28',green='#344f47',black='#211c19',ivory='#f4dfb4'
  const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  function shape(c,d){
    g.fillStyle=c;g.fill(new Path2D(d))
  }
  function line(c,w,d){
    g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d))
  }
  function dot(c,x,y,r){
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
  }
  function crown(x,y){
    g.save();g.translate(x,y)
    shape(ochre,'M-14 -7L-10 6Q0 8 10 6L14 -7L7 0L0 -8L-7 0Z')
    for(let j=-1;j<=1;j++)dot(ivory,j*13,-7,2)
    line(ivory,1.8,'M-11 3Q0 6 11 3M-9 6Q0 9 9 6')
    g.restore()
  }
  function university(){
    crown(-28,-48);crown(28,-48);crown(0,53)
    for(const k of [-1,1]){
      g.save();g.scale(k,1)
      for(let i=-3;i<=3;i++)fill(red,47,i*9,8,5)
      shape('#822d1f','M0 -32Q21 -39 50 -32V37Q23 31 0 38Z')
      shape(ochre,'M0 -31Q21 -37 47 -31V34Q25 29 0 36Z')
      shape('#faecd4','M1 -30Q21 -36 44 -31V29Q21 25 1 33Z')
      g.restore()
      g.fillStyle='#423128';g.font='15px "Times New Roman", serif';g.textAlign='center'
      const rows=k<0?['DOMI','NVS','ILLV']:['MINA','TIO','MEA']
      rows.forEach((t,i)=>g.fillText(t,k*22,i*17-14,38))
    }
  }
  function arms(x,y,arts,reverse){
    g.save();g.translate(x,y)
    const edge=reverse?green:red
    const ground=g.createRadialGradient(0,0,48,0,0,163)
    ground.addColorStop(0,arts?'#ba9158':'#e7b960')
    ground.addColorStop(1,arts?'#593422':'#925e31')
    fill(ground,-128,-128,256,256)
    const field=arts?'M0 -75C45 -75 73 -47 73 -5Q73 51 0 77Q-73 51 -73 -5C-73 -47 -45 -75 0 -75Z':
      'M-71 -74H71V15Q71 57 0 78Q-71 57 -71 15Z'
    line(black,19,field);line(ivory,16,field);line(edge,13,field)
    shape('#272b36',field)
    for(let j=0;j<4;j++){
      g.save();g.rotate(j*Math.PI/2)
      for(const k of [-1,1]){
        g.save();g.scale(k,1)
        const curl=arts?'M0 -77C61 -126 77 -71 44 -78C23 -87 52 -95 51 -82':
          'M0 -82H63Q95 -79 85 -105Q78 -118 69 -106Q66 -98 78 -99'
        line(black,11,curl);line(edge,8,curl)
        shape(j%2?red:green,'M80 -80L104 -114L105 -102L117 -104L101 -87L113 -76L94 -84Z')
        line(k>0?ivory:black,7,'M5 -84C3 -118 53 -113 56 -93Q58 -78 46 -87C37 -94 54 -101 50 -92')
        for(let i=0;i<3;i++)fill(i%2?ivory:black,22+3*i,-111,2,13)
        dot(black,0,-82,4)
        g.restore()
      }
      g.restore()
    }
    university()
    for(const a of [-39,41]){
      fill('#34170b60',a,-128,1.2,256);fill('#eec99755',a+1.2,-128,1.3,256)
    }
    g.restore()
  }
  for(let j=0;j<4;j++)arms(128+(j%2)*256,128+256*(j>>1),j>=2,j%2)

  // Quartered Bodley and Hone at the rib crossings (Historic Bindings
  // in the Bodleian Library, Bodley's register). Martlets in silhouette.
  g.save();g.translate(832,400)
  fill('#694426',0,0,96,96)
  for(const x of [5,48])for(const y of [5,48]){
    fill(ivory,x,y,43,43)
    if(x===y){
      fill(black,x,y,43,12)
      for(const a of [7,21,35])fill(ochre,x+a-4,y+4,8,5)
      for(const [a,b] of [[10,18],[32,18],[21,26],[10,35],[32,35]]){
        dot(black,x+a,y+b,3.5)
        dot(black,x+a-3,y+b-3,2)
        fill(black,x+a,y+b,7,2)
      }
    }else{
      for(const a of [12,29])for(let i=0;i<43;i++)
        fill('#243243',x+i,y+a+1.8*Math.sin(i*.38)-3,1,6)
      for(const a of [4,18,32])fill('#243243',x+a,y+2,8,5)
    }
  }
  line('#875b30',2,'M5 48H91M48 5V91')
  g.restore()

  // The two-faced painted beams share the curling grisaille vine of the
  // braces. The plain wood below the scroll returns across the bevels.
  const grain=g.createLinearGradient(0,384,0,512)
  grain.addColorStop(0,'#492a18');grain.addColorStop(.6,'#785137')
  grain.addColorStop(.8,'#41271c');grain.addColorStop(1,'#916443')
  fill(grain,512,384,320,128)
  // libraryPaint.scroll samples x=514…830. Continue the neighbouring
  // curls into both two-pixel gutters so the fork joins across repeats.
  g.save();g.beginPath();g.rect(512,384,320,96);g.clip()
  g.translate(514,432);g.scale(316/320,1)
  for(let j=-1;j<=4;j++){
    g.save();g.translate(j*80+40,0);g.scale(1,j%2?1:-1)
    const vine='M-40 0C-5 -52 43 -23 18 5C1 21 -22 2 -8 -10Q2 -15 4 -2C1 3 -7 -3 -4 -5M-40 0Q0 52 40 0'
    line('#382317',10,vine);line('#b68858',6,vine);line('#e4bc7c',1.8,vine)
    shape('#b79062','M-34 -3Q-36 -33 -17 -33L-23 -18Q-7 -32 0 -32L-14 -14Z')
    dot('#deb67f',0,14,5)
    g.restore()
  }
  g.restore()
  for(const y of [388,475,492])fill('#bb8956',512,y,320,2)

  // Andrew Clark, 1906 guide p.35. Five golden stars in saltire on
  // alternate red and blue grounds under the Arts End galleries.
  for(const k of [0,1]){
    g.save();g.translate(928,384+64*k);g.scale(1.5,1)
    fill(k?'#223e63':'#853225',0,0,64,64)
    for(const [x,y] of [[0,0],[-17,-17],[17,-17],[17,17],[-17,17]]){
      g.save();g.translate(32+x,32+y)
      shape('#eac47b','M0 -9L2 -3L9 -3L4 1L6 8L0 4L-6 8L-4 1L-9 -3L-2 -3Z')
      g.restore()
    }
    g.restore()
  }
}
