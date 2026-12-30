// Draw the viewer's own engravings at export time. Keep the captions as
// text so selection, keyboard navigation and VoiceOver are native.
module.exports=async function illustrations(page,html){
  const fragment=html.slice(html.indexOf('<dialog id="hire"'),html.indexOf('<div id="find">'))
  return page.evaluate(async fragment=>{
    const source=new DOMParser().parseFromString(fragment,'text/html')
    const defs=source.querySelector('#hire defs').outerHTML
    const entries=[]
    for(const row of source.querySelectorAll('.coaches label')){
      const name=row.querySelector('input').value
      entries.push({key:name||'first',svg:row.querySelector('svg'),stroke:'#29241c',weight:1.4,
        title:row.querySelector('span').firstChild.textContent,caption:row.querySelector('em').textContent})
    }
    if(entries.length!==6)throw Error('Missing illustrated cab choices')
    for(const [key,stroke,weight] of [['cartouche','#654526',1],['rose','#60452e',1],['balloon','#64452e',1.35]]){
      entries.push({key,svg:source.getElementById(key),stroke,weight})
    }
    const canvas=document.createElement('canvas'),scale=3
    canvas.width=260*scale
    canvas.height=entries.reduce((h,{svg})=>h+svg.viewBox.baseVal.height,0)*scale
    const g=canvas.getContext('2d'),art={}
    let y=0
    for(const {key,svg,stroke,weight,title,caption} of entries){
      const w=svg.viewBox.baseVal.width*scale,h=svg.viewBox.baseVal.height*scale
      const image=new Image()
      const style=key==='cartouche'?'<style>text{font:italic bold 41px Georgia;fill:#291f17;stroke:none}</style>':''
      const markup='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="'+svg.getAttribute('viewBox')+
        '" stroke="'+stroke+'" stroke-width="'+weight+'">'+style+(title?defs:'')+svg.innerHTML+'</svg>'
      image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(markup)
      await image.decode()
      g.drawImage(image,0,y)
      art[key]={y,w,h,title,caption}
      y+=h
    }
    return {art,png:canvas.toDataURL().split(',')[1]}
  },fragment)
}
