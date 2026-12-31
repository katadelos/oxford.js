// Slat pitch, corner posts and the loader's grip are shared between
// the hand truck and the landing bench. Sizes in metres, within the box.
export function fruitBox(block,oval){
  const oak=0x986335,ash=0xc99156,willow=0xd4ac71,iron=0x383638
  block(oak,0,.014,0,.447,.028,.447)
  for(const s of [-1,1]){
    for(const k of [-1,1])block(oak,s*.194,.096,k*.194,.034,.161,.034)
    for(let j=0;j<3;j++){
      const y=.048+.055*j,colour=j===1?ash:willow
      block(colour,s*.219,y,0,.016,.048,.422)
      block(colour,0,y,s*.219,.453,.048,.016)
      for(const k of [-1,1]){
        oval(iron,s*.228,y,k*.194,.003,.005,.005)
        oval(iron,k*.194,y,s*.228,.005,.005,.003)
      }
    }
  }
}
