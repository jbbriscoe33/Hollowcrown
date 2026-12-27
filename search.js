// Finds how well good play does: tries random strategies for a while and improves the best ones.
// node search.js <difficulty> <seconds> <seed> [health formula or -] [plans.json]
// MAP=1 plays the second level, MAP=2 the third. The bot calls down the powers when they are worth it (NOPOW=1: never).
// Each strategy always meets the same twists. OUT=file saves the best strategies, SEED=file starts from saved ones.
const fs=require('fs');let src=fs.readFileSync(__dirname+'/index.html','utf8').split('/*CORE*/')[1].split('/*END*/')[0];
const [diff='normal',secs=60,seed=1,curve,pf]=process.argv.slice(2);
if(curve&&curve!='-'){const a='hp=w.hp*tough(G.diff,n);';if(src.split(a).length!=2)throw 1;src=src.replace(a,`D=G.diff,hp=w.hp*(${curve});`)}
eval(src+`;
let sd=+seed*7919+1;const rnd=()=>{sd=(sd*1103515245+12345)%2147483648;return sd/2147483648},pickr=a=>a[Math.floor(rnd()*a.length)];
const CV={};function cover(x,y,r){const id=x+','+y+','+r;if(CV[id]!=null)return CV[id];let n=0;for(let l=0;l<WAYS.length;l++){for(let d=0;d<PLEN;d+=8){const p=at(d,0,l);if(Math.hypot(p[0]-x*C-20,p[1]-y*C-20)<r)n++}for(let d=0;d<WAYS[l].fly.l;d+=8){const p=at(d,1,l);if(Math.hypot(p[0]-x*C-20,p[1]-y*C-20)<r)n+=1.2}}return CV[id]=n}
const hash=t=>{let h=7;for(const c of t)h=(h*31+c.charCodeAt(0))%2147483647;return h||1};
function powerUp(G){if(typeof cast!='function'||process.env.NOPOW||!G.cr.length)return;const boss=G.cr.some(c=>c.k=='boss');
 if(!G.pw.star){let b=null,v=0;for(const c of G.cr)if(!c.dead&&c.d>120){let n=0;for(const o of G.cr)if((o.x-c.x)**2+(o.y-c.y)**2<3600)n+=o.k=='boss'?4:o.k=='mite'?.5:1;n*=1+prog(c);if(n>v){v=n;b=c}}if(v>=5)cast(G,'star',b.x,b.y)}
 if(!G.pw.ice&&G.cr.some(c=>prog(c)>.82))cast(G,'ice');
 if(!G.pw.horn&&(G.cr.length>7||boss)&&G.cr.some(c=>prog(c)>.4))cast(G,'horn')}
function run(S,cap){const G=newGame(diff,+process.env.MAP||0,hash(JSON.stringify(S))),hist=[];
 const spot=k=>{let b=null,v=-1e9;for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(canPut(G,x,y)){const c=T[k].aura?G.tw.filter(t=>inAura(G,{k,x,y,lv:1,xp:0},t)).reduce((n,t)=>n+t.spent,0):T[k].far?-cover(x,y,90):cover(x,y,T[k].rng);if(c>v){v=c;b=[x,y]}}return b};
 let i=0;const spend=()=>{for(let g=0;g<80;g++){for(const p of S.perks)if(P(G,p)<PERK[p].max){if(!buy(G,p))break}
   const k=S.plan[i]||S.loop[i%S.loop.length],saving=i<S.save;
   const up=saving?null:G.tw.filter(t=>t.lv<MAXLV).sort((a,b)=>S.big?upCost(b)-upCost(a):upCost(a)-upCost(b))[0];
   if(up&&G.tw.length>=S.base+G.wave*S.w){if(!upgrade(G,up,S.path[up.k]))return}else{if(G.gold<T[k].cost)return;const s=spot(k);if(!s)return;build(G,k,...s);i++}}};
 spend();while(G.wave<40&&!G.over){send(G);let n=0;while(busy(G)&&!G.over&&n++<24000){step(G,1/60);if(n%15==0)powerUp(G)}spend();hist.push(G.lives);G.fx=[]}
 return {w:G.over?G.wave:41,l:G.lives,h:hist}}
function strat(){const pool=KEYS.slice(),n=1+Math.floor(rnd()*5),plan=[];for(let i=0;i<n;i++)plan.push(rnd()<.6?'dart':pickr(['stone','frost','snare','gale','sling','pike','lamp','loot']));const m=2+Math.floor(rnd()*5),loop=[];for(let i=0;i<m;i++)loop.push(pickr(pool));if(!loop.some(k=>['dart','sling','gale','ember','frost','storm','sun','crow','nix','krak'].includes(k)))loop.push('gale');
 const path={};for(const k of KEYS)path[k]=rnd()<.5?0:1;const save=rnd()<.4?n+1:0;return{plan:save?[...plan,pickr(['sun','storm','blood','rot','crow','grave','titan','nix','krak','tree','wyrm'])]:plan,loop,path,save,big:rnd()<.35,base:3+Math.floor(rnd()*3),w:pickr([.12,.2,.3,.45]),perks:pickr([['dmg','rate','rng'],['gold','dmg','rate'],['dmg','gold','rate','rng']])}}
function mutate(S){const Q=JSON.parse(JSON.stringify(S));for(let j=0;j<2;j++){const r=rnd();if(r<.4)Q.loop[Math.floor(rnd()*Q.loop.length)]=pickr(KEYS);else if(r<.6){const k=pickr(KEYS);Q.path[k]^=1}else if(r<.7)Q.big=!Q.big;else if(r<.85)Q.w=pickr([.12,.2,.3,.45]);else Q.plan[Math.floor(rnd()*Q.plan.length)]=pickr(['dart','stone','frost','snare','gale','sling','pike','lamp','loot'])}return Q}
const sc=r=>r.w*10+r.l,desc=S=>[S.plan.join('+'),'|',S.loop.join(' '),'| w',S.w,S.big?'tall':'','save',S.save,S.perks[0]].join(' ');
const t0=Date.now(),R=[];if(process.env.SEED)for(const S of JSON.parse(fs.readFileSync(process.env.SEED)))R.push({S,r:run(S)});if(pf)for(const S of JSON.parse(fs.readFileSync(pf))){if(Date.now()-t0>secs*1000)break;R.push({S,r:run(S)})}else while(Date.now()-t0<secs*1000){R.sort((a,b)=>sc(b.r)-sc(a.r));const S=R.length>25&&rnd()<.6?mutate(R[Math.floor(rnd()*Math.min(6,R.length))].S):strat();R.push({S,r:run(S)})}
R.sort((a,b)=>sc(b.r)-sc(a.r));const q=f=>R[Math.floor(f*(R.length-1))].r.w;
console.log(diff,'n',R.length,'won',R.filter(x=>x.r.w>40).length,'wave quartiles',q(.25),q(.5),q(.75));
for(const x of R.slice(0,3))console.log('  best',x.r.w>40?'WON':'died '+x.r.w,'lives',[5,10,15,20,25,30,35,40].map(n=>x.r.h[n-1]??'-').join('/'),desc(x.S));
if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(R.slice(0,8).map(x=>x.S)));
`);
