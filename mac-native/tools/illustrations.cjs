// Draw the viewer's own engravings at export time. Keep the captions as
// text so selection, keyboard navigation and VoiceOver are native.
const {createCanvas,loadImage}=require('../../tools/node-runtime.cjs')

module.exports=async function illustrations(html){
  const source=html.slice(html.indexOf('<dialog id="hire"'),html.indexOf('<div id="find">'))
  const defs=source.match(/<defs>[\s\S]*?<\/defs>/)[0]
  const entries=[],scale=3
  function add(svg,key,stroke,weight,title,caption){
    const [,viewBox,drawing]=svg.match(/viewBox="([^"]+)"[^>]*>([\s\S]*?)<\/svg>/)
    const [,,width,height]=viewBox.split(' ').map(Number)
    entries.push({key,viewBox,drawing,stroke,weight,title,caption,w:width*scale,h:height*scale})
  }
  for(const [row] of source.matchAll(/<label>[\s\S]*?<\/label>/g)){
    const name=row.match(/name="kind" value="([^"]*)"/)
    if(!name)continue
    const [,title,caption]=row.match(/<span>([^<]*)<em>([^<]*)<\/em>/)
    add(row,name[1]||'first','#29241c',1.4,title,caption)
  }
  if(entries.length!==6)throw Error('Missing illustrated cab choices')
  for(const [key,stroke,weight] of [['cartouche','#654526',1],['rose','#60452e',1],['balloon','#64452e',1.35]]){
    const svg=source.match(new RegExp('<svg [^>]*id="'+key+'"[^>]*>[\\s\\S]*?</svg>'))[0]
    add(svg,key,stroke,weight)
  }
  const canvas=createCanvas(260*scale,entries.reduce((sum,{h})=>sum+h,0))
  const g=canvas.getContext('2d'),art={}
  let y=0
  for(const {key,viewBox,drawing,stroke,weight,title,caption,w,h} of entries){
    const body=key==='cartouche'?drawing.replace('<text ','<text font-family="Georgia" font-style="italic" font-weight="bold" font-size="41" fill="#291f17" stroke="none" '):drawing
    const svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+w+'" height="'+h+'" viewBox="'+viewBox+
      '" stroke="'+stroke+'" stroke-width="'+weight+'">'+(title?defs:'')+body+'</svg>'
    const image=await loadImage(Buffer.from(svg.replaceAll(' href=',' xlink:href=')))
    g.drawImage(image,0,y)
    art[key]={y,w,h,title,caption}
    y+=h
  }
  return {art,png:canvas.toBuffer('image/png')}
}
