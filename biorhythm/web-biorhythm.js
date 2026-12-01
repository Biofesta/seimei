/* 御身札 WEB版：2026-12-01 アプリ辞書一元化版を移植。通知・課金・アプリメニューには依存しない。 */
(function(){
'use strict';
var periods=[23,28,33], labels=['身体','感情','知力'], colors=['#b83a3a','#228044','#2969ac'];
/* 各リズム独立の8状態（0:転換期 ↑, 1:好調期 ↑, 2:PEAK, 3:好調期 ↓, 4:転換期 ↓, 5:低調期 ↓, 6:BOTTOM, 7:低調期 ↑） */
var phaseNames=['転換期 ↑','好調期 ↑','PEAK','好調期 ↓','転換期 ↓','低調期 ↓','BOTTOM','低調期 ↑'];
var adviceByRhythm=[
  [
    "体力の波が低調から好調へと切り替わる転換期です。急な運動や無理は避け、軽いストレッチなどで体を慣らしていきましょう。",
    "エネルギーが順調に高まっています。体力が必要な作業や運動に少しずつ力を入れていきましょう。",
    "体力が最も充実しているピーク期です。積極的な行動やスポーツ、体力勝負の作業に最適です。",
    "体力は高めを保っていますが、徐々に下り坂に向かっています。余力を残すペース配分を心がけましょう。",
    "体力の波が好調から低調へ切り替わる転換期です。疲れが出やすいため、予定を詰め込みすぎず休息を優先しましょう。",
    "体力が少しずつ低下しています。無理な動きは控え、睡眠や栄養をしっかり取って体調管理に努めましょう。",
    "体力が最も落ち込みやすい時期です。激しい運動や無理な作業は避け、心身をゆっくり休ませることに専念しましょう。",
    "底を打って体力が少しずつ回復し始めています。焦らず自分のペースで、負担の少ないことから始めましょう。"
  ],
  [
    "気分の波が上向きに切り替わる転換期です。気持ちが不安定になりやすいため、深呼吸して心を落ち着かせましょう。",
    "心が前向きになり、意欲や楽しさが高まっています。周囲との会話や新しい交流を楽しむのに良い流れです。",
    "感情が最も豊かで前向きなピーク期です。人との交流や表現活動、喜びを分かち合う時間を大切にしましょう。",
    "気持ちは安定していますが、少しずつ落ち着きに向かう時期です。勢いだけで動かず穏やかに過ごしましょう。",
    "気分の波が下向きに切り替わる転換期です。些細なことで揺れ動きやすいため、一人の時間を作って気持ちを整えましょう。",
    "気持ちが内向きになりやすい時期です。無理に周囲へ合わせようとせず、静かにリラックスできる環境を選びましょう。",
    "感情が落ち込みやすく、疲れを感じやすい時期です。重要な決断や感情的なやり取りは控え、心を休ませましょう。",
    "沈んでいた気持ちが少しずつ晴れ始めています。好きな音楽や趣味に触れながら、自分のペースで心をほぐしましょう。"
  ],
  [
    "思考の波が上向きに切り替わる転換期です。判断を急がず、まずは情報収集や頭の整理から始めましょう。",
    "集中力や理解力が着実に高まっています。計画の立案や学習、新しいアイデアの検討を進めるのに適しています。",
    "思考力と集中力が最も冴えわたるピーク期です。重要な判断や複雑な問題解決、企画の決定に絶好のタイミングです。",
    "知的な働きは良好ですが、徐々に落ち着く流れです。新しいことを広げるより、進めている作業の仕上げや確認に力を入れましょう。",
    "思考の波が下向きに切り替わる転換期です。うっかりミスや見落としが起きやすいため、いつも以上に丁寧な確認を心がけましょう。",
    "集中力が続きにくくなっています。複雑な課題は無理に一度で進めず、手順を細かく分けて一つずつ片付けましょう。",
    "思考がまとまりにくく、判断力が低下しやすい時期です。大切な決断や契約は先送りし、ルーティン作業や休息に充てましょう。",
    "頭の中が少しずつクリアになり始めています。過去のメモを見返したり、次のステップに向けた準備を始めたりするのに向いています。"
  ]
];
var key='omifuda_web_biorhythm_person_v1';
var assetBase=new URL('.',document.currentScript.src).href;
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function dayNumber(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return NaN;var ms=Date.parse(s+'T00:00:00Z');return Number.isFinite(ms)&&new Date(ms).toISOString().slice(0,10)===s?ms/86400000:NaN;}
function valid(s){return s>='1900-01-01'&&s<=today()&&Number.isFinite(dayNumber(s));}
function value(b,d,p){var n=dayNumber(d)-dayNumber(b);return Math.round(100*Math.sin(2*Math.PI*((n%p+p)%p)/p));}
function trend(b,d,p){var n=dayNumber(d)-dayNumber(b);return Math.cos(2*Math.PI*(((n%p+p)%p)+0.5)/p)>0?'↑':'↓';}
function phaseIndex(v,dir){
  var up=(dir==='↑');
  if(Math.abs(v)<=15) return up?0:4;
  if(v>=85) return 2;
  if(v<=-85) return 6;
  if(v>0) return up?1:3;
  return up?7:5;
}
function state(v,dir){
  if(dir===undefined) return Math.abs(v)<=15?'転換期':v>=85?'PEAK':v<=-85?'BOTTOM':v>0?'好調期':'低調期';
  return phaseNames[phaseIndex(v,dir)];
}
function dailyAdvice(values,directions){
  return values.map(function(v,i){
    return adviceByRhythm[i][phaseIndex(v,directions[i])];
  });
}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function btn(text,fn){var e=el('button','bio-button',text);e.type='button';e.addEventListener('click',fn);return e;}
async function read(){try{var p=JSON.parse(localStorage.getItem(key)||'null');return p&&typeof p.sei==='string'&&typeof p.mei==='string'&&typeof p.birth==='string'?p:{sei:'',mei:'',birth:''};}catch(e){return {sei:'',mei:'',birth:''};}}
async function save(s){localStorage.setItem(key,JSON.stringify(s));return s;}
function disclaimer(){return el('p','bio-note','バイオリズム理論による参考情報です。');}
/* 姓名判断に基づく総合アドバイス。本人の姓名は端末内のみで管理する。 */
var adviceDataPromise;
function localJson(path){return fetch(new URL(path,assetBase).href,{cache:'no-store'}).then(function(r){if(!r.ok)throw Error('データを読み込めませんでした。');return r.json();});}
function adviceData(){if(!adviceDataPromise)adviceDataPromise=localJson('https://raw.githubusercontent.com/Biofesta/seimei/main/biorhythm/main-biorhythm-advice.json').catch(function(e){adviceDataPromise=null;throw e;});return adviceDataPromise;}
function strokeData(){return window.OmifudaKanjiDictionary.get();}
function readPerson(){try{var p=JSON.parse(localStorage.getItem(key)||'null');return p&&typeof p.sei==='string'&&typeof p.mei==='string'?p:null;}catch(e){return null;}}
function mainNumber(person,dict){
 var names=[person.sei,person.mei].map(function(s){return Array.from(s.trim());});
 if(!names[0].length||!names[1].length)throw Error('姓と名を入力してください。');
 var missing=[];
 var counts=names.map(function(chars){return chars.map(function(ch,i){
  var k=ch==='々'&&i>0&&Object.prototype.hasOwnProperty.call(dict,chars[i-1])?chars[i-1]:ch;
  var entry=Object.prototype.hasOwnProperty.call(dict,k)?dict[k]:null;
  var n=typeof entry==='number'?entry:entry&&Number(entry.kumazaki_strokes);
  if(!Number.isInteger(n)||n<=0){missing.push(ch);return 0;}return n;
 });});
 if(missing.length)throw Error('画数辞書に未登録の文字があります：'+Array.from(new Set(missing)).join('、'));
 return counts[0][counts[0].length-1]+counts[1][0];
}
function selectMainAdvice(data,number,phases){
 var group=data.coefficients[String(number%10)], pattern=phases.map(function(i){return i<4?'H':'L';}).join('');
 if(!group||!group.base[pattern])throw Error('アドバイスデータが見つかりません。');
 var specials=[['BOTTOM',[6]],['TRANSITION',[0,4]],['PEAK',[2]]].filter(function(item){return phases.some(function(i){return item[1].indexOf(i)!==-1;});}).map(function(item){return {type:item[0],text:group.supplements[item[0]]};});
 return {base:group.base[pattern],supplements:specials};
}
function renderPersonSettings(root,formId){
 var section=el('div','bio-person-registration'), heading=el('strong','','本人の姓名を登録・変更する'), fieldsWrap=el('div','bio-person-form'), fields=el('div','bio-person-fields');
 function field(label,autocomplete){var wrap=el('label','bio-person-field',label), input=el('input');input.type='text';input.autocomplete=autocomplete;input.setAttribute('form',formId);wrap.append(input);fields.append(wrap);return input;}
 var sei=field('姓','family-name'),mei=field('名','given-name');
 var stored=readPerson();if(stored){sei.value=stored.sei;mei.value=stored.mei;}
 fieldsWrap.append(fields,el('p','bio-note','登録した姓名・生年月日は、このブラウザー内に保存されます。'));section.append(heading,fieldsWrap);root.append(section);
 return {getPerson:function(){return {sei:sei.value.trim(),mei:mei.value.trim()};},hasStoredPerson:!!stored};
}
/* 日替わり装飾。端末の暦日を使用し、外部通信や保存操作は不要。 */
var dailyFlowerNames=[["紅梅", "水仙", "福寿草", "南天", "椿"], ["蝋梅", "クロッカス", "菜の花", "早咲きの桜", "プリムラ"], ["白木蓮", "すみれ", "ミモザ", "スイートピー", "桃の花"], ["チューリップ", "八重桜", "勿忘草", "たんぽぽ", "ハナミズキ"], ["藤", "牡丹", "芍薬", "鈴蘭", "薔薇"], ["紫陽花", "花菖蒲", "百合", "梔子", "ラベンダー"], ["朝顔", "蓮", "桔梗", "向日葵", "睡蓮"], ["百日紅", "芙蓉", "百日草", "フロックス", "マリーゴールド"], ["秋桜", "彼岸花", "萩", "竜胆", "秋明菊"], ["金木犀", "秋薔薇", "ダリア", "ホトトギス", "山茶花"], ["菊", "淡桃色の椿", "アメジストセージ", "赤い椿", "シクラメン"], ["クリスマスローズ", "ポインセチア", "南天", "水仙", "白花の山茶花"]];
var dailyMessageNames=["今日も１日、頑張ってください！", "素敵な１日になりますように", "今日も笑顔で過ごしましょう", "あなたらしい１日を！", "今日も元気に、いってらっしゃい！", "焦らず、あなたのペースで", "今日も前向きな気持ちで！", "小さな幸せを見つけましょう", "心穏やかな１日を", "今日もあなたを応援しています！", "一歩ずつ、進んでいきましょう", "今日もあなたに良い出会いを", "無理をせず、心地よい１日を", "新しい１日を大切に", "今日も笑顔が広がりますように"];
var dailyMessageOrder=[0,10,4,8,2,12,6,14,1,9,5,13,3,11,7];
function dailyArtSelection(date){
 var parts=date.split('-').map(Number), year=parts[0], month=parts[1], day=parts[2];
 // 月単位で決まる疑似乱数順。毎月5点を使い、前日・同月内の組合せ重複を防ぐ。
 var seed=(year*100+month)>>>0, flowerOrder=[0,1,2,3,4];
 for(var i=4;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;var j=seed%(i+1), tmp=flowerOrder[i];flowerOrder[i]=flowerOrder[j];flowerOrder[j]=tmp;}
 var flower=flowerOrder[((day-1)+Math.floor((day-1)/15))%5];
 var dayIdx=dayNumber(date), message=dailyMessageOrder[((dayIdx%15)+15)%15];
 return {month:month,flower:flower,message:message};
}
function renderDailyArt(date){
 var selected=dailyArtSelection(date), row=el('div','bio-daily-art'), pad=function(n){return String(n).padStart(2,'0');};
 var flower=el('img','bio-daily-flower'), message=el('img','bio-daily-message');
 flower.alt=dailyFlowerNames[selected.month-1][selected.flower];
 message.alt=dailyMessageNames[selected.message];
 flower.width=400;flower.height=400;message.width=600;message.height=300;
 flower.src=new URL('biorhythm-art/flower-'+pad(selected.month)+'-'+pad(selected.flower+1)+'.webp',assetBase).href;
 message.src=new URL('biorhythm-art/message-'+pad(selected.message+1)+'.webp',assetBase).href;
 row.append(flower,message);return row;
}
function renderMainAdvice(root,values,directions,date){
 var area=el('section','bio-main-advice'), plates=el('div','bio-energy-plates');
 plates.append(el('div','bio-energy-gold','姓名の誘導エネルギー'),el('div','bio-energy-plus','＋'),el('div','bio-energy-silver','バイオリズム'));
 area.append(plates,el('h3','bio-main-heading','今日のアドバイス'),el('p','bio-main-subtitle','あなたに意識していただきたいポイントです。'));
 var result=el('div','bio-main-result');
 area.append(result,renderDailyArt(date),el('p','bio-note','日常生活の参考としてご利用ください。'));root.append(area);
 var phases=values.map(function(v,i){return phaseIndex(v,directions[i]);});
 var person=readPerson();
 if(!person){result.replaceChildren(el('p','','本人の姓名を登録すると、主格に基づくアドバイスを表示します。'));return;}
 Promise.all([adviceData(),strokeData()]).then(function(data){
  if(!area.isConnected)return;
  var main=mainNumber(person,data[1]), advice=selectMainAdvice(data[0],main,phases);
  result.replaceChildren(el('p','bio-main-person',person.sei+' '+person.mei+' 様'),el('p','bio-main-base',advice.base));
  if(advice.supplements.length){var extra=el('div','bio-main-extra');extra.append(el('h4','','今日の留意点'));advice.supplements.forEach(function(item){extra.append(el('p','bio-main-supplement',item.text));});result.append(extra);}
 }).catch(function(e){if(area.isConnected)result.replaceChildren(el('p','','アドバイスを表示できませんでした。姓名・生年月日の登録内容をご確認ください。'));});
}

/* カレンダーをさかのぼらず、各数値を縦にスライドして選択する。 */
function wheel(name,items,initial,onChange){
 var row=44, col=el('div','bio-wheel-col'), title=el('span','bio-wheel-title',name), frame=el('div','bio-wheel-frame'), list=el('div','bio-wheel'), values=[], selected=-1;
 list.tabIndex=0;list.setAttribute('role','spinbutton');list.setAttribute('aria-label',name);
 frame.append(list);col.append(title,frame);
 function index(){return Math.max(0,Math.min(values.length-1,Math.round(list.scrollTop/row)));}
 function update(i,notify){if(i<0||i>=values.length)return;var changed=i!==selected;selected=i;Array.from(list.children).forEach(function(n,j){n.classList.toggle('is-selected',j===i);});list.setAttribute('aria-valuemin','0');list.setAttribute('aria-valuemax',String(values.length-1));list.setAttribute('aria-valuenow',String(i));list.setAttribute('aria-valuetext',values[i]||'未選択');if(changed&&notify&&onChange)onChange();}
 function set(i){i=Math.max(0,Math.min(values.length-1,i));list.scrollTop=i*row;update(i,true);}
 function reset(items,v){values=items.slice();list.replaceChildren();values.forEach(function(x,i){var n=el('div','bio-wheel-option',x||'—');n.addEventListener('click',function(){set(i);});list.append(n);});selected=-1;var i=values.indexOf(v);i=i<0?0:i;list.scrollTop=i*row;update(i,false);}
 list.addEventListener('scroll',function(){update(index(),true);},{passive:true});
 list.addEventListener('keydown',function(e){var d={ArrowUp:-1,ArrowDown:1,PageUp:-5,PageDown:5}[e.key];if(d!==undefined){e.preventDefault();set(index()+d);}else if(e.key==='Home'||e.key==='End'){e.preventDefault();set(e.key==='Home'?0:values.length-1);}});
 return {node:col,init:function(){reset(items,initial);},reset:reset,get:function(){return values[index()]||'';}};
}
function sequence(from,to,pad){var a=[];for(var i=from;i<=to;i++)a.push(pad?String(i).padStart(2,'0'):String(i));return a;}
function birthWheels(initial){
 var parts=(initial||'').split('-'), current=new Date().getFullYear(), group=el('div','bio-wheel-group bio-wheel-birth'), maxDays=31;
 function countDays(){return y.get()&&m.get()?new Date(Number(y.get()),Number(m.get()),0).getDate():31;}
 function adjust(){var count=countDays();if(count===maxDays)return;var old=d.get();maxDays=count;d.reset([''].concat(sequence(1,count,true)),old&&Number(old)>count?String(count).padStart(2,'0'):old);}
 var y=wheel('西暦',[''].concat(sequence(1900,current,false).reverse()),parts[0]||'',adjust),m=wheel('月',[''].concat(sequence(1,12,true)),parts[1]||'',adjust),d=wheel('日',[''].concat(sequence(1,31,true)),parts[2]||'');
 group.append(y.node,m.node,d.node);
 return {node:group,init:function(){y.init();m.init();d.init();adjust();},get value(){adjust();var a=y.get(),b=m.get(),c=d.get();return !a&&!b&&!c?'':a+'-'+b+'-'+c;}};
}
function renderSettings(root,onSave){
 root.replaceChildren();var status=el('p','bio-status','設定を読み込み中…');root.append(status);
 read().then(function(s){if(!root.isConnected)return;root.replaceChildren();var form=el('form','bio-form');form.id='bio-settings-form';var personSettings=renderPersonSettings(root,form.id);
 var bl=el('div','bio-picker-block');bl.append(el('strong','','本人の生年月日'),el('p','bio-wheel-help','上下にスライドして、中央の数字を選択してください。PCではマウスホイールや矢印キーも使えます。'));var birth=birthWheels(s.birth);bl.append(birth.node);
 var personalBtn=el('button','bio-button','姓名・生年月日を保存');personalBtn.type='submit';status.textContent='';status.setAttribute('role','status');
 form.append(bl,personalBtn,status,disclaimer());root.append(form);birth.init();
 form.addEventListener('submit',async function(e){
  e.preventDefault();if(personalBtn.disabled)return;status.textContent='';
  var person=personSettings.getPerson(),birthValue=birth.value;
  if(!person.sei||!person.mei){status.textContent='姓と名を入力してください。';return;}
  if(!valid(birthValue)){status.textContent='正しい生年月日を登録してください。';return;}
  personalBtn.disabled=true;
  try{var dict=await strokeData();mainNumber(person,dict);await save({sei:person.sei,mei:person.mei,birth:birthValue});status.textContent='姓名・生年月日を保存しました。';if(onSave)onSave();}
  catch(err){status.textContent='姓名・生年月日を保存できませんでした：'+err.message;}
  finally{personalBtn.disabled=false;}
 });
 }).catch(function(e){status.textContent='設定を読み込めませんでした：'+e.message;});
}
function renderToday(root){root.replaceChildren(el('p','bio-status','読み込み中…'));read().then(function(s){if(!root.isConnected)return;root.replaceChildren();var date=today();var d=new Date();root.append(el('p','bio-date',d.toLocaleDateString('ja-JP',{year:'numeric',month:'long',day:'numeric',weekday:'long'})));
 if(!valid(s.birth)){root.append(el('p','','本人の姓名と生年月日を登録すると、今日のコンディションとアドバイスを確認できます。'),disclaimer());return;}
 var values=periods.map(function(p){return value(s.birth,date,p);}), directions=periods.map(function(p){return trend(s.birth,date,p);}), adviceTexts=dailyAdvice(values,directions);
 var box=el('div','bio-results'), adviceBox=el('section','bio-advice-box');
 adviceBox.append(el('h3','bio-advice-heading','今日のコンディション'));
 periods.forEach(function(p,i){
  var v=values[i], direction=directions[i], row=el('div','bio-result'), label=state(v,direction);
  row.style.setProperty('--bio-color',colors[i]);
  var head=el('div','bio-result-head',labels[i]);
  var reading=el('strong','bio-reading',(v>0?'+':'')+v+'%');
  var body=el('div','bio-result-body'), ns='http://www.w3.org/2000/svg',graph=document.createElementNS(ns,'svg');
  graph.setAttribute('class','bio-vertical-graph');graph.setAttribute('viewBox','0 0 96 190');graph.setAttribute('role','img');graph.setAttribute('aria-label',labels[i]+' '+v+'パーセント '+label+' '+(direction==='↑'?'上昇傾向':'下降傾向'));
  function mark(tag,attrs,text){var n=document.createElementNS(ns,tag);Object.keys(attrs).forEach(function(k){n.setAttribute(k,attrs[k]);});if(text!==undefined)n.textContent=text;graph.append(n);}
  mark('rect',{x:35,y:15,width:48,height:160,rx:2,fill:'#eee'});
  [100,50,0,-50,-100].forEach(function(t){var y=95-t*.8;mark('line',{x1:31,x2:86,y1:y,y2:y,stroke:'#aaa','stroke-width':t===0?1.6:.6});mark('text',{x:28,y:y+4,'text-anchor':'end','font-size':11,fill:'#444'},(t>0?'+':'')+t);});
  mark('rect',{x:35,y:v>0?95-v*.8:95,width:48,height:Math.abs(v)*.8,fill:colors[i]});
  mark('line',{x1:31,x2:86,y1:95,y2:95,stroke:'#555','stroke-width':1.2});
  var arrow=direction==='↑'?'M59 103.5 L59 86.5 M53 92.5 L59 86.5 L65 92.5':'M59 86.5 L59 103.5 M53 97.5 L59 103.5 L65 97.5';
  ['#fff','#333'].forEach(function(c,j){mark('path',{d:arrow,stroke:c,'stroke-width':j===0?4.5:2.5,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'});});
  body.append(graph,reading);row.append(head,body,el('div','bio-result-state',label));box.append(row);
  var item=el('div','bio-advice-item'), title=el('strong','bio-advice-label','【'+labels[i]+'】'+label);title.style.color=colors[i];item.append(title,el('p','bio-advice',adviceTexts[i]));adviceBox.append(item);
 });root.append(box,adviceBox);
 renderMainAdvice(root,values,directions,date);
 // 31日間の曲線（今日を中心とする）を描画する。日付計算は暦日基準。
 var details=el('details','bio-chart-details');details.append(el('summary','','前後15日間のバイオリズムの確認'));var ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 320 190');svg.setAttribute('role','img');svg.setAttribute('aria-label','身体・感情・知力の31日間の曲線');function draw(tag,attrs){var a=document.createElementNS(ns,tag);Object.keys(attrs).forEach(function(k){a.setAttribute(k,attrs[k]);});svg.append(a);return a;}
 [20,85,150].forEach(function(y){draw('line',{x1:30,x2:310,y1:y,y2:y,stroke:'#aaa','stroke-width':y===85?1.2:.6});});draw('line',{x1:170,x2:170,y1:20,y2:150,stroke:'#777','stroke-dasharray':'3 3'});[-15,0,15].forEach(function(n){draw('text',{x:170+n*280/30,y:175,'text-anchor':'middle','font-size':11,fill:'#555'}).textContent=n===0?'今日':(n>0?'+':'')+n+'日';});[100,0,-100].forEach(function(n){draw('text',{x:25,y:85-n*.65+4,'text-anchor':'end','font-size':10,fill:'#555'}).textContent=n;});var elapsed=dayNumber(date)-dayNumber(s.birth);periods.forEach(function(p,i){var path=[];for(var j=0;j<=300;j++){var n=elapsed-15+j/10;path.push((j?'L':'M')+(30+280*j/300).toFixed(2)+' '+(85-65*Math.sin(2*Math.PI*n/p)).toFixed(2));}draw('path',{d:path.join(' '),fill:'none',stroke:colors[i],'stroke-width':2});});details.append(svg);root.append(details,disclaimer());
 if(navigator.onLine!==false)fetch('https://countapi.mileshilliard.com/api/v1/hit/biofesta-omifuda-biorhythm-app-diagnosis',{method:'GET',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).catch(function(){});
 }).catch(function(e){root.replaceChildren(el('p','','読み込みエラー：'+e.message));});}
 window.OmifudaBiorhythm={renderSettings:renderSettings,renderToday:renderToday,value:value,state:state};
function mount(){
 var page=document.getElementById('bf-biorhythm');if(!page)return;
 var settings=document.getElementById('bf-bio-settings'),results=document.getElementById('bf-bio-results'),toggle=document.getElementById('bf-bio-toggle');
 var displayedDate='';
 function showToday(){settings.hidden=true;toggle.setAttribute('aria-expanded','false');results.hidden=false;displayedDate=today();renderToday(results);}
 function showSettings(){settings.hidden=false;results.hidden=true;toggle.setAttribute('aria-expanded','true');renderSettings(settings,showToday);}
 toggle.addEventListener('click',function(){if(settings.hidden){showSettings();}else{read().then(function(p){if(p.sei&&p.mei&&valid(p.birth))showToday();});}});
 read().then(function(p){if(p.sei&&p.mei&&valid(p.birth))showToday();else showSettings();});
 document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&!results.hidden&&displayedDate!==today())showToday();});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
