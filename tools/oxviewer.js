// Only the survey workshop needs live builders. Opening a source checkout
// for exploration should load the same compiled city as make dev.
if(new URLSearchParams(location.search).get('lint')==='pavements')await import('../src/app.js')
else location.replace('./dist/pages/'+location.search+location.hash)
