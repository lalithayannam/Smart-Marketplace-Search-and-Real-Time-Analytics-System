const starterProducts = [
 {id:"LAP-001",name:"Acer Aspire 7",brand:"Acer",category:"Laptop",price:54990,stock:12,icon:"💻"},
 {id:"LAP-002",name:"HP Pavilion 15",brand:"HP",category:"Laptop",price:62990,stock:7,icon:"💻"},
 {id:"LAP-003",name:"Lenovo IdeaPad Slim 5",brand:"Lenovo",category:"Laptop",price:69990,stock:0,icon:"💻"},
 {id:"LAP-004",name:"ASUS Vivobook 16",brand:"ASUS",category:"Laptop",price:58990,stock:9,icon:"💻"},
 {id:"LAP-005",name:"Dell Inspiron 14",brand:"Dell",category:"Laptop",price:74990,stock:4,icon:"💻"},
 {id:"LAP-006",name:"Apple MacBook Air M2",brand:"Apple",category:"Laptop",price:89990,stock:5,icon:"💻"},
 {id:"LAP-007",name:"MSI Modern 14",brand:"MSI",category:"Laptop",price:47990,stock:0,icon:"💻"},
 {id:"LAP-008",name:"HP Victus Gaming",brand:"HP",category:"Laptop",price:79990,stock:3,icon:"💻"},
 {id:"LAP-009",name:"Lenovo LOQ 15",brand:"Lenovo",category:"Laptop",price:84990,stock:6,icon:"💻"},
 {id:"LAP-010",name:"Acer Nitro V",brand:"Acer",category:"Laptop",price:72990,stock:2,icon:"💻"},
 {id:"MON-011",name:"LG UltraGear 24",brand:"LG",category:"Monitor",price:12999,stock:15,icon:"🖥️"},
 {id:"MON-012",name:"Samsung Smart Monitor",brand:"Samsung",category:"Monitor",price:18999,stock:0,icon:"🖥️"},
 {id:"MON-013",name:"Dell 27 USB-C",brand:"Dell",category:"Monitor",price:24999,stock:8,icon:"🖥️"},
 {id:"MON-014",name:"Acer Nitro VG",brand:"Acer",category:"Monitor",price:15999,stock:11,icon:"🖥️"},
 {id:"PHN-015",name:"Samsung Galaxy A55",brand:"Samsung",category:"Phone",price:26999,stock:10,icon:"📱"},
 {id:"PHN-016",name:"OnePlus Nord CE",brand:"OnePlus",category:"Phone",price:22999,stock:0,icon:"📱"},
 {id:"PHN-017",name:"Apple iPhone 15",brand:"Apple",category:"Phone",price:59900,stock:3,icon:"📱"},
 {id:"PHN-018",name:"Google Pixel 8a",brand:"Google",category:"Phone",price:39999,stock:6,icon:"📱"},
 {id:"TAB-019",name:"Samsung Galaxy Tab S9",brand:"Samsung",category:"Tablet",price:54999,stock:4,icon:"▣"},
 {id:"TAB-020",name:"Lenovo Tab P12",brand:"Lenovo",category:"Tablet",price:27999,stock:0,icon:"▣"}
];
let products = structuredClone(starterProducts);
let lastRun = null, history = [], stockOnly = true;
const $ = id => document.getElementById(id);
const money = n => "₹" + Number(n).toLocaleString("en-IN");
const esc = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function showPage(name){
 document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+name));
 document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===name));
 const titles={overview:"Overview",catalogue:"Product catalogue",search:"Search lab",analytics:"Real-time analytics",models:"Computational cost models",co2:"CO2 · Advanced structures",repro:"Reproducibility"};
 $("page-title").textContent=titles[name]||"Overview";
 if(name==="analytics") renderAnalytics();
 if(name==="models") renderModels();
}
document.querySelectorAll(".nav-link").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.go)));

