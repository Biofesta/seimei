/* 御身札・四柱推命運勢試作 v0.1。既存相性診断エンジンは変更しない。 */
(function(g){'use strict';
 const E=['木','火','土','金','水'], labels=['要注意','注意','平常','良好','非常に良好'];
 const stems=Object.fromEntries(Array.from('甲乙丙丁戊己庚辛壬癸').map((s,i)=>[s,E[Math.floor(i/2)]]));
 const branches={寅:'木',卯:'木',辰:'土',巳:'火',午:'火',未:'土',申:'金',酉:'金',戌:'土',亥:'水',子:'水',丑:'土'};
 const hidden={子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],辰:['戊','乙','癸'],巳:['丙','庚','戊'],午:['丁','己'],未:['己','丁','乙'],申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']};
 const idx=e=>E.indexOf(e), rel=(a,b)=>(idx(b)-idx(a)+5)%5;
 const band=(x,thresholds)=>thresholds.filter(t=>x>=t-1e-10).length;
 const pad=n=>String(n).padStart(2,'0');
 function solarDate(s){return s.getYear()+'-'+pad(s.getMonth())+'-'+pad(s.getDay());}
 function instant(s){return Date.UTC(s.getYear(),s.getMonth()-1,s.getDay(),s.getHour(),s.getMinute(),s.getSecond());}
 function solar(date,time='12:00'){const [y,m,d]=date.split('-').map(Number),[h,min]=time.split(':').map(Number);return g.Solar.fromYmdHms(y,m,d,h,min,0);}
 function hiddenScore(list,fn,r){const w=r.hiddenWeights[list.length];if(!w)throw Error('蔵干データが不正です。');return list.reduce((sum,s,i)=>sum+fn(stems[s])*w[i],0);}
 function strength(n,r){const season=branches[n.pillars.find(p=>p.key==='month').zhi],dm=n.dayMaster.element, totals=Object.fromEntries(E.map(e=>[e,0]));
  // 旺＝同気、相＝生じる、休＝生じられる、囚＝剋する、死＝剋される
  const multipliers=[r.seasonMultipliers[0],r.seasonMultipliers[1],r.seasonMultipliers[4],r.seasonMultipliers[3],r.seasonMultipliers[2]];
  function add(s,w){const e=stems[s];if(!e)throw Error('天干データが不正です。');totals[e]+=w*multipliers[rel(season,e)];}
  n.pillars.forEach(p=>{if(p.key!=='day')add(p.gan,r.stemWeight);const h=p.hiddenStems||hidden[p.zhi],w=r.hiddenWeights[h.length],bw=p.key==='month'?r.monthBranchWeight:r.branchWeight;h.forEach((s,i)=>add(s,w[i]*bw));});
  const sum=E.reduce((s,e)=>s+totals[e],0),support=(totals[dm]+totals[E[(idx(dm)+4)%5]])/sum,grade=band(support,r.supportThresholds);
  return {totals,support,grade,element:dm,season,possibleSpecial:support<=0.10||support>=0.90};
 }
 function evaluate(gz,s,r){if(!gz||gz.length!==2)throw Error('運勢の干支を取得できません。');let values=r.roleScores[s.grade];if(s.grade===2){const delta=s.support-r.balancedPolicy.center,factor=Math.min(1,Math.abs(delta)/r.balancedPolicy.halfWidth);values=r.roleScores[delta<0?1:3].map(v=>v*factor);}const fn=e=>values[rel(s.element,e)];const score=fn(stems[gz[0]])*r.transitStemWeight+hiddenScore(hidden[gz[1]],fn,r)*r.transitBranchWeight;const grade=band(score,r.gradeThresholds);return {ganZhi:gz,score,grade,label:labels[grade]};}
 function tenGod(dm,gan){const re=rel(stems[dm],stems[gan]),same='甲丙戊庚壬'.includes(dm)==='甲丙戊庚壬'.includes(gan);return [['比肩','劫財'],['食神','傷官'],['偏財','正財'],['偏官','正官'],['偏印','印綬']][re][same?0:1];}
 function bigScoreToDisplay(score,rules){
  const values=(rules&&Array.isArray(rules.roleScores)?rules.roleScores.flat():[]).map(v=>Math.abs(Number(v)||0));
  const maxRole=Math.max(2,...values);
  return Math.min(90,Math.max(-10,40+(Number(score)||0)/maxRole*50));
 }
 async function calculate(input,r){
  if(!['male','female'].includes(input.sex))throw Error('性別を選択してください。');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(input.birth)||!/^\d{4}-\d{2}-\d{2}$/.test(input.date)||input.date<input.birth)throw Error('生年月日・診断日を確認してください。');
  const time=input.birthTime||'', n=await g.Shichusuimei.calculate({birthDate:input.birth,birthTime:time,timeUnknown:!time,dayBoundary:r.dayBoundary,sex:input.sex});
  const s=strength(n,r), birth=solar(input.birth,time||'12:00'), current=solar(input.date), ec=birth.getLunar().getEightChar();ec.setSect(r.dayBoundary);
  const yun=ec.getYun(input.sex==='male'?1:0,r.yunSect),start=yun.getStartSolar(),birthYear=birth.getYear(),endYear=Math.max(birthYear+100,current.getYear()+10),count=Math.ceil((endYear-start.getYear())/10)+2;
  const periods=yun.getDaYun(count).slice(1).map((p,i)=>Object.assign(evaluate(p.getGanZhi(),s,r),{start:solarDate(start.nextYear(i*10)),end:solarDate(start.nextYear((i+1)*10)),startMs:instant(start.nextYear(i*10)),endMs:instant(start.nextYear((i+1)*10))}));
  const now=instant(current),big=periods.find(p=>now>=p.startMs&&now<p.endMs)||null;
  const l=current.getLunar(),year=evaluate(l.getYearInGanZhiExact(),s,r),month=evaluate(l.getMonthInGanZhiExact(),s,r),day=evaluate(l.getDayInGanZhiExact2(),s,r);
  const base=big?bigScoreToDisplay(big.score,r):r.base[2],corrections=[r.yearCorrection[year.grade],r.monthCorrection[month.grade],r.dayCorrection[day.grade]];
  return {version:r.version,natal:n,strength:s,start:solarDate(start),forward:yun.isForward(),periods,big,year,month,day,base,corrections,total:base+corrections.reduce((a,b)=>a+b,0),tenGod:tenGod(n.dayMaster.gan,day.ganZhi[0]),date:input.date,birth:input.birth,endYear,timeUnknown:!time,method:r.method};
 }
 g.OmifudaFortune=Object.freeze({calculate,labels,strength,evaluate,bigScoreToDisplay});
})(window);
