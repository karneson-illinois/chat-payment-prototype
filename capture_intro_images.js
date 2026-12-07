const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});
await p.goto('file://'+process.cwd()+'/docs/index.html');await p.waitForTimeout(400);
await p.evaluate(()=>{st.about=false;render();});await p.waitForTimeout(200);
await p.addStyleTag({content:'#proto{visibility:hidden}'}); await p.waitForTimeout(100);
await p.screenshot({path:'intro-images/s1.png'});
await p.addStyleTag({content:'#proto{visibility:visible!important}'});await p.waitForTimeout(100);
const bb=await (await p.$('#proto')).boundingBox();
await p.screenshot({path:'intro-images/s2.png',clip:{x:bb.x-28,y:bb.y-28,width:bb.width+56,height:bb.height+56}});
await p.click('[data-fb]');await p.waitForTimeout(200);await p.fill('#fbText','The Payment tab is clear. I wasn\'t sure whether my API key would be used for all projects or just one.');await p.fill('#fbName','Alex Rivera');await p.screenshot({path:'intro-images/s4.png'});await p.click('[data-fbclose]');await p.evaluate(()=>{st.fb={open:false};render();});await p.waitForTimeout(150);
await p.addStyleTag({content:'#proto{visibility:hidden!important} #fakecur{position:fixed;z-index:999;pointer-events:none;width:22px;height:22px;transform:translate(-3px,-2px)}'});
await p.evaluate(()=>{const d=document.createElement('div');d.id='fakecur';d.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24"><path d="M4 2l15 11-6.5 1.2L16.5 21l-2.8 1.3-3.8-6.6L5 20z" fill="#111" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';document.body.appendChild(d);});
let f=0, cx=760, cy=520; const shot=async(n=1)=>{for(let i=0;i<n;i++) await p.screenshot({path:`intro-images/frames/f${String(f++).padStart(3,'0')}.png`});};
const place=async(x,y)=>{cx=x;cy=y;await p.evaluate(([x,y])=>{const c=document.getElementById('fakecur');c.style.left=x+'px';c.style.top=y+'px';},[x,y]);await p.mouse.move(x,y);};
const moveTo=async(x1,y1,steps=12)=>{const x0=cx,y0=cy;for(let i=1;i<=steps;i++){const t=i/steps,e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;await place(x0+(x1-x0)*e,y0+(y1-y0)*e);await shot();}};
const go=async(sel,hold=8,dx=.5,dy=.5)=>{const el=await p.$(sel);const r=await el.boundingBox();await moveTo(r.x+r.width*dx,r.y+r.height*dy);await shot(2);await el.click();await p.waitForTimeout(250);await place(cx,cy);await shot(hold);};
await place(760,520); await shot(5);
await go('.tabs button:nth-child(2)',8);          // Usage tab
await go('.prow2',14,.3);                          // expand first project row
await go('#helpBtn',4);                            // Help / Support
await go('.help-menu [data-tourstart]',16);        // Interactive Walkthrough -> overview
await go('.coach.intro [data-tourend].btn',4);     // Skip Tour
await go('[data-modal="how"]',8);                  // How it works
await go('[data-howtab="payment"]',3);
const tbd=await p.$('.modal .tbd-note'); await tbd.evaluate(e=>e.scrollIntoView({block:'center'})); await p.waitForTimeout(150);
const nb=await tbd.boundingBox(); await moveTo(nb.x+nb.width*.55,nb.y+nb.height*.35); await shot(24);
console.log('frames',f);await b.close();})()
