/* 既存のバイオリズム画面へ追加する独立表示。 */
(function(g){'use strict';
 const base=new URL('.',document.currentScript.src), key='omifuda_fortune_profile_v1';
 let deps;
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 function script(file){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=new URL(file,base).href;s.onload=resolve;s.onerror=()=>{s.remove();reject(Error('四柱推命のファイルを読み込めません。'));};document.head.append(s);});}
 async function json(file){const response=await fetch(new URL(file,base).href,{cache:'no-store'});if(!response.ok)throw Error('四柱推命のデータを読み込めません。');return response.json();}
 function load(){if(!deps)deps=(async()=>{if(!g.Solar)await script('lunar.js');if(!g.Shichusuimei)await script('shichusuimei.js');if(!g.OmifudaFortune)await script('shichusuimei-fortune.js');return json('shichusuimei-fortune-rules.json');})().catch(e=>{deps=null;throw e;});return deps;}
 function read(birth){try{const p=JSON.parse(localStorage.getItem(key)||'null');return p&&p.birth===birth?p:{sex:'',birthTime:''};}catch{return {sex:'',birthTime:''};}}
 function style(){if(document.getElementById('omifuda-fortune-style'))return;const s=el('style');s.id='omifuda-fortune-style';s.textContent=`.omf-fortune{margin:16px 0;color:#342c31;box-sizing:border-box}.omf-fortune *{box-sizing:border-box}.omf-fortune .omf-title,.omf-fortune .omf-subtitle{display:block;text-align:center;font-weight:700;line-height:1.45;margin:0;color:#843b5b}.omf-fortune .omf-title{font-size:24px}.omf-fortune .omf-subtitle{font-size:19px;margin-bottom:12px}.omf-fortune .omf-result{background:#fff;padding:12px;border:2px solid #843b5b;border-radius:12px}.omf-fortune .omf-small{font-size:12px;line-height:1.65;color:#62565b;margin:8px 0;overflow-wrap:anywhere}.omf-fortune svg{display:block;position:static;width:100%;height:auto;max-width:950px;margin:auto;overflow:visible}.omf-fortune .omf-bars{display:grid;gap:9px;margin:12px 0 18px}.omf-fortune .omf-row{display:grid;grid-template-columns:2.7em minmax(0,1fr) 5.4em;align-items:center;gap:8px;font-size:15px}.omf-fortune .omf-label{font-weight:700}.omf-fortune .omf-grade{text-align:right;font-size:13px;white-space:nowrap}.omf-fortune .omf-track{height:14px;border-radius:9px;background:#eee;overflow:hidden}.omf-fortune .omf-fill{height:100%;border-radius:9px}.omf-fortune .omf-advice{border:3px solid #843b5b;border-radius:10px;padding:12px;font-size:18px;line-height:1.8}.omf-fortune .omf-advice h4{font-size:19px;text-align:center;color:#843b5b;margin:0 0 8px}.omf-fortune .omf-advice p{margin:0}.omf-fortune .omf-legend{text-align:left;font-size:12px;color:#554950;white-space:pre-line;line-height:1.7;width:fit-content;max-width:100%;margin:26px auto 8px}.omf-fortune .omf-warning{font-size:13px;line-height:1.6;color:#77502b}.omf-fortune .omf-chart-wrap{position:relative;max-width:950px;margin:0 auto}.omf-fortune .omf-range{position:absolute;left:calc(3.5% - 14px);width:calc(95% + 28px);top:94.117647%;height:44px;transform:translateY(-50%);margin:0;padding:0;border:0;appearance:none;-webkit-appearance:none;background:transparent;cursor:pointer;touch-action:pan-y}.omf-fortune .omf-range::-webkit-slider-runnable-track{height:3px;background:transparent}.omf-fortune .omf-range::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:28px;height:28px;border:0;background:transparent;margin-top:-12.5px}.omf-fortune .omf-range::-moz-range-track{height:3px;background:transparent}.omf-fortune .omf-range::-moz-range-thumb{width:28px;height:28px;border:0;background:transparent}.omf-fortune .omf-range:focus-visible{outline:2px solid #356fa8;outline-offset:2px}.omf-fortune .omf-date-details{margin:8px 0 12px;padding:9px;border:1px solid #c4b0c9;border-radius:8px}.omf-fortune .omf-date-details summary{cursor:pointer;font-size:15px;font-weight:700;color:#704783;text-align:center;padding:5px}.omf-fortune .omf-date-form{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;margin:10px 0 0}.omf-fortune .omf-date-fields{display:flex;align-items:center;justify-content:center;max-width:100%;flex:0 1 auto}.omf-fortune .omf-date-form input{width:9em;max-width:100%;min-width:0;text-align:center;min-height:44px;font:inherit;font-size:16px;padding:6px;border:1px solid #c4b0c9;border-radius:6px;color:#342c31;background:#fff}.omf-fortune .omf-date-form button{min-height:44px;padding:8px 14px;font-size:16px;font-weight:700;border:0;border-radius:6px;color:#fff;background:#704783;cursor:pointer}.omf-fortune [hidden]{display:none!important}@media(max-width:420px){.omf-fortune .omf-result{padding:8px}.omf-fortune .omf-row{gap:5px}.omf-fortune .omf-subtitle{font-size:17px}.omf-fortune .omf-grade{font-size:12px}}`;document.head.append(s);}
 const utc=s=>Date.parse(s+'T12:00:00Z');
 function clamp(v,min,max){return Math.min(max,Math.max(min,v));}
 function bigScoreToDisplay(score,rules){
  const values=(rules&&Array.isArray(rules.roleScores)?rules.roleScores.flat():[]).map(v=>Math.abs(Number(v)||0));
  const maxRole=Math.max(2,...values);
  return clamp(40+(Number(score)||0)/maxRole*50,-10,90);
 }
 function periodAt(data){const ms=utc(data.date);const periods=Array.isArray(data.periods)?data.periods:[];return periods.find(p=>ms>=p.startMs&&ms<p.endMs)||periods.find(p=>ms<p.endMs)||periods[periods.length-1]||null;}
 function roleShift(obj,rules,span){
  if(obj&&typeof obj.score==='number'){
   const values=(rules&&Array.isArray(rules.roleScores)?rules.roleScores.flat():[]).map(v=>Math.abs(Number(v)||0));
   const maxRole=Math.max(2,...values);
   return clamp((Number(obj.score)||0)/maxRole*span,-span,span);
  }
  const table=[-span,-span/2,0,span/2,span];
  return obj&&typeof obj.grade==='number'?table[clamp(obj.grade,0,4)]:0;
 }
 function yearOnlyTotal(data,rules){const period=periodAt(data);const baseDisplay=period?bigScoreToDisplay(period.score,rules):40;return clamp(baseDisplay+roleShift(data.year,rules,14),-10,90);}
 function createChart(r,rules,birth){
  const ns='http://www.w3.org/2000/svg',wrap=el('div','omf-chart-wrap'),svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 400 340');svg.setAttribute('role','img');svg.setAttribute('aria-label','大運の階段グラフと今日の運勢、および選択した年の運勢の参考位置');
  function draw(tag,a,t,parent){const n=document.createElementNS(ns,tag);Object.entries(a).forEach(([k,v])=>n.setAttribute(k,v));if(t!==undefined)n.textContent=t;(parent||svg).append(n);return n;}
  const left=14,right=394,top=24,bottom=266,sliderY=320,lineWidth=1.2;
  const birthParts=(birth||'').split('-').map(v=>Number(v)||0),birthYear=birthParts[0]||Number(r.birth.slice(0,4)),birthMonth=(birthParts[1]||1)-1,birthDay=birthParts[2]||1;
  const startYear=Math.floor(Number(r.birth.slice(0,4))/10)*10,endYear=Math.ceil(r.endYear/10)*10,todayYear=Number(r.date.slice(0,4));
  const lo=Date.UTC(startYear,0,1),hi=Date.UTC(endYear,0,1);
  const x=ms=>left+(ms-lo)/(hi-lo)*(right-left),y=v=>top+(125-v)/170*(bottom-top);
  const edges=[125,80,60,40,20,0,-45],colors=['#cddff3','#e0ecfa','#e1f0df','#ffecd6','#f8dfe0','#efcacc'];
  colors.forEach((c,i)=>draw('rect',{x:left,y:y(edges[i]),width:right-left,height:y(edges[i+1])-y(edges[i]),fill:c}));
  edges.forEach(v=>draw('line',{x1:left,x2:right,y1:y(v),y2:y(v),stroke:'#aaa','stroke-width':0.65}));
  [80,60,40,20,0].forEach((v,i)=>draw('text',{x:left+2,y:y(v)+3,'text-anchor':'start','font-size':9,fill:'#493d42'},['更に良好','良好','平常','注意','要注意'][i]));
  for(let age=10;age<=90;age+=10){const ms=Date.UTC(birthYear+age,birthMonth,birthDay);if(ms<lo||ms>hi)continue;const xx=x(ms);draw('line',{x1:xx,x2:xx,y1:top+19,y2:(y(0)+bottom)/2,stroke:'#228044','stroke-width':lineWidth});draw('text',{x:xx,y:top+15,'text-anchor':'middle','font-size':12,fill:'#228044',stroke:'#cddff3','stroke-width':3,'paint-order':'stroke','stroke-linejoin':'round'},age===90?'90歳':String(age));}
  const yearTick=(endYear-startYear>110?20:10);for(let year=startYear;year<=endYear;year+=yearTick){const xx=x(Date.UTC(year,0,1));draw('line',{x1:xx,x2:xx,y1:top,y2:bottom,stroke:'#aaa','stroke-width':0.6,opacity:.45});draw('text',{x:xx,y:285,'text-anchor':'middle','font-size':10,fill:'#493d42'},String(year));}
  draw('text',{x:(left+right)/2,y:300,'text-anchor':'middle','font-size':10,fill:'#493d42'},'西暦年');
  const sx=x(r.periods[0].startMs);draw('rect',{x:left,y:top,width:Math.max(0,Math.min(right,sx)-left),height:bottom-top,fill:'#aaa',opacity:.16});
  let d='',last=null;for(const p of r.periods){if(p.startMs>=hi)break;const a=x(Math.max(lo,p.startMs)),b=x(Math.min(hi,p.endMs)),yy=y(bigScoreToDisplay(p.score,rules));d+=(last===null?`M${a} ${yy}`:`V${yy}`)+` H${b}`;last=yy;}draw('path',{d,stroke:'#96702b','stroke-width':2.8,fill:'none','stroke-linejoin':'round'});
  const todayX=x(utc(r.date)),todayY=y(r.total),todayRadius=Math.min(20,Math.max(4,todayX-left+1),Math.max(4,right-todayX+1),todayY-top-1,bottom-todayY-1),todayTagX=clamp(todayX,left+20,right-20);
  draw('line',{x1:todayX,x2:todayX,y1:top,y2:bottom,stroke:'#a77926','stroke-width':lineWidth});
  draw('rect',{x:todayTagX-20,y:2,width:40,height:20,rx:4,fill:'#843b5b'});draw('text',{x:todayTagX,y:15,'text-anchor':'middle','font-size':10,fill:'#fff'},'今日');
  draw('circle',{cx:todayX,cy:todayY,r:todayRadius*2/5,fill:'#a77926'});for(let i=1;i<=5;i++)draw('circle',{cx:todayX,cy:todayY,r:todayRadius*i/5,stroke:'#a77926','stroke-width':1.6,opacity:1-(i-1)*.16,fill:'none'});
  const probeGroup=draw('g',{},undefined),probeLine=draw('line',{x1:todayX,x2:todayX,y1:top,y2:sliderY,stroke:'#356fa8','stroke-width':lineWidth},undefined,probeGroup),probeCard=draw('rect',{x:todayX-19,y:bottom-19,width:38,height:16,rx:4,fill:'#356fa8'},undefined,probeGroup),probeText=draw('text',{x:todayX,y:bottom-8,'text-anchor':'middle','font-size':9,fill:'#fff'},String(todayYear),probeGroup),probeWave=draw('g',{},undefined,probeGroup);
  probeGroup.setAttribute('hidden','hidden');
  draw('rect',{x:left,y:top,width:right-left,height:bottom-top,stroke:'#999','stroke-width':.7,fill:'none'});
  draw('line',{x1:left,x2:right,y1:sliderY,y2:sliderY,stroke:'#a0a5ad','stroke-width':3,'stroke-linecap':'round'});
  const handle=draw('g',{'aria-hidden':'true','pointer-events':'none'}),handleRect=draw('rect',{x:todayX-17,y:sliderY-11,width:34,height:22,rx:4,fill:'#356fa8',stroke:'#24578b','stroke-width':1},undefined,handle),handleText=draw('text',{x:todayX,y:sliderY+5,'text-anchor':'middle','font-size':19,'font-weight':'700',fill:'#fff'},'⇔',handle);
  // 縦線をスライドボタンまで連結し、年の表示カードはグラフ内に維持する。
  svg.append(probeGroup,handle);
  const range=el('input','omf-range');range.type='range';range.min=String(startYear);range.max=String(endYear);range.step='1';range.value=String(todayYear);range.setAttribute('aria-label','年を選択');
  function placeHandle(year){const xx=year===todayYear?todayX:x(Date.UTC(year,0,1)),cx=clamp(xx,18,382);handleRect.setAttribute('x',cx-17);handleText.setAttribute('x',cx);range.setAttribute('aria-valuetext',String(year)+'年');}
  function setProbe(ms,label,color,width){const xx=x(ms),cardX=clamp(xx-width/2,left,right-width);probeLine.setAttribute('x1',xx);probeLine.setAttribute('x2',xx);probeLine.setAttribute('stroke',color);probeLine.setAttribute('y2',color==='#356fa8'?sliderY:bottom);probeCard.setAttribute('width',width);probeCard.setAttribute('x',cardX);probeCard.setAttribute('fill',color);probeText.setAttribute('x',cardX+width/2);probeText.textContent=label;probeWave.replaceChildren();probeGroup.removeAttribute('hidden');}
  function setPreview(year){if(year===todayYear){probeGroup.setAttribute('hidden','hidden');placeHandle(year);return;}setProbe(Date.UTC(year,0,1),String(year),'#356fa8',38);placeHandle(year);}
  function setDateWave(date,displayValue){const ms=utc(date);if(date===r.date){probeGroup.setAttribute('hidden','hidden');return;}if(!Number.isFinite(ms)||!Number.isFinite(displayValue)||ms<lo||ms>hi)throw Error('指定日の運勢を表示できません。');const color='#704783';setProbe(ms,date.replace(/-/g,'.'),color,68);const xx=x(ms),yy=y(displayValue),radius=Math.max(0.5,Math.min(16,xx-left+1,right-xx+1,yy-top-1,bottom-yy-1));draw('circle',{cx:xx,cy:yy,r:radius*2/5,fill:color},undefined,probeWave);for(let i=1;i<=5;i++)draw('circle',{cx:xx,cy:yy,r:radius*i/5,stroke:color,'stroke-width':1.5,opacity:1-(i-1)*.16,fill:'none'},undefined,probeWave);}
  function hideProbe(){probeGroup.setAttribute('hidden','hidden');probeWave.replaceChildren();}
  function setYearWave(year,displayValue){if(year===todayYear||!Number.isFinite(displayValue)){probeGroup.setAttribute('hidden','hidden');placeHandle(todayYear);return;}setPreview(year);const xx=x(Date.UTC(year,0,1)),yy=y(displayValue),radius=Math.min(16,Math.max(4,xx-left+1),Math.max(4,right-xx+1),yy-top-1,bottom-yy-1);draw('circle',{cx:xx,cy:yy,r:radius*2/5,fill:'#356fa8'},undefined,probeWave);for(let i=1;i<=5;i++)draw('circle',{cx:xx,cy:yy,r:radius*i/5,stroke:'#356fa8','stroke-width':1.5,opacity:1-(i-1)*.16,fill:'none'},undefined,probeWave);}
  placeHandle(todayYear);
  wrap.append(svg,range);
  return {wrap,startYear,endYear,todayYear,range,setPreview,setYearWave,setDateWave,hideProbe,clear(){probeGroup.setAttribute('hidden','hidden');range.value=String(todayYear);placeHandle(todayYear);}};
 }
 function result(root,r,rules,birth,profile){
  root.replaceChildren();
  const box=el('div','omf-result');
  const chart=createChart(r,rules,birth);
  box.append(el('h3','omf-title','四柱推命'),el('div','omf-subtitle','今日の人生の運勢イメージ図'),chart.wrap,el('p','omf-legend','○ 茶色の階段線：大運線\n○ 金色の波動　：今日の運勢\n○ 紫色の波動　：指定日の運勢\n○ 青色の波動：その年の波動のみ（月日除外）'));
  const dateDetails=el('details','omf-date-details'),dateForm=el('form','omf-date-form'),dateFields=el('div','omf-date-fields'),dateButton=el('button','','運勢を表示'),dateStatus=el('p','omf-small','');
  const minDate=birth,maxDate=String(chart.endYear-1)+'-12-31';
  const dateInput=el('input');dateInput.type='text';dateInput.inputMode='numeric';dateInput.maxLength=8;dateInput.required=true;dateInput.pattern='[0-9]{8}';dateInput.placeholder='例：20271224';dateInput.title='西暦年月日を半角数字8桁で入力（例：20271224）';dateInput.value=r.date.replace(/-/g,'');dateInput.setAttribute('aria-label','西暦年月日（半角数字8桁）');dateFields.append(dateInput);
  dateButton.type='submit';dateStatus.setAttribute('role','status');
  dateForm.append(dateFields,dateButton);dateDetails.append(el('summary','','特定の年月日の運勢を確認する'),el('p','omf-small','入力例：20271224（半角数字8桁）'),dateForm,dateStatus);box.append(dateDetails);
  const colors=['#b44242','#d58b46','#bbab75','#81a76b','#32734b'],bars=el('div','omf-bars');[['大運',r.big],['年運',r.year],['月運',r.month],['日運',r.day]].forEach(([label,p])=>{const row=el('div','omf-row'),track=el('div','omf-track'),fill=el('div','omf-fill');fill.style.width=p?((p.grade+1)*20)+'%':'0%';fill.style.background=p?colors[p.grade]:'#aaa';track.append(fill);row.append(el('span','omf-label',label),track,el('span','omf-grade',p?p.label:'開始前'));bars.append(row);});box.append(bars);
  const info=el('div','omf-advice');
  info.append(el('h4','','グラフの見方'),el('p','','茶色の線グラフは、10年単位で変化する大運を表しています。この大運を基準に年運・月運・日運の状態を反映させ、現在のあなたの運勢エネルギーの位置を波動で表しています。⇔を左右に動かすと、選択した年の大運と年運による位置を確認できます。年月日を指定すると、大運・年運・月運・日運を反映した指定日の位置を紫色の波動で表示します。'));
  box.append(info);
  box.append(el('p','omf-small','扶抑法を参考にした暫定評価です。五重波は解釈上の幅を表すイメージであり、統計的な誤差範囲ではありません。日常生活の参考としてご利用ください。'));
  if(r.timeUnknown)box.append(el('p','omf-warning','出生時刻が不明なため時柱を除外しています。大運の開始時期は正午を仮定した概算です。'));
  if(r.strength.possibleSpecial)box.append(el('p','omf-warning','五行の偏りが大きいため、特殊な命式に該当する可能性があります。今回の簡易判定は参考表示です。'));
  if(!r.big)box.append(el('p','omf-warning','大運開始前のため、今日の位置は平常を仮の基準としています。'));
  box.append(el('p','omf-small','大運開始：'+r.start+(r.timeUnknown?'（概算）':'')+'。節入り付近は時刻条件の確認が必要です。'));
  root.append(box);

  let token=0;
  const commit=async(year)=>{
   year=Number(year)||chart.todayYear;
   const current=++token;dateStatus.textContent='';dateButton.disabled=false;
   if(year===chart.todayYear){chart.clear();return;}
   try{
    const data=await g.OmifudaFortune.calculate({birth,birthTime:profile.birthTime||'',sex:profile.sex,date:String(year)+'-07-01'},rules);
    if(current!==token||!box.isConnected)return;
    chart.setYearWave(year,yearOnlyTotal(data,rules));
   }catch(_e){if(current===token&&box.isConnected)chart.clear();}
  };
  dateForm.addEventListener('submit',async(e)=>{
   e.preventDefault();const raw=dateInput.value;
   if(!/^[0-9]{8}$/.test(raw)){dateStatus.textContent='西暦年月日を半角数字8桁で入力してください（例：20271224）。';return;}
   const selected=raw.slice(0,4)+'-'+raw.slice(4,6)+'-'+raw.slice(6,8),ms=utc(selected);
   if(!/^\d{4}-\d{2}-\d{2}$/.test(selected)||!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==selected||selected<minDate||selected>maxDate){dateStatus.textContent='生年月日からグラフの最終年までの有効な年月日を指定してください。';return;}
   const current=++token;chart.clear();dateButton.disabled=true;dateStatus.textContent='指定日の運勢を計算しています…';
   try{
    if(selected===r.date){dateStatus.textContent='今日の運勢は金色の波動で表示しています。';return;}
    const data=await g.OmifudaFortune.calculate({birth,birthTime:profile.birthTime||'',sex:profile.sex,date:selected},rules);
    if(current!==token||!box.isConnected)return;
    chart.setDateWave(selected,data.total);dateStatus.textContent=selected.replace(/-/g,'/')+' の運勢を紫色で表示しています。';
   }catch(e){if(current===token&&box.isConnected){chart.hideProbe();dateStatus.textContent='指定日の運勢を表示できませんでした：'+e.message;}}
   finally{if(current===token&&box.isConnected)dateButton.disabled=false;}
  });
  chart.range.addEventListener('input',()=>{++token;dateStatus.textContent='';dateButton.disabled=false;chart.setPreview(Number(chart.range.value));});
  chart.range.addEventListener('change',()=>commit(chart.range.value));
  chart.range.addEventListener('mouseup',()=>commit(chart.range.value));
  chart.range.addEventListener('touchend',()=>commit(chart.range.value),{passive:true});
 }
 async function mount(root,birth,date){style();root.replaceChildren();root.classList.add('omf-fortune');const p=read(birth);
  if(!['male','female'].includes(p.sex)){root.append(el('p','omf-small','四柱推命をご利用になる場合は、設定の「本人情報」で性別を登録してください。出生時刻は任意です。'));return;}
  const status=el('p','omf-small','運勢を計算しています…');status.setAttribute('role','status');root.append(status);
  try{const rules=await load();const data=await g.OmifudaFortune.calculate({birth,birthTime:p.birthTime||'',sex:p.sex,date},rules);if(root.isConnected)result(root,data,rules,birth,p);}catch(e){if(root.isConnected)status.textContent='四柱推命：'+e.message;}
 }
 g.OmifudaFortuneView=Object.freeze({mount});
})(window);
