/* Keychain builder artwork: each object is drawn in mm around (0,0) for a given size D.
   outline: closed polygons whose union is the object's silhouette (the base is grown from it).
   main:   the object's main colour = union(add) minus union(sub) minus strokes(subStrokes) minus detail.
   detail: an optional second colour = union(add) plus strokes(addStrokes), kept inside the outline.
   Strokes are open polylines {pts,w}; gaps and seams show the base colour underneath. */
const KC_ART=(()=>{
  const TAU=Math.PI*2, rad=d=>d*Math.PI/180;
  const circ=(cx,cy,r,n=120)=>{const p=[];for(let i=0;i<n;i++){const a=i/n*TAU;p.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]);}return p;};
  const ell=(cx,cy,rx,ry,deg=0,n=80)=>{const c=Math.cos(rad(deg)),s=Math.sin(rad(deg)),p=[];for(let i=0;i<n;i++){const a=i/n*TAU,x=rx*Math.cos(a),y=ry*Math.sin(a);p.push([cx+x*c-y*s,cy+x*s+y*c]);}return p;};
  const arc=(cx,cy,r,a0,a1,n=48)=>{const p=[];for(let i=0;i<=n;i++){const a=rad(a0+(a1-a0)*i/n);p.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]);}return p;};
  const quad=(p0,p1,p2,n=40)=>{const p=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;p.push([u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0],u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1]]);}return p;};
  const ngon=(cx,cy,r,k,deg)=>{const p=[];for(let i=0;i<k;i++){const a=rad(deg+i*360/k);p.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]);}return p;};
  const rotP=(pts,deg)=>{const c=Math.cos(rad(deg)),s=Math.sin(rad(deg));return pts.map(([x,y])=>[x*c-y*s,x*s+y*c]);};
  const sc=(pts,k)=>pts.map(([x,y])=>[x*k,y*k]);

  function basketball(D,s){ const R=D/2, tilt=20;
    const lines=[quad([-1.25,-0.04],[0,0.14],[1.25,-0.04]), quad([0.04,1.25],[-0.14,0],[0.04,-1.25]),
      arc(-1.45,0,1.05,-60,60), arc(1.45,0,1.05,120,240)].map(l=>rotP(sc(l,R),tilt));
    return {outline:[circ(0,0,R)], main:{add:[circ(0,0,R)],sub:[],subStrokes:lines.map(pts=>({pts,w:s}))}, detail:null}; }

  function stitched(D,s,o){ const R=D/2, w=Math.max(0.8,s*0.9), strokes=[];
    for(const side of [-1,1]){ const cx=side*o.c*R, r=o.r*R;
      for(let i=0;i<o.n;i++){ const t=-o.span+2*o.span*i/(o.n-1); const a=rad(side<0?t:180+t);
        const P=[cx+r*Math.cos(a),r*Math.sin(a)], N=[Math.cos(a),Math.sin(a)], T=[-Math.sin(a),Math.cos(a)];
        const A=o.a*R, B=o.b*R;
        const pts=[[P[0]+N[0]*A+T[0]*B,P[1]+N[1]*A+T[1]*B],[P[0],P[1]],[P[0]-N[0]*A+T[0]*B,P[1]-N[1]*A+T[1]*B]];
        if(pts.every(q=>Math.hypot(q[0],q[1])<R-w-0.6)) strokes.push({pts,w}); } }
    const rs=strokes.map(st=>({w:st.w,pts:rotP(st.pts,o.tilt)}));
    return {outline:[circ(0,0,R)], main:{add:[circ(0,0,R)],sub:[],subStrokes:[]}, detail:{add:[],addStrokes:rs}}; }
  const baseball=(D,s)=>stitched(D,s,{c:1.22,r:0.9,n:11,span:62,a:0.09,b:0.055,tilt:-20});
  const softball=(D,s)=>stitched(D,s,{c:1.2,r:0.88,n:8,span:58,a:0.12,b:0.07,tilt:-20});

  function soccer(D,s){ const R=D/2, pr=0.26*R, orr=0.84*R, por=0.29*R, sub=[], lines=[];
    sub.push(ngon(0,0,pr,5,90));
    const outer=[]; for(let k=0;k<5;k++){ const th=90+72*k, cx=orr*Math.cos(rad(th)), cy=orr*Math.sin(rad(th)); const pg=ngon(cx,cy,por,5,th+180); outer.push({th,pg}); sub.push(pg); }
    for(let k=0;k<5;k++){ const o=outer[k], n=outer[(k+1)%5];
      const cv=[pr*Math.cos(rad(o.th)),pr*Math.sin(rad(o.th))]; lines.push([cv,o.pg[0]]);
      const pick=(pg,tgt)=>pg.reduce((b,p)=>Math.hypot(p[0]-tgt[0],p[1]-tgt[1])<Math.hypot(b[0]-tgt[0],b[1]-tgt[1])?p:b);
      const a=pick(o.pg,[orr*Math.cos(rad(n.th)),orr*Math.sin(rad(n.th))]), b=pick(n.pg,[orr*Math.cos(rad(o.th)),orr*Math.sin(rad(o.th))]);
      lines.push([a,b]); const m=[(a[0]+b[0])/2,(a[1]+b[1])/2], th=o.th+36; lines.push([m,[1.3*R*Math.cos(rad(th)),1.3*R*Math.sin(rad(th))]]); }
    /* black pentagons as their own raised part, inset so a thin seam still shows around them */
    const inset=0.62*s, pents=[ngon(0,0,pr-inset,5,90), ...outer.map(o=>ngon(orr*Math.cos(rad(o.th)),orr*Math.sin(rad(o.th)),por-inset,5,o.th+180))];
    return {outline:[circ(0,0,R)], main:{add:[circ(0,0,R)],sub,subStrokes:lines.map(pts=>({pts,w:s}))}, detail:{add:pents,addStrokes:[]}}; }

  function pickleball(D){ const R=D/2, sub=[circ(0,0,0.13*R,40)];
    for(let k=0;k<6;k++){ const a=rad(90+60*k); sub.push(circ(0.47*R*Math.cos(a),0.47*R*Math.sin(a),0.11*R,40)); }
    for(let k=0;k<12;k++){ const a=rad(75+30*k); sub.push(circ(0.79*R*Math.cos(a),0.79*R*Math.sin(a),0.085*R,40)); }
    return {outline:[circ(0,0,R)], main:{add:[circ(0,0,R)],sub,subStrokes:[]}, detail:null}; }

  function football(D,s){ const a=0.66*D, b=0.38*D, rho=(a*a/b+b)/2, d=(a*a/b-b)/2, tilt=25, top=[], bot=[];
    for(let i=0;i<=80;i++){ const x=-a+2*a*i/80, y=Math.max(0,Math.sqrt(Math.max(0,rho*rho-x*x))-d); top.push([x,y]); }
    for(let i=79;i>0;i--){ const [x,y]=top[i]; bot.push([x,-y]); }
    const lens=rotP([...top,...bot],tilt); const w=Math.max(0.9,s);
    const st=[ {pts:[[-0.3*a,0],[0.3*a,0]],w} ];
    for(let i=0;i<5;i++){ const x=-0.22*a+0.11*a*i; st.push({pts:[[x,-0.2*b],[x,0.2*b]],w}); }
    for(const sx of [-1,1]) for(const off of [0.6,0.7]) st.push({pts:[[sx*off*a,-b*1.2],[sx*off*a,b*1.2]],w:w*1.2});
    return {outline:[lens], main:{add:[lens],sub:[],subStrokes:[]}, detail:{add:[],addStrokes:st.map(x=>({w:x.w,pts:rotP(x.pts,tilt)}))}}; }

  function paw(D){ const R=D/2;
    const pad=[ell(0,-0.3*R,0.5*R,0.34*R), circ(-0.26*R,-0.5*R,0.28*R,60), circ(0.26*R,-0.5*R,0.28*R,60)];
    const toes=[ell(-0.66*R,0.16*R,0.18*R,0.25*R,28), ell(-0.25*R,0.56*R,0.2*R,0.27*R,8), ell(0.25*R,0.56*R,0.2*R,0.27*R,-8), ell(0.66*R,0.16*R,0.18*R,0.25*R,-28)];
    const all=[...pad,...toes];
    return {outline:all, main:{add:all,sub:[],subStrokes:[]}, detail:null, closeGaps:true}; }

  const OBJECTS={
    basketball:{label:'Basketball',make:basketball,detail:null},
    baseball:{label:'Baseball',make:baseball,detail:'Stitches'},
    softball:{label:'Softball',make:softball,detail:'Stitches'},
    soccer:{label:'Soccer ball',make:soccer,detail:'Pentagons',roles:{main:3,detail:1},thumb:{main:'#F4F1E8',detail:'#2B2B2B'}},
    football:{label:'Football',make:football,detail:'Laces'},
    pickleball:{label:'Pickleball',make:pickleball,detail:null},
    paw:{label:'Dog paw',make:paw,detail:null},
  };
  return {OBJECTS,circ};
})();
if(typeof module!=='undefined') module.exports=KC_ART;