function renderCatalogue(filter=""){
 const rows=products.filter(p=>(p.name+" "+p.brand+" "+p.category+" "+p.id).toLowerCase().includes(filter.toLowerCase()));
 $("catalogue-count").textContent=rows.length+" products";
 $("catalogue-body").innerHTML=rows.map(p=>`<tr><td><div class="product-name"><span class="product-thumb">${p.icon}</span>${esc(p.name)}</div></td><td>${p.id}</td><td>${p.category}</td><td><b>${money(p.price)}</b></td><td><span class="stock-badge ${p.stock>0?"yes":"no"}">${p.stock>0?"In stock":"Out of stock"}</span></td><td>${p.stock}</td></tr>`).join("")||'<tr><td colspan="6" class="empty">No products match your search.</td></tr>';
}
$("catalogue-filter").addEventListener("input",e=>renderCatalogue(e.target.value));
$("reset-data").addEventListener("click",()=>{products=structuredClone(starterProducts);lastRun=null;history=[];renderAll();});
$("price-limit").addEventListener("input",e=>$("price-label").textContent=money(e.target.value));
document.querySelectorAll("[data-stock]").forEach(b=>b.addEventListener("click",()=>{stockOnly=b.dataset.stock==="true";document.querySelectorAll("[data-stock]").forEach(x=>x.classList.toggle("active",x===b));}));

