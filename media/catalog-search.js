const catalogRoot = typeof document !== 'undefined' && document.currentScript ? new URL('../', document.currentScript.src) : null;
const products=[["Office Professional Plus 2013", "Office", "catalogo/office/office-2013/index.html", " proplus pro plus"], ["Office Professional Plus 2016", "Office", "catalogo/office/office-2016/index.html", " proplus pro plus"], ["Office Professional Plus 2019", "Office", "catalogo/office/office-2019/index.html", " proplus pro plus"], ["Office Professional Plus 2021", "Office", "catalogo/office/office-2021/index.html", " proplus pro plus"], ["Office Professional Plus 2024", "Office", "catalogo/office/office-2024/index.html", " proplus pro plus"], ["Project Professional 2019", "Office", "catalogo/office/project-2019/index.html", ""], ["Project Professional 2021", "Office", "catalogo/office/project-2021/index.html", ""], ["Visio Professional 2019", "Office", "catalogo/office/visio-2019/index.html", ""], ["Visio Professional 2021", "Office", "catalogo/office/visio-2021/index.html", ""], ["Avast SecureLine VPN", "Seguridad y VPN", "catalogo/seguridad-vpn/avast-secureline/index.html", "vpn privacidad"], ["Avast Ultimate", "Seguridad y VPN", "catalogo/seguridad-vpn/avast-ultimate/index.html", "vpn antivirus seguridad"], ["CCleaner Professional", "Seguridad y VPN", "catalogo/seguridad-vpn/ccleaner-pro/index.html", "limpieza optimizacion"], ["DrillBit", "Similitud e IA", "catalogo/similitud-ia/drillbit/index.html", "similitud ia plagio"], ["iThenticate", "Similitud e IA", "catalogo/similitud-ia/ithenticate/index.html", "similitud ia plagio"], ["Turnitin", "Similitud e IA", "catalogo/similitud-ia/turnitin/index.html", "similitud ia plagio"], ["Windows 10 Home", "Windows", "catalogo/windows/windows-10-home/index.html", ""], ["Windows 10 Enterprise LTSC 2021", "Windows", "catalogo/windows/windows-10-ltsc/index.html", "ltsc 2021"], ["Windows 10 Pro", "Windows", "catalogo/windows/windows-10-pro/index.html", ""], ["Windows 11 Enterprise", "Windows", "catalogo/windows/windows-11-enterprise/index.html", ""], ["Windows 11 Home", "Windows", "catalogo/windows/windows-11-home/index.html", ""], ["Windows 11 Pro", "Windows", "catalogo/windows/windows-11-pro/index.html", ""]];

const normalize = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().match(/[a-z]+|\d+/g) || [];
function distance(a,b){
 const d=Array.from({length:a.length+1},(_,i)=>[i]);
 d[0]=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++) for(let j=1;j<=b.length;j++){
 d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]));
 if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
 }
 return d[a.length][b.length];
}
function rank(query){
 const qs=normalize(String(query).slice(0,80)).filter(t=>!['de','el','la','para'].includes(t));
 if(!qs.length)return [];
 return products.map((product,index)=>{
 const [title,category,url,aliases]=product;
 const terms=normalize(title).map(t=>[t,0]).concat(normalize(aliases).map(t=>[t,2]));
 let score=0;
 for(const q of qs){
 let best=Infinity;
 for(const [t,penalty] of terms){
 if(t===q)best=Math.min(best,penalty);
 else if(!/^\d/.test(q)&&!/^\d/.test(t)){
 if(q.length>=2&&t.startsWith(q))best=Math.min(best,4+penalty);
 else if(q.length>=4&&Math.abs(q.length-t.length)<=(q.length>=7?2:1)&&distance(q,t)<=(q.length>=7?2:1))best=Math.min(best,8+penalty+distance(q,t));
 }
 }
 if(!Number.isFinite(best))return null;
 score+=best;
 }
 return {product,index,score};
 }).filter(Boolean).sort((a,b)=>a.score-b.score||a.index-b.index);
}
if(typeof module!=='undefined')module.exports={rank};
if(typeof document!=='undefined')document.querySelectorAll('[data-catalog-search]').forEach(box=>{
 const input=box.querySelector('input'), results=box.querySelector('.searchResults'), summary=box.querySelector('.searchSummary'), list=box.querySelector('ul'), empty=box.querySelector('.searchEmpty');
 let rows=[];
 function render(){
 const query=input.value.trim(); rows=query.length>1?rank(query):[];
 list.replaceChildren();
 rows.forEach(({product:[title,category,url]})=>{
 const li=document.createElement('li'), a=document.createElement('a'), small=document.createElement('small');
 a.href=new URL(url,catalogRoot).href;a.textContent=title;
 small.textContent=category;
 a.append(small);li.append(a);list.append(li);
 });
 results.hidden=query.length<2;empty.hidden=rows.length>0;
 summary.textContent=query.length<2?'':rows.length?rows.length+' '+(rows.length===1?'resultado':'resultados'):'Sin resultados';
 }
 input.addEventListener('input',render);
 document.addEventListener('pointerdown',e=>{if(!box.contains(e.target))results.hidden=true;});
 box.addEventListener('focusout',e=>{if(!box.contains(e.relatedTarget))results.hidden=true;});
 input.addEventListener('focus',render);
 box.addEventListener('submit',e=>{e.preventDefault();if(rows.length)location.assign(new URL(rows[0].product[2],catalogRoot).href);});
 box.addEventListener('keydown',e=>{
 if(e.key==='Escape' && input.value){e.preventDefault();e.stopPropagation();input.value='';render();input.focus();return;}
 if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
 const links=Array.from(list.querySelectorAll('a'));if(!links.length)return;
 const i=links.indexOf(document.activeElement);e.preventDefault();
 if(e.key==='ArrowUp'&&i===0){input.focus();return;}
 links[i<0?(e.key==='ArrowDown'?0:links.length-1):Math.max(0,Math.min(links.length-1,i+(e.key==='ArrowDown'?1:-1)))].focus();
 });
 render();
});
