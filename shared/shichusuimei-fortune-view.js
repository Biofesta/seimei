/* 既存のバイオリズム画面へ追加する独立表示。 */
(function(g){'use strict';
 const base=new URL('.',document.currentScript.src), key='omifuda_fortune_profile_v1';
 let deps;
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 function script(file){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=new URL(file,base).href;s.onload=resolve;s.onerror=()=>{s.remove();reject(Error('四柱推命のファイルを読み込めません。'));};document.head.append(s);});}
 async function json(file){const response=await fetch(new URL(file,base).href,{cache:'no-store'});if(!response.ok)throw Error('四柱推命のデータを読み込めません。');return response.json();}
 function load(){if(!deps)deps=(async()=>{if(!g.Solar)await script('lunar.js');if(!g.Shichusuimei)await script('shichusuimei.js');if(!g.OmifudaFortune)await script('shichusuimei-fortune.js');return Promise.all([json('shichusuimei-fortune-rules.json'),json('shichusuimei-fortune-advice.json')]);})().catch(e=>{deps=null;throw e;});return deps;}
 function read(birth){try{const p=JSON.parse(localStorage.getItem(key)||'null');return p&&p.birth===birth?p:{sex:'',birthTime:''};}catch{return {sex:'',birthTime:''};}}
 function style(){if(document.getElementById('omifuda-fortune-style'))return;const s=el('style');s.id='omifuda-fortune-style';s.textContent=`.omf-fortune{margin:16px 0;color:#342c31;box-sizing:border-box}.omf-fortune *{box-sizing:border-box}.omf-fortune .omf-title,.omf-fortune .omf-subtitle{display:block;text-align:center;font-weight:700;line-height:1.45;margin:0;color:#843b5b}.omf-fortune .omf-title{font-size:24px}.omf-fortune .omf-subtitle{font-size:19px;margin-bottom:12px}.omf-fortune .omf-result{background:#fff;padding:12px;border:2px solid #843b5b;border-radius:12px}.omf-fortune .omf-small{font-size:12px;line-height:1.65;color:#62565b;margin:8px 0;overflow-wrap:anywhere}.omf-fortune svg{display:block;position:static;width:100%;height:auto;max-width:950px;margin:auto;overflow:visible}.omf-fortune .omf-bars{display:grid;gap:9px;margin:12px 0 18px}.omf-fortune .omf-row{display:grid;grid-template-columns:2.7em minmax(0,1fr) 5.4em;align-items:center;gap:8px;font-size:15px}.omf-fortune .omf-label{font-weight:700}.omf-fortune .omf-grade{text-align:right;font-size:13px;white-space:nowrap}.omf-fortune .omf-track{height:14px;border-radius:9px;background:#eee;overflow:hidden}.omf-fortune .omf-fill{height:100%;border-radius:9px}.omf-fortune .omf-advice{border:3px solid #843b5b;border-radius:10px;padding:12px;font-size:18px;line-height:1.8}.omf-fortune .omf-advice h4{font-size:19px;text-align:center;color:#843b5b;margin:0 0 8px}.omf-fortune .omf-advice p{margin:0}.omf-fortune .omf-legend{text-align:center;font-size:12px;color:#554950}.omf-fortune .omf-warning{font-size:13px;line-height:1.6;color:#77502b}.omf-fortune [hidden]{display:none!important}@media(max-width:420px){.omf-fortune .omf-result{padding:8px}.omf-fortune .omf-row{gap:5px}.omf-fortune .omf-subtitle{font-size:17px}.omf-fortune .omf-grade{font-size:12px}}`;document.head.append(s);}
 const utc=s=>Date.parse(s+'T12:00:00Z');
 function clamp(v,min,max){return Math.min(max,Math.max(min,v));}
 function bigScoreToDisplay(score,rules){
  const values=(rules&&Array.isArray(rules.roleScores)?rules.roleScores.flat():[]).map(v=>Math.abs(Number(v)||0));
  const maxRole=Math.max(2,...values);
  return clamp(40+(Number(score)||0)/maxRole*50,-10,90);
 }
 function chart(r,rules){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 400 304');svg.setAttribute('role','img');svg.setAttribute('aria-label','大運の階段式グラフと今日の運勢の参考位置');
  function draw(tag,a,t){const n=document.createElementNS(ns,tag);Object.entries(a).forEach(([k,v])=>n.setAttribute(k,v));if(t!==undefined)n.textContent=t;svg.append(n);return n;}
  const left=70,right=390,top=26,bottom=272;const startYear=Math.floor(Number(r.birth.slice(0,4))/10)*10,endYear=Math.ceil(r.endYear/10)*10;const lo=Date.UTC(startYear,0,1),hi=Date.UTC(endYear,0,1);const x=ms=>left+(ms-lo)/(hi-lo)*(right-left),y=v=>top+(125-v)/170*(bottom-top);
  // 上下の追加セルを確保。最大補正 ±30 と円半径を収めるため外側セルを広くする。
  const edges=[125,80,60,40,20,0,-45],colors=['#cddff3','#e0ecfa','#e1f0df','#ffecd6','#f8dfe0','#efcacc'];colors.forEach((c,i)=>draw('rect',{x:left,y:y(edges[i]),width:right-left,height:y(edges[i+1])-y(edges[i]),fill:c}));
  edges.forEach(v=>draw('line',{x1:left,x2:right,y1:y(v),y2:y(v),stroke:'#aaa','stroke-width':0.65}));[80,60,40,20,0].forEach((v,i)=>draw('text',{x:left-5,y:y(v)+3,'text-anchor':'end','font-size':10,fill:'#493d42'},['非常に良好','良好','平常','注意','要注意'][i]));
  const tick=(endYear-startYear>110?20:10);for(let a=startYear;a<=endYear;a+=tick){const xx=x(Date.UTC(a,0,1));draw('line',{x1:xx,x2:xx,y1:top,y2:bottom,stroke:'#aaa','stroke-width':0.6,opacity:.5});draw('text',{x:xx,y:286,'text-anchor':'middle','font-size':10,fill:'#493d42'},String(a));}
  draw('text',{x:(left+right)/2,y:300,'text-anchor':'middle','font-size':10,fill:'#493d42'},'西暦年');
  const sx=x(r.periods[0].startMs);draw('rect',{x:left,y:top,width:Math.max(0,Math.min(right,sx)-left),height:bottom-top,fill:'#aaa',opacity:.16});
  let d='',last=null;for(const p of r.periods){if(p.startMs>=hi)break;const a=x(Math.max(lo,p.startMs)),b=x(Math.min(hi,p.endMs)),yy=y(bigScoreToDisplay(p.score,rules));d+=(last===null?`M${a} ${yy}`:`V${yy}`)+` H${b}`;last=yy;}draw('path',{d,stroke:'#96702b','stroke-width':2.8,fill:'none','stroke-linejoin':'round'});
  const xx=x(utc(r.date)),yy=y(r.total),radius=Math.min(20,Math.max(4,xx-left+1),Math.max(4,right-xx+1),yy-top-1,bottom-yy-1),tagX=Math.max(left+42,Math.min(right-42,xx));draw('line',{x1:xx,x2:xx,y1:top,y2:bottom,stroke:'#b42d42','stroke-width':1.3,'stroke-dasharray':'4 3'});draw('rect',{x:tagX-41,y:2,width:82,height:20,rx:4,fill:'#843b5b'});draw('text',{x:tagX,y:15,'text-anchor':'middle','font-size':10,fill:'#fff'},r.date.replace(/-/g,'.'));
  for(let i=1;i<=5;i++)draw('circle',{cx:xx,cy:yy,r:radius*i/5,stroke:'#a77926','stroke-width':1.6,opacity:1-(i-1)*.16,fill:'none'});draw('circle',{cx:xx,cy:yy,r:3.7,fill:'#b42d42',stroke:'#fff','stroke-width':.7});draw('rect',{x:left,y:top,width:right-left,height:bottom-top,stroke:'#999','stroke-width':.7,fill:'none'});return svg;
 }
 function result(root,r,rules,advice){root.replaceChildren();const box=el('div','omf-result');box.append(el('h3','omf-title','四柱推命'),el('div','omf-subtitle','今日の人生の運勢イメージ図'),chart(r,rules),el('p','omf-legend','金色の階段：大運（5段階化前の内部計算値を反映）　赤い中心点・五重波：今日の参考位置'));
  const colors=['#b44242','#d58b46','#bbab75','#81a76b','#32734b'],bars=el('div','omf-bars');[['大運',r.big],['年運',r.year],['月運',r.month],['日運',r.day]].forEach(([label,p])=>{const row=el('div','omf-row'),track=el('div','omf-track'),fill=el('div','omf-fill');fill.style.width=p?((p.grade+1)*20)+'%':'0%';fill.style.background=p?colors[p.grade]:'#aaa';track.append(fill);row.append(el('span','omf-label',label),track,el('span','omf-grade',p?p.label:'開始前'));bars.append(row);});box.append(bars);
  const a=el('div','omf-advice'),type=r.day.grade>=3?'positive':r.day.grade<=1?'caution':'neutral';const text=(r.big&&Math.abs(r.big.grade-r.day.grade)>=2?'長期的な流れと今日の評価には違いがあります。今日の課題は長期的な流れと分けて考えましょう。':'')+advice.directions[r.tenGod][type];a.append(el('h4','','四柱推命からの今日の指針'),el('p','',text));box.append(a);
  box.append(el('p','omf-small','扶抑法を参考にした暫定評価です。五重波は解釈上の幅を表すイメージであり、統計的な誤差範囲ではありません。日常生活の参考としてご利用ください。'));
  if(r.timeUnknown)box.append(el('p','omf-warning','出生時刻が不明なため時柱を除外しています。大運の開始時期は正午を仮定した概算です。'));
  if(r.strength.possibleSpecial)box.append(el('p','omf-warning','五行の偏りが大きいため、特殊な命式に該当する可能性があります。今回の簡易判定は参考表示です。'));
  if(!r.big)box.append(el('p','omf-warning','大運開始前のため、今日の位置は平常を仮の基準としています。'));
  box.append(el('p','omf-small','大運開始：'+r.start+(r.timeUnknown?'（概算）':'')+'。節入り付近は時刻条件の確認が必要です。'));root.append(box);
 }
 async function mount(root,birth,date){style();root.replaceChildren();root.classList.add('omf-fortune');const p=read(birth);
  if(!['male','female'].includes(p.sex)){root.append(el('p','omf-small','四柱推命をご利用になる場合は、設定の「本人情報」で性別を登録してください。出生時刻は任意です。'));return;}
  const status=el('p','omf-small','運勢を計算しています…');status.setAttribute('role','status');root.append(status);
  try{const [rules,advice]=await load();const data=await g.OmifudaFortune.calculate({birth,birthTime:p.birthTime||'',sex:p.sex,date},rules);if(root.isConnected)result(root,data,rules,advice);}catch(e){if(root.isConnected)status.textContent='四柱推命：'+e.message;}
 }
 g.OmifudaFortuneView=Object.freeze({mount});
})(window);
