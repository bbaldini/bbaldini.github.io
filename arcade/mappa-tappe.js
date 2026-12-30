// Aggiunto alla mappa da aggiorna_mappa.py: la pagina About manda {t:'fly',lon,lat,swiss} e la mappa si sposta sulla tappa
let PENDING=null;
const LL=(lon,lat)=>[(lon-11.3467)*79406.80185,-(lat-44.4943)*110574];
addEventListener('message',e=>{const d=e.data;if(e.origin!==location.origin||!d||d.t!=='fly')return;const go=()=>{SWON=!!d.swiss;SW0=performance.now();const sw=SWON&&swLine();if(sw){const p=trAt(sw,sw.L-SWP+2*TCAR,SWD);flyZ(p[0],p[1],Math.min(zmax(),4.2))}else{const[x,y]=LL(d.lon,d.lat);fly(x,y)}};if(ready)go();else PENDING=go});
setInterval(()=>{if(ready&&PENDING){const g=PENDING;PENDING=null;g()}},200);
// treno svizzero per il periodo all'ETH: 4 carrozze sulla linea per Modena (la via per Milano e Zurigo), ferme al binario e poi in partenza
let SWON=false,SW0=0;const SWP=330,SWD=-1,SWV={n:'EC',k:'p',l:'Zürich HB',o:0,b:''};
function flyZ(x,y,ts){pin=null;const[u,v]=w2s(x,y,zat(x,y));const sx=cam.x,sy=cam.y,ss=cam.s,t0=performance.now();
  const vv=v-H*.14/ts;const go=n=>{const t=Math.min(1,(n-t0)/900),e=t<.5?2*t*t:1-(-2*t+2)**2/2;cam.x=sx+(u-sx)*e;cam.y=sy+(vv-sy)*e;cam.s=ss*(ts/ss)**e;if(t<1)requestAnimationFrame(go)};requestAnimationFrame(go)}
// disegno del treno sopra la mappa (dopo il meteo): scatole nella stessa proiezione delle carrozze della mappa
function drawSwiss(){const cars=SWISS();if(!cars.length)return;const s=cam.s*dpr;ctx.save();ctx.setTransform(1,0,0,1,0,0);
  const SXY=(x,y,z)=>{const[u,v]=w2s(x,y,z+zat(x,y));return[((u-cam.x)*cam.s+W/2)*dpr,((v-cam.y)*cam.s+H/2)*dpr]};
  const L=TCAR-1.4,w=3,hz=4.1,lerp=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  const list=cars.map(q=>{const[t,sc]=q,[x,y,dx,dy]=trAt(t,sc,q[2]),r=rotp(x,y);return{x,y,dx,dy,d:r[0]+r[1],lead:q[5]}}).sort((a,b)=>a.d-b.d);
  let flag=null;
  for(const c of list){const{x,y,dx,dy}=c,cr=[[x-dx*L/2-dy*w/2,y-dy*L/2+dx*w/2],[x+dx*L/2-dy*w/2,y+dy*L/2+dx*w/2],[x+dx*L/2+dy*w/2,y+dy*L/2-dx*w/2],[x-dx*L/2+dy*w/2,y-dy*L/2-dx*w/2]];
    const rr=cr.map(p=>rotp(p[0],p[1]));let ar=0;for(let i=0;i<4;i++){const j=(i+1)%4;ar+=rr[i][0]*rr[j][1]-rr[j][0]*rr[i][1]}if(ar<0){cr.reverse();rr.reverse()}
    // ombra
    ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();cr.forEach((p,i)=>{const q=SXY(p[0]+1.2,p[1]+.6,0);i?ctx.lineTo(...q):ctx.moveTo(...q)});ctx.fill();
    for(let i=0;i<4;i++){const j=(i+1)%4,ex=rr[j][0]-rr[i][0],ey=rr[j][1]-rr[i][1];if(ey-ex<=0)continue;const long=Math.hypot(cr[j][0]-cr[i][0],cr[j][1]-cr[i][1])>w+1,sh=ex>0?1:.8;
      const P=(t,z)=>SXY(cr[i][0]+(cr[j][0]-cr[i][0])*t,cr[i][1]+(cr[j][1]-cr[i][1])*t,z);
      const quad=(t0,t1,z0,z1,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(...P(t0,z0));ctx.lineTo(...P(t1,z0));ctx.lineTo(...P(t1,z1));ctx.lineTo(...P(t0,z1));ctx.fill()};
      const R=`rgb(${226*sh|0},${35*sh|0},${26*sh|0})`;
      quad(0,1,.5,hz,R);quad(0,1,.5,.9,'#2b2b2b');
      if(long){quad(0,1,1.25,1.5,'#fff');const n=7;for(let k=0;k<n;k++)quad((k+.18)/n,(k+.82)/n,2.15,3.25,sh<1?'#1f2a33':'#2c3a46');
        if(c.lead&&s>1.2){quad(.08,.14,1.7,2.0,'#fff')}}
      else quad(.18,.82,2.1,3.4,'#1f2a33')}
    ctx.fillStyle='#c9ccd0';ctx.beginPath();cr.forEach((p,i)=>{const q=SXY(p[0],p[1],hz);i?ctx.lineTo(...q):ctx.moveTo(...q)});ctx.fill();
    ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=Math.max(1,.12*s);ctx.stroke();
    if(c.lead)flag=SXY(x,y,hz)}
  if(flag){const[X,Y]=flag,k=Math.max(3,.95*s),top=Y-9*k,fw=6*k;
    ctx.strokeStyle='#333';ctx.lineWidth=Math.max(1.5,.3*k);ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X,top);ctx.stroke();
    ctx.fillStyle='#fff';ctx.fillRect(X-.25*k,top-.25*k,fw+.5*k,fw+.5*k);ctx.fillStyle='#e2231a';ctx.fillRect(X,top,fw,fw);
    ctx.fillStyle='#fff';const a=fw/5;ctx.fillRect(X+2*a,top+a*.9,a,a*3.2);ctx.fillRect(X+a*.9,top+2*a,a*3.2,a);
    const lab='EC → Zürich HB';ctx.font=`600 ${Math.round(11*dpr)}px system-ui,sans-serif`;const tw=ctx.measureText(lab).width+10*dpr,th=18*dpr,lx=X+fw+6*dpr,ly=top;
    ctx.fillStyle='#e2231a';ctx.beginPath();ctx.roundRect(lx,ly,tw,th,4*dpr);ctx.fill();ctx.fillStyle='#fff';ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillText(lab,lx+5*dpr,ly+th/2)}
  ctx.restore()}
function swLine(){return TRN.find(t=>t.n.startsWith('Modena'))||null}
function SWISS(){if(!SWON)return[];const t=swLine();if(!t)return[];const T=((performance.now()-SW0)/1000)%18,d=Math.max(0,T-6),head=t.L-SWP-1.8*d*d,out=[];
  for(let k=0;k<4;k++){const sc=head+k*TCAR+TCAR/2;if(sc<0||sc>t.L)continue;out.push([t,sc,SWD,SWV,'#e2231a',k===0])}return out}
