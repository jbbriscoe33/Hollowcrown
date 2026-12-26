const fs=require('fs');const src=fs.readFileSync(__dirname+'/index.html','utf8').split('/*CORE*/')[1].split('/*END*/')[0];
eval(src+`;
function cover(x,y,r){let n=0;for(let l=0;l<WAYS.length;l++){for(let d=0;d<PLEN;d+=8){const p=at(d,0,l);if(Math.hypot(p[0]-x*C-20,p[1]-y*C-20)<r)n++}for(let d=0;d<WAYS[l].fly.l;d+=8){const p=at(d,1,l);if(Math.hypot(p[0]-x*C-20,p[1]-y*C-20)<r)n+=1.2}}return n}
function run(diff,plan,skill,path){const G=newGame(diff,+process.env.MAP||0),hist=[];
 const spot=k=>{let b=null,v=-1e9;for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(canPut(G,x,y)){const c=T[k].aura?G.tw.filter(t=>inAura(G,{k,x,y,lv:1,xp:0},t)).reduce((n,t)=>n+t.spent,0):T[k].far?-cover(x,y,90):cover(x,y,T[k].rng);if(c>v){v=c;b=[x,y]}}return b};
 let i=0;const spend=()=>{for(let g=0;g<60;g++){
   for(const p of skill?['dmg','rate','dmg','rate','rng','dmg','rate']:[]){if(P(G,p)<PERK[p].max){if(!buy(G,p))break}}
   const k=plan[i%plan.length];
   const saving=i<(plan.save||0);const up=saving?null:G.tw.filter(t=>t.lv<MAXLV).sort((a,b)=>upCost(a)-upCost(b))[0];
   if(up&&G.tw.length>=4+G.wave*.35){if(!upgrade(G,up,path=='mix'?up.x%2:path))return}else{if(G.gold<T[k].cost)return;const s=spot(k);if(!s)return;build(G,k,...s);i++}}};
 spend();while(G.wave<60&&!G.over){send(G);let n=0;while(busy(G)&&!G.over&&n++<60*400)step(G,1/60);if(n>=24000)throw 'stuck';spend();hist.push(G.lives);G.fx=[]}
 return {w:G.wave,at40:hist[39]||0,h:[10,20,30,40].map(n=>hist[n-1]??'-').join('/'),tw:G.tw.length,score:G.score}}
const plans={mixed:['dart','stone','frost','gale','ember','storm','sun'],dart:['dart'],stormy:['dart','storm','frost','storm','sun'],stone:['stone'],ember:['dart','ember'],gale:['gale'],frost:['frost'],snare:['dart','snare'],hook:['dart','hook'],drum:['dart','dart','ember','drum'],grave:['dart','grave'],rot:['dart','rot'],blood:['dart','blood'],crow:['dart','crow'],crows:['crow'],sling:['sling'],pike:['dart','pike'],lamp:['dart','dart','stone','lamp'],loot:['dart','dart','loot','stone','frost','gale'],cheap:['sling','pike','lamp','loot','dart','stone','frost'],full:['sling','pike','lamp','loot','dart','stone','frost','grave','drum','gale','rot','snare','ember','blood','hook','storm','crow','sun','titan','nix','krak','tree','wyrm']};
// gambles: n archers, then nothing until the big tower is paid for, then the usual mix
for(const k of['wyrm','sun','titan','nix','krak','tree','blood','storm'])for(const n of[1,2,3,4]){const p=[...Array(n).fill('dart'),k];for(let j=0;j<9;j++)p.push('dart','stone','frost','gale','ember','storm');p.save=n+1;plans['rush_'+k+n]=p}
const only=process.argv.slice(2); // e.g. node sim.js normal full. MAP=1 plays the second level
for(const d in DIFF)for(const p in plans)if(only.every(a=>a==d||a==p))for(const [s,w] of [[0,0],[1,0],[1,1],[1,'mix']]){const r=run(d,plans[p],s,w);console.log(d,p,s?'store':'nostore','path',w=='mix'?'mix':'AB'[w],'died/end',r.w,'lives@10/20/30/40',r.h,'towers',r.tw,r.score)}
`);