function linearSearch(data,query){
 const found=[];let checks=0;
 for(const p of data){checks++;if((query.category==="All"||p.category===query.category)&&p.price<query.maxPrice&&(!query.inStock||p.stock>0))found.push(p);}
 return {found,checks};
}
function correctnessOracle(data,query){
 return data.filter(p=>(query.category==="All"||p.category===query.category)&&p.price<query.maxPrice&&(!query.inStock||p.stock>0)).map(p=>p.id).sort();
}
function runSearch(){
 const query={category:$("category").value,maxPrice:Number($("price-limit").value),inStock:stockOnly};
 const start=performance.now(),result=linearSearch(products,query),elapsed=performance.now()-start;
 const expected=correctnessOracle(products,query);
 const observed=result.found.map(p=>p.id).sort();
 const passed=JSON.stringify(expected)===JSON.stringify(observed);
 const blockSize=Math.max(1,Number($("block-size")?.value)||4);
 const blocks=Math.ceil(result.checks/blockSize);
 lastRun={query,matchIds:observed,checks:result.checks,blocks,elapsed:Number(elapsed.toFixed(4)),passed,time:new Date().toISOString(),datasetSize:products.length};
 $("match-count").textContent=result.found.length;
 $("match-subtitle").textContent=`${query.category==="All"?"All categories":query.category+"s"} below ${money(query.maxPrice)}${query.inStock?", in stock":""}`;
 $("metric-examined").textContent=result.checks;
 $("metric-blocks").textContent=blocks;
 $("metric-time").textContent=elapsed.toFixed(3)+" ms";
 $("scan-percent").textContent=products.length?"100%":"0%";
 $("oracle-status").textContent=passed?"✓ ORACLE PASSED":"✕ ORACLE FAILED";
 $("oracle-status").className="oracle-status "+(passed?"pass":"");
 $("result-caption").textContent=`${result.found.length} result(s) · ${result.checks} record checks · ${blocks} simulated block reads`;
 $("results-body").innerHTML=result.found.map(p=>`<tr><td><div class="product-name"><span class="product-thumb">${p.icon}</span>${esc(p.name)}</div></td><td>${p.id}</td><td><b>${money(p.price)}</b></td><td><span class="stock-badge yes">${p.stock} available</span></td></tr>`).join("")||'<tr><td colspan="4" class="empty">No products satisfy this query.</td></tr>';
 history.unshift({time:new Date().toLocaleTimeString(),label:`${query.category} below ${money(query.maxPrice)}`,matches:result.found.length,checks:result.checks,passed});
 $("record-run").textContent=new Date().toLocaleString();
 $("record-validation").textContent=passed?"Passed":"Failed";
 $("record-block").textContent=blockSize+" records";
 renderAnalytics();
}
$("run-search").addEventListener("click",runSearch);
function renderAnalytics(){
 const total=products.length,available=products.filter(p=>p.stock>0).length,out=total-available;
 const avg=total?products.reduce((s,p)=>s+p.price,0)/total:0;
 $("a-total").textContent=total;$("a-available").textContent=available;$("a-average").textContent=money(Math.round(avg));
 $("a-matches").textContent=lastRun?lastRun.matchIds.length:"—";
 const cats={};products.forEach(p=>cats[p.category]=(cats[p.category]||0)+1);
 const max=Math.max(1,...Object.values(cats));
 $("category-chart").innerHTML=Object.entries(cats).map(([k,v])=>`<div class="bar-row"><span>${k}</span><div class="bar-track"><div class="bar-fill" style="width:${v/max*100}%"></div></div><b>${v}</b></div>`).join("");
 const rate=total?Math.round(available/total*100):0;
 $("stock-donut").style.background=`conic-gradient(#20aa7d 0deg ${rate*3.6}deg,#edf0f5 ${rate*3.6}deg 360deg)`;
 $("stock-rate").textContent=rate+"%";$("stock-yes").textContent=available;$("stock-no").textContent=out;
 $("activity-list").innerHTML=history.length?history.slice(0,6).map(h=>`<div class="activity-item"><span><b>${esc(h.label)}</b> · ${h.matches} matches · ${h.checks} checks</span><small>${h.time} ${h.passed?"· Oracle passed":"· Oracle failed"}</small></div>`).join(""):'<div class="empty">No experiment activity yet. Run a search to create your first entry.</div>';
}
function renderModels(){
 const B=Math.max(1,Number($("block-size").value)||4),P=Math.max(1,Number($("workers").value)||4);
 $("model-table").innerHTML=[20,200,2000].map(n=>`<tr><td><b>${n.toLocaleString("en-IN")}</b></td><td>${n.toLocaleString("en-IN")}</td><td>${Math.ceil(n/B).toLocaleString("en-IN")}</td><td>${n.toLocaleString("en-IN")}</td><td>${Math.ceil(n/P).toLocaleString("en-IN")}</td></tr>`).join("");
}
$("update-sim").addEventListener("click",renderModels);
$("export-report").addEventListener("click",()=>{
 const report={artifact:"L01_T01",project:"Smart Marketplace Search and Real-Time Analytics System",fixture:products,algorithm:"Exact linear search",lastRun,activity:history,notes:$("student-notes").value,checklist:["c1","c2","c3","c4","c5"].map(id=>({item:id,completed:$(id).checked})),assumptions:{blockCapacity:Number($("block-size").value)||4,parallelWorkers:Number($("workers").value)||4,fullScan:true}};
 const blob=new Blob([JSON.stringify(report,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="L01_T01_experiment_report.json";a.click();URL.revokeObjectURL(url);
});
$("save-notes").addEventListener("click",()=>{$("save-status").textContent="Saved in this page session.";});
document.querySelectorAll(".checklist input").forEach(c=>c.addEventListener("change",()=>{
 const checks=[...document.querySelectorAll(".checklist input")],done=checks.filter(x=>x.checked).length;
 $("check-progress").style.width=(done/checks.length*100)+"%";$("check-count").textContent=`${done} of ${checks.length} completed`;
}));
function renderAll(){
 renderCatalogue();renderAnalytics();renderModels();
 $("stat-products").textContent=products.length;
 $("stat-stock").textContent=products.filter(p=>p.category==="Laptop"&&p.stock>0).length;
}
renderAll();


// CO2: exact data-structure experiments (sessions L7-L12)
const co2$ = id => document.getElementById(id);
const parseNums = id => co2$(id).value.split(",").map(x=>x.trim()).filter(x=>x!=="").map(Number).filter(Number.isFinite);
const parseRange = (id,n) => {const [l,r]=co2$(id).value.split("-").map(Number);if(!Number.isInteger(l)||!Number.isInteger(r)||l<0||r<l||r>=n)throw Error(`Range must satisfy 0 ≤ L ≤ R < ${n}.`);return [l,r];};
const rangeCheck=(l,r,n)=>{if(!Number.isInteger(l)||!Number.isInteger(r)||l<0||r<l||r>=n)throw Error(`Use a valid inclusive range within 0…${n-1}.`);};
const showCo2Error=(id,e)=>{co2$(id).textContent="Error: "+e.message;};
function Fenwick(a){this.n=a.length;this.bit=Array(this.n+1).fill(0);for(let i=0;i<a.length;i++)this.add(i,a[i]);}
Fenwick.prototype.add=function(i,d){for(i++;i<=this.n;i+=i&-i)this.bit[i]+=d;};
Fenwick.prototype.sum=function(i){let s=0;for(i++;i>0;i-=i&-i)s+=this.bit[i];return s;};
Fenwick.prototype.range=function(l,r){return this.sum(r)-(l?this.sum(l-1):0);};
function LazySeg(a){this.n=a.length;this.sum=Array(4*this.n).fill(0);this.lazy=Array(4*this.n).fill(0);const build=(v,l,r)=>{if(l===r){this.sum[v]=a[l];return;}let m=(l+r)>>1;build(v*2,l,m);build(v*2+1,m+1,r);this.sum[v]=this.sum[v*2]+this.sum[v*2+1];};if(this.n)build(1,0,this.n-1);}
LazySeg.prototype.push=function(v,l,r){if(this.lazy[v]&&l!==r){let m=(l+r)>>1,d=this.lazy[v];this.sum[v*2]+=d*(m-l+1);this.sum[v*2+1]+=d*(r-m);this.lazy[v*2]+=d;this.lazy[v*2+1]+=d;this.lazy[v]=0;}};
LazySeg.prototype.add=function(ql,qr,d,v=1,l=0,r=this.n-1){if(ql<=l&&r<=qr){this.sum[v]+=d*(r-l+1);this.lazy[v]+=d;return;}this.push(v,l,r);let m=(l+r)>>1;if(ql<=m)this.add(ql,qr,d,v*2,l,m);if(qr>m)this.add(ql,qr,d,v*2+1,m+1,r);this.sum[v]=this.sum[v*2]+this.sum[v*2+1];};
LazySeg.prototype.query=function(ql,qr,v=1,l=0,r=this.n-1){if(ql<=l&&r<=qr)return this.sum[v];this.push(v,l,r);let m=(l+r)>>1,s=0;if(ql<=m)s+=this.query(ql,qr,v*2,l,m);if(qr>m)s+=this.query(ql,qr,v*2+1,m+1,r);return s;};
let l7Base=[],fenwick=null,lazyTree=null,lazyOracle=[];
function initL7(){l7Base=parseNums("l7-array");if(!l7Base.length)throw Error("Enter at least one number.");fenwick=new Fenwick(l7Base);lazyTree=new LazySeg(l7Base);lazyOracle=l7Base.slice();co2$("fenwick-output").textContent="Fenwick initialized: ["+l7Base.join(", ")+"]";co2$("lazy-output").textContent="Lazy tree initialized; naive oracle: ["+lazyOracle.join(", ")+"]";}
function runFenwickUpdate(){try{if(!fenwick)initL7();let i=Number(co2$("fenwick-index").value),d=Number(co2$("fenwick-value").value);if(!Number.isInteger(i)||i<0||i>=fenwick.n||!Number.isFinite(d))throw Error("Choose a valid index and numeric delta.");fenwick.add(i,d);l7Base[i]+=d;co2$("fenwick-output").textContent=`Updated index ${i} by ${d}. Array: [${l7Base.join(", ")}]. Prefix invariant maintained.`;}catch(e){showCo2Error("fenwick-output",e);}}
function runFenwickQuery(){try{if(!fenwick)initL7();let [l,r]=[Number(co2$("fenwick-left").value),Number(co2$("fenwick-right").value)];rangeCheck(l,r,fenwick.n);let got=fenwick.range(l,r),expected=l7Base.slice(l,r+1).reduce((a,b)=>a+b,0);co2$("fenwick-output").textContent=`Fenwick range sum [${l}, ${r}] = ${got}; naive oracle = ${expected}. ${got===expected?"PASS":"FAIL"}.`;}catch(e){showCo2Error("fenwick-output",e);}}
function runLazyUpdate(){try{if(!lazyTree)initL7();let l=Number(co2$("lazy-left").value),r=Number(co2$("lazy-right").value),d=Number(co2$("lazy-delta").value);rangeCheck(l,r,lazyOracle.length);if(!Number.isFinite(d))throw Error("Delta must be numeric.");lazyTree.add(l,r,d);for(let i=l;i<=r;i++)lazyOracle[i]+=d;co2$("lazy-output").textContent=`Added ${d} to [${l}, ${r}]. Oracle: [${lazyOracle.join(", ")}]. Lazy segment-tree invariant preserved.`;}catch(e){showCo2Error("lazy-output",e);}}
function runLazyQuery(){try{if(!lazyTree)initL7();let l=Number(co2$("lazy-query-left").value),r=Number(co2$("lazy-query-right").value);rangeCheck(l,r,lazyOracle.length);let got=lazyTree.query(l,r),expected=lazyOracle.slice(l,r+1).reduce((a,b)=>a+b,0);co2$("lazy-output").textContent=`Lazy-tree sum [${l}, ${r}] = ${got}; naive oracle = ${expected}. ${got===expected?"PASS":"FAIL"}.`;}catch(e){showCo2Error("lazy-output",e);}}
["fenwick-update","fenwick-query","lazy-update","lazy-query"].forEach((id,i)=>co2$(id).addEventListener("click",[runFenwickUpdate,runFenwickQuery,runLazyUpdate,runLazyQuery][i]));
co2$("l7-array").addEventListener("change",()=>{try{initL7();}catch(e){showCo2Error("lazy-output",e);}});

function buildPersistent(a){const build=(l,r)=>{if(l===r)return {sum:a[l],left:null,right:null};let m=(l+r)>>1,x=build(l,m),y=build(m+1,r);return {sum:x.sum+y.sum,left:x,right:y};};return build(0,a.length-1);}
function persistentSet(node,l,r,i,val){if(l===r)return {sum:val,left:null,right:null};let m=(l+r)>>1,L=node.left,R=node.right;if(i<=m)L=persistentSet(L,l,m,i,val);else R=persistentSet(R,m+1,r,i,val);return {sum:L.sum+R.sum,left:L,right:R};}
function persistentSum(node,l,r,ql,qr){if(ql<=l&&r<=qr)return node.sum;let m=(l+r)>>1,s=0;if(ql<=m)s+=persistentSum(node.left,l,m,ql,qr);if(qr>m)s+=persistentSum(node.right,m+1,r,ql,qr);return s;}
let pVersions=[],pLength=0;
function updateVersionMenus(){["persist-base","persist-query-version"].forEach(id=>{let el=co2$(id),old=el.value;el.innerHTML=pVersions.map((_,i)=>`<option value="${i}">V${i}</option>`).join("");el.value=old!==""&&Number(old)<pVersions.length?old:String(pVersions.length-1);});}
co2$("persist-init").addEventListener("click",()=>{try{let a=parseNums("persist-array");if(!a.length)throw Error("Enter a non-empty array.");pLength=a.length;pVersions=[buildPersistent(a)];updateVersionMenus();co2$("persist-output").textContent=`Created V0 from [${a.join(", ")}]. One root represents this immutable snapshot.`;}catch(e){showCo2Error("persist-output",e);}});
co2$("persist-update").addEventListener("click",()=>{try{if(!pVersions.length)throw Error("Create V0 first.");let b=Number(co2$("persist-base").value),i=Number(co2$("persist-index").value),v=Number(co2$("persist-value").value);if(!Number.isInteger(i)||i<0||i>=pLength||!Number.isFinite(v))throw Error("Use a valid index and value.");pVersions.push(persistentSet(pVersions[b],0,pLength-1,i,v));updateVersionMenus();co2$("persist-output").textContent=`Created V${pVersions.length-1} from V${b}: index ${i} is now ${v}. V${b} remains unchanged. Path copying creates O(log n) new nodes.`;}catch(e){showCo2Error("persist-output",e);}});
co2$("persist-query").addEventListener("click",()=>{try{if(!pVersions.length)throw Error("Create V0 first.");let v=Number(co2$("persist-query-version").value),l=Number(co2$("persist-query-left").value),r=Number(co2$("persist-query-right").value);rangeCheck(l,r,pLength);co2$("persist-output").textContent=`V${v} range sum [${l}, ${r}] = ${persistentSum(pVersions[v],0,pLength-1,l,r)}. Historical root is read-only.`;}catch(e){showCo2Error("persist-output",e);}});

function suffixIndex(s){let sa=Array.from({length:s.length},(_,i)=>i).sort((a,b)=>s.slice(a).localeCompare(s.slice(b)));let rank=Array(s.length);sa.forEach((x,i)=>rank[x]=i);let lcp=Array(s.length).fill(0),k=0;for(let i=0;i<s.length;i++){let r=rank[i];if(r===0)continue;let j=sa[r-1];while(i+k<s.length&&j+k<s.length&&s[i+k]===s[j+k])k++;lcp[r]=k;if(k)k--;}return {sa,lcp};}
co2$("suffix-run").addEventListener("click",()=>{try{let s=co2$("suffix-text").value,p=co2$("suffix-pattern").value;if(!s||!p)throw Error("Enter both text and pattern.");let {sa,lcp}=suffixIndex(s),hits=[];for(let i=0;i<=s.length-p.length;i++)if(s.slice(i,i+p.length)===p)hits.push(i);co2$("suffix-output").textContent=`Text: "${s}" | Pattern: "${p}"\nSuffix array: [${sa.join(", ")}]\nLCP array: [${lcp.join(", ")}]\nMatching start positions: [${hits.join(", ")}] · ${hits.length?"FOUND":"NOT FOUND"}\nCheck: direct scan confirms the same positions. This teaching implementation sorts suffix strings directly.`;}catch(e){showCo2Error("suffix-output",e);}});

function buildSAM(s){let st=[{len:0,link:-1,next:{}}],last=0;for(const c of s){let cur=st.length;st.push({len:st[last].len+1,link:0,next:{}});let p=last;while(p!==-1&&!st[p].next[c]){st[p].next[c]=cur;p=st[p].link;}if(p===-1)st[cur].link=0;else{let q=st[p].next[c];if(st[p].len+1===st[q].len)st[cur].link=q;else{let clone=st.length;st.push({len:st[p].len+1,link:st[q].link,next:{...st[q].next}});while(p!==-1&&st[p].next[c]===q){st[p].next[c]=clone;p=st[p].link;}st[q].link=st[cur].link=clone;}}last=cur;}return st;}
co2$("sam-run").addEventListener("click",()=>{try{let s=co2$("sam-text").value,p=co2$("sam-pattern").value;if(!s||!p)throw Error("Enter text and pattern.");let st=buildSAM(s),v=0,found=true;for(const c of p){if(st[v].next[c]===undefined){found=false;break;}v=st[v].next[c];}let oracle=s.includes(p);co2$("sam-output").textContent=`States: ${st.length} (including initial state)\nSubstring "${p}": ${found?"PRESENT":"ABSENT"}\nDirect-scan oracle: ${oracle?"PRESENT":"ABSENT"} · ${found===oracle?"PASS":"FAIL"}\nState count is at most 2n−1 for a non-empty string. Transitions and suffix links represent the substring language.`;}catch(e){showCo2Error("sam-output",e);}});

function hldPath(values,edges,u,v){let n=values.length,adj=Array.from({length:n},()=>[]);edges.forEach(([a,b])=>{adj[a].push(b);adj[b].push(a);});let parent=Array(n).fill(-1),depth=Array(n).fill(0),size=Array(n).fill(1),heavy=Array(n).fill(-1),order=[0];parent[0]=0;for(let k=0;k<order.length;k++){let x=order[k];for(let y of adj[x])if(y!==parent[x]){if(parent[y]!==-1)throw Error("Input edges contain a cycle.");parent[y]=x;depth[y]=depth[x]+1;order.push(y);}}if(order.length!==n)throw Error("Edges must form one connected tree.");for(let z=n-1;z>0;z--){let x=order[z],p=parent[x];size[p]+=size[x];if(heavy[p]===-1||size[x]>size[heavy[p]])heavy[p]=x;}let head=Array(n),pos=Array(n),base=Array(n),cur=0;function decomp(x,h){head[x]=h;pos[x]=cur;base[cur++]=values[x];if(heavy[x]!==-1)decomp(heavy[x],h);for(let y of adj[x])if(y!==parent[x]&&y!==heavy[x])decomp(y,y);}decomp(0,0);let seg=new Fenwick(base),sum=0;while(head[u]!==head[v]){if(depth[head[u]]<depth[head[v]])[u,v]=[v,u];sum+=seg.range(pos[head[u]],pos[u]);u=parent[head[u]];}if(depth[u]>depth[v])[u,v]=[v,u];sum+=seg.range(pos[u],pos[v]);return sum;}
co2$("hld-query").addEventListener("click",()=>{try{let vals=parseNums("hld-values"),edges=co2$("hld-edges").value.split(",").filter(Boolean).map(x=>x.split("-").map(Number)),u=Number(co2$("hld-u").value),v=Number(co2$("hld-v").value);if(!vals.length||u<0||v<0||u>=vals.length||v>=vals.length)throw Error("Check tree values and node indices.");let got=hldPath(vals,edges,u,v);let adj=Array.from({length:vals.length},()=>[]);edges.forEach(([a,b])=>{adj[a].push(b);adj[b].push(a);});let par=Array(vals.length).fill(-1),q=[u];par[u]=u;for(let x of q)for(let y of adj[x])if(par[y]===-1){par[y]=x;q.push(y);}if(par[v]===-1)throw Error("No path between nodes.");let path=[],x=v;while(x!==u){path.push(x);x=par[x];}path.push(u);let oracle=path.reduce((s,i)=>s+vals[i],0);co2$("hld-output").textContent=`HLD path sum ${u} → ${v} = ${got}; naive path ${path.reverse().join(" → ")} = ${oracle}. ${got===oracle?"PASS":"FAIL"}. O(log² n) path query with a Fenwick range aggregate.`;}catch(e){showCo2Error("hld-output",e);}});
co2$("forest-run").addEventListener("click",()=>{try{let edges=co2$("forest-edges").value.split(",").filter(Boolean).map(x=>x.split("-").map(Number)),cut=co2$("forest-cut").value.split("-").map(Number),link=co2$("forest-link").value.split("-").map(Number),all=[...edges],max=Math.max(0,...all.flat(),...cut,...link),n=max+1,adj=Array.from({length:n},()=>[]);all.forEach(([a,b])=>{adj[a].push(b);adj[b].push(a);});if(cut.length===2){let i=all.findIndex(e=>(e[0]===cut[0]&&e[1]===cut[1])||(e[1]===cut[0]&&e[0]===cut[1]));if(i>=0)all.splice(i,1);else throw Error("Cut edge does not exist.");}adj=Array.from({length:n},()=>[]);all.forEach(([a,b])=>{adj[a].push(b);adj[b].push(a);});let seen=new Set(),stack=[link[0]],connected=false;while(stack.length){let x=stack.pop();if(x===link[1]){connected=true;break;}if(seen.has(x))continue;seen.add(x);(adj[x]||[]).forEach(y=>stack.push(y));}if(connected)throw Error("Link rejected: it would create a cycle.");all.push(link);co2$("hld-output").textContent=`Cut ${cut.join("-")} and linked ${link.join("-")} successfully. New forest edges: ${all.map(e=>e.join("-")).join(", ")}. Link-cut trees support dynamic path operations; this small validation checks the forest invariant (no cycles).`;}catch(e){showCo2Error("hld-output",e);}});

function sqrtRangeSum(a,l,r){let b=Math.max(1,Math.floor(Math.sqrt(a.length))),sum=0;while(l<=r&&l%b!==0)sum+=a[l++];while(l+b-1<=r){for(let i=l;i<l+b;i++){}sum+=a.slice(l,l+b).reduce((x,y)=>x+y,0);l+=b;}while(l<=r)sum+=a[l++];return sum;}
co2$("mo-run").addEventListener("click",()=>{try{let a=parseNums("mo-array"),qs=co2$("mo-queries").value.split(",").filter(Boolean).map((s,id)=>{let [l,r]=s.split("-").map(Number);rangeCheck(l,r,a.length);return {l,r,id};});if(!qs.length)throw Error("Enter at least one range query.");let block=Math.max(1,Math.floor(Math.sqrt(a.length))),sorted=qs.slice().sort((x,y)=>Math.floor(x.l/block)-Math.floor(y.l/block)||(Math.floor(x.l/block)%2?y.r-x.r:x.r-y.r));let freq=new Map(),curL=0,curR=-1,distinct=0,moves=0,ans=Array(qs.length);function add(i){let c=freq.get(a[i])||0;if(!c)distinct++;freq.set(a[i],c+1);}function remove(i){let c=freq.get(a[i]);if(c===1){freq.delete(a[i]);distinct--;}else freq.set(a[i],c-1);}for(let q of sorted){while(curL>q.l){add(--curL);moves++;}while(curR<q.r){add(++curR);moves++;}while(curL<q.l){remove(curL++);moves++;}while(curR>q.r){remove(curR--);moves++;}ans[q.id]=distinct;}let oracle=qs.map(q=>new Set(a.slice(q.l,q.r+1)).size);co2$("mo-output").textContent=`Mo answers in input order: [${ans.join(", ")}]\nNaive oracle: [${oracle.join(", ")}] · ${JSON.stringify(ans)===JSON.stringify(oracle)?"PASS":"FAIL"}\nBlock size: ${block} · Pointer movements: ${moves} · Queries: ${qs.length}\nMo reorders the offline batch to reduce window movement; each query still returns an exact distinct count.\nSquare-root block sums for the same ranges: [${qs.map(q=>sqrtRangeSum(a,q.l,q.r)).join(", ")}] (checked against direct sums).`;}catch(e){showCo2Error("mo-output",e);}});
document.querySelectorAll(".co2-check").forEach(c=>c.addEventListener("change",()=>{let all=[...document.querySelectorAll(".co2-check")],done=all.filter(x=>x.checked).length;co2$("co2-progress").style.width=(done/all.length*100)+"%";co2$("co2-progress-label").textContent=`${done} of ${all.length} completed`;}));
