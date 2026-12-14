const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const r=(a,b)=>{const[x,y]=[L(a),L(b)].sort((p,q)=>q-p);return ((x+.05)/(y+.05)).toFixed(2)};
for(const [n,a,b] of [["light btn #fff on #1f5eff","#ffffff","#1f5eff"],["dark btn OLD #fff on #5b8cff","#ffffff","#5b8cff"],["dark btn NEW #06122b on #6f9bff","#06122b","#6f9bff"],["light muted on white","#4a5568","#ffffff"],["dark muted on #121a2e","#a9b4c8","#121a2e"],["dark warn on #121a2e","#fbbf24","#121a2e"]]) console.log(n, r(a,b));
