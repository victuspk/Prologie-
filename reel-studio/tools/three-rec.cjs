const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+process.cwd()+'/intro.html'); await p.waitForFunction('window.ready===true',null,{timeout:60000});
fs.rmSync('fi',{recursive:true,force:true}); fs.mkdirSync('fi'); for(let i=0;i<84;i++){await p.evaluate(t=>window.frame(t),i/30); await p.screenshot({path:`fi/${String(i).padStart(3,'0')}.png`});}
await b.close();})();
