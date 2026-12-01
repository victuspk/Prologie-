import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const shapes = process.argv[2];
const html = `<canvas id=c width=900 height=320 style="background:#3a3020"></canvas><script>
const ctx=document.getElementById('c').getContext('2d');
function dogShape(){ const p=new Path2D(); ${shapes} return p; }
[[0,0,false],[300,0,true],[600,0,false]].forEach(([ox,oy,flip],i)=>{ctx.save();ctx.translate(ox+40,10);ctx.scale((flip?-1:1)*3,3);if(flip)ctx.translate(-100,0);
const p=dogShape();ctx.shadowColor='#f2a541';for(const b of [26,8]){ctx.shadowBlur=b;ctx.fillStyle=i==2?'#f2a541':'#0b101d';ctx.fill(p);}
ctx.lineWidth=7;ctx.lineCap='round';ctx.strokeStyle=i==2?'#f2a541':'#0b101d';ctx.beginPath();ctx.arc(25,56,8,Math.PI*0.35,Math.PI*2.1);ctx.stroke();ctx.restore();});
</script>`;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 900, height: 320 } });
await pg.setContent(html); await pg.screenshot({ path: 'dog.png' }); await b.close();
