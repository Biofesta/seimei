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
/* 承認済み110種類のアドバイスを収録。正規漢字辞書は従来どおりサーバーから取得する。 */
var embeddedAdviceData={
  "coefficients": {
    "1": {
      "theme": "自立心・自主判断・開拓力",
      "base": {
        "HHH": "自分で考えた目標に向かって積極的に取り組みましょう。周囲にも目的や進め方を伝え、協力を得ながら進めることで独りよがりな判断を防げます。",
        "HHL": "行動に移したいことは、手順の明確なものから進めましょう。周囲の意見を聞き、複雑な判断は即決せず確認してから進めることが大切です。",
        "HLH": "自分の課題に集中し、計画していたことを進めましょう。意見が合わない相手に自分の考えを通そうとせず、必要な連絡は簡潔にしましょう。",
        "HLL": "慣れている作業や身の回りの整理を優先しましょう。思いどおりにならないからと強引に進めたり、その場の勢いで方針を決めたりしないようにしましょう。",
        "LHH": "今後取り組みたいことを整理し、周囲と役割を分担してみましょう。自分でできることでも一人で抱え込まず、実行する量は無理のない範囲にしましょう。",
        "LHL": "周囲との相談や情報交換を中心にしましょう。自分だけで解決しようとせず、判断が難しいことは助言を求め、引き受ける仕事も絞りましょう。",
        "LLH": "一人で静かに計画を練り直す時間にしましょう。自分の判断を周囲に認めさせようとせず、実行や交渉は必要なものにとどめましょう。",
        "LLL": "今日やるべきことを最小限に絞りましょう。自分で何とかしなければと焦らず、難しい判断や対立の決着は急がないことが大切です。"
      },
      "supplements": {
        "PEAK": "自信を持てる場面でも、周囲の助言を制約と受け取らず、決める前に一度耳を傾けましょう。",
        "BOTTOM": "物事が思いどおりに進まなくても、自分の力だけで解決しようとせず、必要な助けを求めましょう。",
        "TRANSITION": "従来の方針にこだわって急に進めたり止めたりせず、現在の状況を確かめて次の一手を選びましょう。"
      }
    },
    "2": {
      "theme": "受容性・補佐力・柔軟性",
      "base": {
        "HHH": "周囲との協力を生かしながら、自分が達成したいことを一つ決めて取り組みましょう。相手に合わせるだけでなく、自分の考えも具体的に伝えるとよいでしょう。",
        "HHL": "相談相手の協力を得て、決まっている作業から取り組みましょう。意見を聞き過ぎて迷わないよう、判断が必要な事項は一つずつ確認しましょう。",
        "HLH": "自分の関心がある課題に時間を使い、今後の方向を整理しましょう。周囲の反応を気にし過ぎて予定を変えたり、無理に人と歩調を合わせたりする必要はありません。",
        "HLL": "作業の範囲を決め、目の前の一つを終えることに集中しましょう。人の意見に振り回されて途中で諦めたり、次々に目標を変えたりしないようにしましょう。",
        "LHH": "信頼できる人と情報を交換し、優先する課題を整理しましょう。協力を頼まれたときは、自分が無理なくできる範囲を伝えることも大切です。",
        "LHL": "気軽な会話や相談を大切にしつつ、自分の予定に余裕を持たせましょう。相手の期待に合わせて即答せず、引き受ける前に条件を確認しましょう。",
        "LLH": "静かな環境で、自分が望んでいることと周囲から求められていることを分けて整理しましょう。返事や実行を急がず、必要な用事だけを進めましょう。",
        "LLL": "周囲の評価や一時的な失敗を気にして、続けてきたことまで諦めないようにしましょう。今日は負担を減らし、慣れたことを一つずつ確かめましょう。"
      },
      "supplements": {
        "PEAK": "周囲との協力がうまくいく場面でも、相手の希望だけでなく、自分が納得できる選択かどうかを確かめましょう。",
        "BOTTOM": "一時的な迷いや失敗を、自分の可能性全体の評価に結び付けないようにしましょう。",
        "TRANSITION": "人の反応やその場の雰囲気だけで方針を変えず、何を続けたいのかを自分の言葉で確認しましょう。"
      }
    },
    "3": {
      "theme": "才知・表現力・前進力",
      "base": {
        "HHH": "発想や表現力を生かし、興味のある課題を具体的な成果に結び付けましょう。周囲と進め方を共有し、手を広げ過ぎず一つずつ完成させることを意識しましょう。",
        "HHL": "人と協力しながら、慣れた作業や具体的な準備を進めましょう。思い付きで約束を増やさず、新しい提案は内容を確かめてから伝えましょう。",
        "HLH": "創作や課題の改善など、自分の発想を形にすることに取り組みましょう。意見の違いに感情的に反応せず、伝えたいことは整理してから話しましょう。",
        "HLL": "すぐに終えられる作業を選び、次々に新しいことへ手を出さないようにしましょう。刺激的な言葉や勢いでの決断は避け、確認を丁寧に行いましょう。",
        "LHH": "新しいアイデアを記録したり、周囲に提案したりする時間にしましょう。すべてを今日中に実現しようとせず、優先順位を決めて実行量を調整しましょう。",
        "LHL": "気軽な交流や慣れた作業を楽しむ程度にしましょう。楽しい雰囲気に流されて約束を増やさず、思い付いた企画はメモにとどめて確認しましょう。",
        "LLH": "発想を文章や図にまとめ、未完成の課題を整理しましょう。相手への不満をその場でぶつけず、実行に移す範囲は必要なものに絞りましょう。",
        "LLL": "急いで成果を出そうとせず、やり残したことの確認や簡単な整理を中心にしましょう。不満や焦りから不用意な言葉を発したり、途中で投げ出したりしないようにしましょう。"
      },
      "supplements": {
        "PEAK": "意欲が高まる場面では、できることを次々に増やすより、今取り組んでいることを完成させる意識を持ちましょう。",
        "BOTTOM": "期待した反応や成果が得られなくても、焦って言葉を強めたり、結論を出したりしないようにしましょう。",
        "TRANSITION": "勢いだけで方向を変えず、思い付いたことは一度書き留め、必要性を確認してから取り組みましょう。"
      }
    },
    "4": {
      "theme": "慎重さ・内省・忍耐力",
      "base": {
        "HHH": "気になっていた問題を整理し、準備してきたことを進めましょう。問題点だけに目を向けず、周囲と改善策を共有し、実現できることから取り組みましょう。",
        "HHL": "周囲と協力して、予定していた作業や準備を進めましょう。心配事を一人で抱え込まず、判断が難しいことは事実を確認してから決めましょう。",
        "HLH": "気掛かりな課題について、事実と自分の受け止め方を分けて整理しましょう。不満をため込んで突然強い言葉にするより、必要なことを落ち着いて伝えましょう。",
        "HLL": "身近な作業から順に進め、問題を一度に解決しようとしないようにしましょう。小さな不満から大きな結論を出さず、確認できる事実を大切にしましょう。",
        "LHH": "周囲と相談しながら、不足している準備や改善点を明確にしましょう。今日中にすべてを解消する必要はなく、無理なく続けられる方法を選びましょう。",
        "LHL": "信頼できる人に気になっていることを話し、必要な手助けを求めましょう。心配から早急に決断せず、作業も負担の少ないものに絞りましょう。",
        "LLH": "静かな時間を使い、抱えている問題を一つずつ整理しましょう。まだ起きていないことまで悪く考えず、相手との結論や大きな変更を急がないようにしましょう。",
        "LLL": "必要な用事だけを済ませ、問題を抱え込まないようにしましょう。不満が重なっても、関係や取り組みを一度に断ち切らず、信頼できる人に相談しましょう。"
      },
      "supplements": {
        "PEAK": "問題を見極めることに力を注ぐときも、一つの不安や課題に意識を集中させ過ぎず、別の可能性を残しておきましょう。",
        "BOTTOM": "小さな不満や心配が重なったときは、すべてが悪い方向に進んでいると決めつけず、一つずつ分けて考えましょう。",
        "TRANSITION": "状況の変化を理由に急な断絶や全面的な変更を選ばず、まず何が変わったのかを確かめましょう。"
      }
    },
    "5": {
      "theme": "調和・思いやり・現実的な調整力",
      "base": {
        "HHH": "周囲との調整力を生かして、互いに納得できる計画を進めましょう。相手のために先回りするより、希望を聞いて自分の目標も伝えることが大切です。",
        "HHL": "人と協力しながら、決まっている作業を着実に進めましょう。場の調和を保つためだけに同意せず、判断が必要な事項は確認する時間を取りましょう。",
        "HLH": "自分の課題や今後の予定を整理し、必要な仕事を進めましょう。相手の反応を気にして無理に合わせず、行き違いがあれば事実を穏やかに伝えましょう。",
        "HLL": "自分に必要な作業を優先し、頼まれ事を増やさないようにしましょう。相手のためと思って即座に対応するより、希望や条件を確認してから動きましょう。",
        "LHH": "周囲と相談し、役割や予定を無理なく続けられる形に整えましょう。自分がすべてを調整しようとせず、相手にも協力を求めましょう。",
        "LHL": "会話や情報交換を大切にしつつ、自分の時間も確保しましょう。気遣いからその場で引き受けず、できることとできないことを明確にしましょう。",
        "LLH": "今抱えている課題を整理し、自分と周囲の負担の釣り合いを見直しましょう。無理に意見を合わせる必要はなく、必要な連絡や作業だけを進めましょう。",
        "LLL": "周囲の期待を満たそうとするより、まず自分の予定を減らしましょう。気になる頼まれ事は即答せず、確認できる範囲で対応しましょう。"
      },
      "supplements": {
        "PEAK": "調整がうまく進んでいる場面でも、相手にとっての善意と実際の希望が一致しているかを確かめましょう。",
        "BOTTOM": "周囲との調和を守るために、自分の負担や本心を隠し続けないようにしましょう。",
        "TRANSITION": "これまでの調和を保つことだけにこだわらず、必要な変更は相手と話し合いながら進めましょう。"
      }
    },
    "6": {
      "theme": "責任感・保護意識・人を支える力",
      "base": {
        "HHH": "責任感を生かし、周囲と協力しながら必要な課題を進めましょう。人を支えるときは相手の意思を確かめ、役割を分担することも意識しましょう。",
        "HHL": "周囲の協力を得ながら、決められた役割を果たすことに集中しましょう。善意で新たな責任を引き受ける前に、条件や相手の希望を確かめましょう。",
        "HLH": "自分の担当する課題を整理し、優先度の高いものから取り組みましょう。他人の問題に深入りしたり、相手の対応に不満を持って指示を強めたりしないようにしましょう。",
        "HLL": "担当範囲が明確な作業を進めましょう。頼まれていないことまで引き受けたり、自分のやり方を相手に求めたりせず、必要な確認を怠らないようにしましょう。",
        "LHH": "今後の役割分担や支援の方法を周囲と相談しましょう。すべて自分で実行する必要はなく、相手自身ができることは任せてみましょう。",
        "LHL": "周囲との穏やかな交流を大切にし、自分の責任範囲を広げ過ぎないようにしましょう。頼まれ事はその場で約束せず、実際に対応できるか確かめましょう。",
        "LLH": "抱えている責任のうち、自分が担うべきことと相手に任せることを整理しましょう。相手を思いどおりに動かそうとせず、必要最低限の対応に絞りましょう。",
        "LLL": "他人の問題まで自分の責任と考えず、まず自分が果たすべきことを限定しましょう。大きな約束や対立の解決を急がず、周囲にも助けを求めましょう。"
      },
      "supplements": {
        "PEAK": "人のために力を尽くせる場面でも、相手の自立や意思を尊重し、先回りしてすべてを引き受けないようにしましょう。",
        "BOTTOM": "責任を果たせないことへの焦りから、自分や周囲を責め過ぎないようにしましょう。",
        "TRANSITION": "今まで引き受けてきた役割が変わるときは、一人で背負わず、誰が何を担うかを見直しましょう。"
      }
    },
    "7": {
      "theme": "信念・独立性・分析力",
      "base": {
        "HHH": "自分の信念と分析力を生かし、継続している課題を深めましょう。周囲の異なる意見にも耳を傾け、より良い方法があれば柔軟に取り入れましょう。",
        "HHL": "経験のある作業を着実に進め、周囲の確認や助言も活用しましょう。いつものやり方が正しいと思い込まず、新しい判断は根拠を確かめましょう。",
        "HLH": "専門的な課題の検討や改善に集中しましょう。意見が食い違っても正しさを証明することに力を使い過ぎず、必要な説明は事実を中心に行いましょう。",
        "HLL": "慣れた手順で進められる仕事を選びましょう。自分の方法に固執して無理に結論を出さず、意見の対立があれば決着を急がないようにしましょう。",
        "LHH": "これまでの取り組みを振り返り、改善方法を周囲と検討しましょう。自分で実行することにこだわらず、役割を分けて無理のない計画にしましょう。",
        "LHL": "信頼できる人と経験や情報を交換しましょう。判断に迷うことは従来の方法だけに頼らず相談し、実行の範囲は余裕を持って決めましょう。",
        "LLH": "静かな環境で資料や根拠を整理し、自分の結論を見直してみましょう。反対意見に反論することより、今後の改善に役立つ部分を見つけましょう。",
        "LLL": "やり抜くことだけを優先せず、今日は必要な課題に絞りましょう。途中で方法を変えたり助けを求めたりすることを、信念を曲げることと考えないようにしましょう。"
      },
      "supplements": {
        "PEAK": "自分の考えに確信を持てる場面でも、反対意見や新しい情報を排除せず、判断の根拠を点検しましょう。",
        "BOTTOM": "思いどおりにならないときこそ、方法を変えることと目標を諦めることを区別しましょう。",
        "TRANSITION": "一度決めた方針を守ることにこだわらず、前提条件が変わっていないかを見直しましょう。"
      }
    },
    "8": {
      "theme": "実行意志・忍耐力・実務能力",
      "base": {
        "HHH": "目標に向かう意志と実務能力を生かし、計画を着実に進めましょう。成果だけを急がず、周囲と進み具合を共有して協力を得ることも大切です。",
        "HHL": "手順が確立している作業を進め、具体的な成果を積み重ねましょう。効率を優先して確認を省いたり、周囲の提案を面倒に感じて退けたりしないようにしましょう。",
        "HLH": "作業手順の改善や目標の具体化に取り組みましょう。自分の意思を通すことを優先せず、相手の事情も確認して必要な調整を行いましょう。",
        "HLL": "取り組む作業を絞り、慣れた手順を丁寧に進めましょう。早く終わらせるために確認や話し合いを省かず、難しい変更は急がないようにしましょう。",
        "LHH": "実現可能な手順や今後の目標を整理し、協力者と分担を決めましょう。完成度を求めて作業を増やし過ぎず、実行できる範囲を見極めましょう。",
        "LHL": "周囲との相談を活用し、決まっている作業の確認や調整を行いましょう。面倒に感じることでも必要な連絡は省かず、追加の仕事は無理に引き受けないようにしましょう。",
        "LLH": "これまでの成果や作業手順を振り返り、改善点をまとめましょう。目標へのこだわりから実行を急がず、人との調整は必要なことに絞りましょう。",
        "LLL": "予定した成果にこだわらず、今日必要な仕事の範囲を決めましょう。面倒な問題を後回しにしたまま強引に進めず、確認や相談をしてから次へ進みましょう。"
      },
      "supplements": {
        "PEAK": "成果を出せる場面でも、目標達成だけを優先して必要な手順や相手との調整を省かないようにしましょう。",
        "BOTTOM": "思うように進まないときは、無理に押し通したり放置したりせず、作業の範囲と進め方を見直しましょう。",
        "TRANSITION": "いつもの手順が通用しない場面では、従来のやり方を繰り返すより、条件の変化に合わせて調整しましょう。"
      }
    },
    "9": {
      "theme": "感性・直感・洞察力",
      "base": {
        "HHH": "感性や洞察力を生かし、得意な課題や新しい発想を具体化しましょう。自分の受け止め方だけで結論を出さず、周囲の意見や事実と照らし合わせましょう。",
        "HHL": "周囲との交流から刺激を得ながら、慣れた作業を進めましょう。直感で得た発想は記録し、実現性や細かな条件は確認してから決めましょう。",
        "HLH": "一人で考えを深めたり、発想を具体的な形にしたりする時間にしましょう。相手の言葉の意味を深読みし過ぎず、気になることは事実を確かめましょう。",
        "HLL": "簡単な整理や手順が明確な作業に取り組みましょう。気になる言葉や出来事に意識を集中させ過ぎず、直感だけで新しい判断をしないようにしましょう。",
        "LHH": "感じ取ったことや新しいアイデアを記録し、周囲と意見を交換しましょう。今すぐ成果にしようとせず、実行しやすい方法を整理しましょう。",
        "LHL": "気軽な交流や身近な楽しみを大切にしましょう。人の言葉や雰囲気だけで判断せず、予定や約束を増やす前に条件を確認しましょう。",
        "LLH": "静かな場所で考えを整理し、気になることを事実と解釈に分けてみましょう。考え込み過ぎず、実行することは負担の少ない範囲にしましょう。",
        "LLL": "一時的な気分や周囲の評価で、自分の価値や今後の可能性を決めないようにしましょう。必要な用事だけを済ませ、複雑な問題の結論は急がないことが大切です。"
      },
      "supplements": {
        "PEAK": "直感やひらめきに手応えを感じる場面でも、確信だけを根拠にせず、客観的な情報を一つ加えて考えましょう。",
        "BOTTOM": "周囲の言葉や一時的な失望を深く受け止め過ぎず、それが今後のすべてを決めるものではないと意識しましょう。",
        "TRANSITION": "その場で感じた印象から方針を変える前に、以前の考えと現在の事実を照らし合わせましょう。"
      }
    },
    "0": {
      "theme": "変化への対応・深い思案・方向転換への注意",
      "base": {
        "HHH": "新しい可能性や改善方法を検討し、試せる範囲から取り組みましょう。周囲にも意図を説明し、これまで積み重ねた成果を残しながら進めることが大切です。",
        "HHL": "周囲と協力しながら、決まっている作業を進めましょう。勢いで大きく方向を変えず、新しい提案は条件と影響を確認してから決めましょう。",
        "HLH": "自分の課題について深く考え、変更が必要な部分と続けるべき部分を整理しましょう。不満を理由に関係や計画を急に終わらせないようにしましょう。",
        "HLL": "慣れた作業を一つずつ進め、予定を大きく変えることは控えましょう。思いどおりにならなくても、衝動的な中断や一気に取り返そうとする判断を避けましょう。",
        "LHH": "周囲と今後の方向を相談し、改善の選択肢を具体的に整理しましょう。変更を一度に実行せず、既存の成果を保てる小さな手順を考えましょう。",
        "LHL": "信頼できる人との会話や相談を大切にしましょう。新たな約束や大きな変更は即決せず、今続けられることを無理のない範囲で選びましょう。",
        "LLH": "今後の選択肢を一つずつ整理し、今まで続けてきたことの意味を見直しましょう。一時の不満や失望から全面的な中断を選ばず、必要な対応に絞りましょう。",
        "LLL": "今日は必要なことを少しずつ進めましょう。一時的な停滞を理由に積み重ねてきたものを手放したり、極端な方向転換をしたりしないようにしましょう。"
      },
      "supplements": {
        "PEAK": "手応えのある場面でも、一気に成果を求めるより、現在の基盤を残したまま段階的に試すことを意識しましょう。",
        "BOTTOM": "停滞や失望があっても、取り組みそのものに意味がないと結論づけず、続けられる部分を残しましょう。",
        "TRANSITION": "状況が変わるときほど、全面的に変える必要があるのか、一部の調整で済むのかを分けて考えましょう。"
      }
    }
  }
};
function adviceData(){return Promise.resolve(embeddedAdviceData);}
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
/* 4つの節目に入った当日だけ各リズムの文章を選ぶ。通常日は主格の8文を順送りする。 */
var mainAdviceOrder=['HHH','HHL','HLH','HLL','LHH','LHL','LLH','LLL'];
var adviceCycleLength=23*28*33, adviceCycle;
function phaseOnElapsed(n,p){
 var offset=((n%p)+p)%p;
 var v=Math.round(100*Math.sin(2*Math.PI*offset/p));
 var dir=Math.cos(2*Math.PI*(offset+0.5)/p)>0?'↑':'↓';
 return phaseIndex(v,dir);
}
function specialOnElapsed(n){
 var phases=periods.map(function(p){return phaseOnElapsed(n,p);});
 var previous=periods.map(function(p){return phaseOnElapsed(n-1,p);});
 // BOTTOM → 転換期 → PEAK。転換期同士は身体・感情・知力の順。
 var priority=[[6],[0,4],[2]];
 for(var j=0;j<priority.length;j++)for(var i=0;i<periods.length;i++){
  if(priority[j].indexOf(phases[i])!==-1&&phases[i]!==previous[i])return {rhythm:i,phase:phases[i]};
 }
 return null;
}
function getAdviceCycle(){
 if(adviceCycle)return adviceCycle;
 var events=new Array(adviceCycleLength), normalBefore=new Uint32Array(adviceCycleLength+1);
 for(var n=0;n<adviceCycleLength;n++){
  events[n]=specialOnElapsed(n);
  normalBefore[n+1]=normalBefore[n]+(events[n]?0:1);
 }
 adviceCycle={events:events,normalBefore:normalBefore};return adviceCycle;
}
function selectMainAdvice(data,number,birth,date){
 var group=data.coefficients[String(number%10)];
 if(!group||!group.base||!mainAdviceOrder.every(function(k){return typeof group.base[k]==='string'&&group.base[k].trim();}))throw Error('アドバイスデータが見つかりません。');
 var n=dayNumber(date)-dayNumber(birth);
 if(!Number.isInteger(n)||n<0)throw Error('生年月日または日付が正しくありません。');
 var cycle=getAdviceCycle(), day=n%adviceCycleLength, event=cycle.events[day];
 if(event)return {base:adviceByRhythm[event.rhythm][event.phase]};
 var normalIndex=Math.floor(n/adviceCycleLength)*cycle.normalBefore[adviceCycleLength]+cycle.normalBefore[day];
 return {base:group.base[mainAdviceOrder[normalIndex%mainAdviceOrder.length]]};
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
 var parts=date.split('-').map(Number), year=parts[0], month=parts[1];
 // 春3〜5月、夏6〜8月、秋9〜11月、冬12〜2月。各季節15点を日替わりで選ぶ。
 var startMonth=month<=2||month===12?12:Math.floor(month/3)*3, startYear=month<=2?year-1:year;
 var startDate=startYear+'-'+String(startMonth).padStart(2,'0')+'-01';
 var dayIdx=dayNumber(date), elapsed=dayIdx-dayNumber(startDate);
 var seed=(startYear*100+startMonth)>>>0, flowerOrder=Array.from({length:15},function(_,i){return i;});
 for(var i=flowerOrder.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;var j=seed%(i+1),tmp=flowerOrder[i];flowerOrder[i]=flowerOrder[j];flowerOrder[j]=tmp;}
 var pick=flowerOrder[elapsed%flowerOrder.length], flowerMonth=(startMonth-1+Math.floor(pick/5))%12+1;
 // 応援メッセージは既存15点を年間共通で使用する。
 var message=dailyMessageOrder[((dayIdx%15)+15)%15];
 return {month:flowerMonth,flower:pick%5,message:message};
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
function renderMainAdvice(root,birth,date){
 var area=el('section','bio-main-advice'), plates=el('div','bio-energy-plates');
 plates.append(el('div','bio-energy-gold','姓名の誘導エネルギー'),el('div','bio-energy-plus','＋'),el('div','bio-energy-silver','バイオリズム'));
 area.append(plates,el('h3','bio-main-heading','今日のアドバイス'),el('p','bio-main-subtitle','あなたに意識していただきたいポイントです。'));
 var result=el('div','bio-main-result','アドバイスを読み込み中…');
 area.append(result,renderDailyArt(date),el('p','bio-note','日常生活の参考としてご利用ください。'));root.append(area);
 var person=readPerson();
 if(!person){result.replaceChildren(el('p','','本人の姓名を登録すると、主格に基づくアドバイスを表示します。'));return;}
 Promise.all([adviceData(),strokeData()]).then(function(data){
  if(!area.isConnected)return;
  var main=mainNumber(person,data[1]), advice=selectMainAdvice(data[0],main,birth,date);
  result.replaceChildren(el('p','bio-main-person',person.sei+' '+person.mei+' 様'),el('p','bio-main-base',advice.base));
 }).catch(function(e){if(area.isConnected)result.replaceChildren(el('p','','アドバイスを表示できませんでした：'+(e&&e.message?e.message:'読み込みエラー')));});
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
/* 四柱推命の本人情報は既存の本人情報設定からのみ保存する。旧登録キーも引き継ぐ。 */
var fortuneProfileKey='omifuda_fortune_profile_v1';
function fortuneProfileFields(birth){
 var p={};try{var stored=JSON.parse(localStorage.getItem(fortuneProfileKey)||'null');if(stored&&stored.birth===birth)p=stored;}catch(e){}
 var sexBlock=el('div','bio-picker-block'),timeBlock=el('div','bio-picker-block');
 var sexLabel=el('label','bio-person-field','性別（四柱推命）'),sex=el('select');sex.id='bio-fortune-sex';
 [['','未選択'],['male','男性'],['female','女性']].forEach(function(a){var option=el('option','',a[1]);option.value=a[0];sex.append(option);});
 sex.value=['male','female'].includes(p.sex)?p.sex:'';sex.style.cssText='display:block;width:100%;min-height:44px;padding:8px;font-size:16px;border:1px solid #bca6ae;border-radius:8px;background:#fff;color:#342c31;box-sizing:border-box;';sexLabel.append(sex);sexBlock.append(sexLabel);
 var timeLabel=el('label','bio-person-field','出生時刻（任意）'),time=el('input');time.type='time';time.id='bio-fortune-birth-time';time.step='60';time.value=p.birthTime||'';time.style.cssText=sex.style.cssText;timeLabel.append(time);timeBlock.append(timeLabel,el('p','bio-note','四柱推命に使用します。出生時刻が分からない場合は空欄のままでご利用いただけます。'),btn('出生時刻を空欄にする',function(){time.value='';}));
 return {sexNode:sexBlock,timeNode:timeBlock,get:function(){return {sex:sex.value,birthTime:time.value};}};
}
function saveFortuneProfile(birth,p){if(!birth){localStorage.removeItem(fortuneProfileKey);return;}localStorage.setItem(fortuneProfileKey,JSON.stringify({birth:birth,sex:p.sex,birthTime:p.birthTime}));}
function renderSettings(root,onSave){
 root.replaceChildren();var status=el('p','bio-status','設定を読み込み中…');root.append(status);
 read().then(function(s){if(!root.isConnected)return;root.replaceChildren();var form=el('form','bio-form');form.id='bio-settings-form';var personSettings=renderPersonSettings(root,form.id),fortuneFields=fortuneProfileFields(s.birth);
 var bl=el('div','bio-picker-block');bl.append(el('strong','','本人の生年月日'),el('p','bio-wheel-help','上下にスライドして、中央の数字を選択してください。PCではマウスホイールや矢印キーも使えます。'));var birth=birthWheels(s.birth);bl.append(birth.node);
 var personalBtn=el('button','bio-button','本人情報を保存');personalBtn.type='submit';status.textContent='';status.setAttribute('role','status');
 form.append(fortuneFields.sexNode,bl,fortuneFields.timeNode,personalBtn,status,disclaimer());root.append(form);birth.init();
 form.addEventListener('submit',async function(e){
  e.preventDefault();if(personalBtn.disabled)return;status.textContent='';
  var person=personSettings.getPerson(),birthValue=birth.value,fortuneProfile=fortuneFields.get();
  if(!person.sei||!person.mei){status.textContent='姓と名を入力してください。';return;}
  if(!valid(birthValue)){status.textContent='正しい生年月日を登録してください。';return;}
  personalBtn.disabled=true;
  try{var dict=await strokeData();mainNumber(person,dict);await save({sei:person.sei,mei:person.mei,birth:birthValue});saveFortuneProfile(birthValue,fortuneProfile);status.textContent='本人情報を保存しました。';if(onSave)onSave();}
  catch(err){status.textContent='本人情報を保存できませんでした：'+err.message;}
  finally{personalBtn.disabled=false;}
 });
 }).catch(function(e){status.textContent='設定を読み込めませんでした：'+e.message;});
}

/* 四柱推命：独立モジュール。既存診断・通知・課金・カウンターは変更しない。 */
var fortuneBase=new URL('../shared/',document.currentScript.src).href, fortuneLoader;
function appendFortune(root,birth,date){
 var details=el('details','bio-chart-details'),summary=el('summary','','四柱推命による人生の運勢を見る'),panel=el('div');summary.style.cssText='background:#843b5b;color:#fff;font-size:16px;font-weight:700;padding:12px 10px;min-height:44px;border-radius:8px;cursor:pointer;text-align:center;box-sizing:border-box;line-height:1.5';details.style.border='0';details.style.padding='0';details.append(summary,panel);root.append(details);
 var stateKey='omifuda_fortune_open_v1',mounted=false;
 try{details.open=localStorage.getItem(stateKey)==='1';}catch(e){}
 function show(){summary.textContent=details.open?'四柱推命の運勢を閉じる':'四柱推命による人生の運勢を見る';if(!details.open||mounted)return;mounted=true;panel.textContent='四柱推命を読み込み中…';
  if(!fortuneLoader)fortuneLoader=new Promise(function(resolve,reject){var script=document.createElement('script');script.src=new URL('shichusuimei-fortune-view.js?v=20261204appsync3',fortuneBase).href;script.onload=resolve;script.onerror=function(){script.remove();reject(Error('四柱推命の表示を読み込めません。'));};document.head.append(script);}).catch(function(e){fortuneLoader=null;throw e;});
  fortuneLoader.then(function(){if(panel.isConnected)window.OmifudaFortuneView.mount(panel,birth,date);}).catch(function(e){mounted=false;panel.textContent=e.message+' 一度閉じて再度お試しください。';});
 }
 details.addEventListener('toggle',function(){try{localStorage.setItem(stateKey,details.open?'1':'0');}catch(e){}show();});show();
}

function renderToday(root,refreshOnly){root.replaceChildren(el('p','bio-status','読み込み中…'));read().then(function(s){if(!root.isConnected)return;root.replaceChildren();var date=today();var d=new Date();root.append(el('p','bio-date',d.toLocaleDateString('ja-JP',{year:'numeric',month:'long',day:'numeric',weekday:'long'})));
 if(!valid(s.birth)){root.append(el('p','','本人の姓名と生年月日を登録すると、今日のコンディションとアドバイスを確認できます。'),disclaimer());return;}
 var values=periods.map(function(p){return value(s.birth,date,p);}), directions=periods.map(function(p){return trend(s.birth,date,p);});
 var box=el('div','bio-results');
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
 });root.append(box);
 renderMainAdvice(root,s.birth,date);
 // 31日間の曲線（今日を中心とする）を描画する。日付計算は暦日基準。
 var details=el('details','bio-chart-details');details.append(el('summary','','前後15日間のバイオリズムの確認'));var ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 320 190');svg.setAttribute('role','img');svg.setAttribute('aria-label','身体・感情・知力の31日間の曲線');function draw(tag,attrs){var a=document.createElementNS(ns,tag);Object.keys(attrs).forEach(function(k){a.setAttribute(k,attrs[k]);});svg.append(a);return a;}
 [20,85,150].forEach(function(y){draw('line',{x1:30,x2:310,y1:y,y2:y,stroke:'#aaa','stroke-width':y===85?1.2:.6});});draw('line',{x1:170,x2:170,y1:20,y2:150,stroke:'#777','stroke-dasharray':'3 3'});[-15,0,15].forEach(function(n){draw('text',{x:170+n*280/30,y:175,'text-anchor':'middle','font-size':11,fill:'#555'}).textContent=n===0?'今日':(n>0?'+':'')+n+'日';});[100,0,-100].forEach(function(n){draw('text',{x:25,y:85-n*.65+4,'text-anchor':'end','font-size':10,fill:'#555'}).textContent=n;});var elapsed=dayNumber(date)-dayNumber(s.birth);periods.forEach(function(p,i){var path=[];for(var j=0;j<=300;j++){var n=elapsed-15+j/10;path.push((j?'L':'M')+(30+280*j/300).toFixed(2)+' '+(85-65*Math.sin(2*Math.PI*n/p)).toFixed(2));}draw('path',{d:path.join(' '),fill:'none',stroke:colors[i],'stroke-width':2});});details.append(svg);root.append(details,disclaimer());appendFortune(root,s.birth,date);
 if(!refreshOnly&&navigator.onLine!==false)fetch('https://countapi.mileshilliard.com/api/v1/hit/biofesta-omifuda-biorhythm-app-diagnosis',{method:'GET',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).catch(function(){});
 }).catch(function(e){root.replaceChildren(el('p','','読み込みエラー：'+e.message));});}
 window.OmifudaBiorhythm={renderSettings:renderSettings,renderToday:renderToday,value:value,state:state};
function mount(){
 var page=document.getElementById('bf-biorhythm');if(!page)return;
 var settings=document.getElementById('bf-bio-settings'),results=document.getElementById('bf-bio-results'),toggle=document.getElementById('bf-bio-toggle');
 var displayedDate='', refreshTimer;
 function scheduleRefresh(){clearTimeout(refreshTimer);var next=new Date();next.setHours(24,0,0,100);refreshTimer=setTimeout(function(){if(!results.hidden)showToday(true);},Math.max(100,next.getTime()-Date.now()));}
 function showToday(refreshOnly){settings.hidden=true;toggle.setAttribute('aria-expanded','false');results.hidden=false;displayedDate=today();renderToday(results,refreshOnly===true);scheduleRefresh();}
 function showSettings(){clearTimeout(refreshTimer);settings.hidden=false;results.hidden=true;toggle.setAttribute('aria-expanded','true');renderSettings(settings,showToday);}
 toggle.addEventListener('click',function(){if(settings.hidden){showSettings();}else{read().then(function(p){if(p.sei&&p.mei&&valid(p.birth))showToday();});}});
 read().then(function(p){if(p.sei&&p.mei&&valid(p.birth))showToday();else showSettings();});
 document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&!results.hidden&&displayedDate!==today())showToday(true);});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
