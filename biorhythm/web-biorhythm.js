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
        "HHH": "自分の考えや判断に自信を持つことは大切ですが、周囲の意見にも耳を傾けることで、より良い結果につながります。",
        "HHL": "自ら進んで物事に取り組む姿勢を大切にしましょう。ただし、自分の考えを周囲に押しつけないように注意しましょう。",
        "HLH": "目標を明確にして取り組むことで、持ち前の行動力を生かすことができます。結果を急がず、一つずつ着実に進めましょう。",
        "HLL": "自分の判断にこだわりすぎると、視野が狭くなることがあります。異なる考え方も受け入れる柔軟性を持ちましょう。",
        "LHH": "自立心が強いことは長所ですが、何事も一人で抱え込む必要はありません。周囲との協力関係も大切にしましょう。",
        "LHL": "人を導く力を生かすには、相手の立場や気持ちを理解することも必要です。自分と相手の歩調の違いを尊重しましょう。",
        "LLH": "新しいことに取り組む意欲を大切にしましょう。事前に十分な情報を集めることで、より適切な判断ができるでしょう。",
        "LLL": "自分の意志を貫くことと、考えを変えないことは違います。状況に応じて方針を見直すことも大切です。"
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
        "HHH": "相手の考えを受け入れる柔軟性を大切にしましょう。周囲の意見を尊重しながら、自分の考えも伝えることで、より良い関係を築けます。",
        "HHL": "人を支える力は大切な長所です。相手の希望に応えるだけでなく、自分が納得できる役割を選びましょう。",
        "HLH": "協力関係を築くときは、相手と自分の目標を確かめましょう。目的を共有することで、互いの力を生かすことができます。",
        "HLL": "周囲の反応を気にしすぎると、自分の判断に迷いが生じます。何を大切にしたいのか、自分の基準を持ちましょう。",
        "LHH": "状況に合わせて対応を変えられることは長所です。ただし、人の意見だけで目標を変えず、自分の意思を大切にしましょう。",
        "LHL": "頼まれ事には誠意を持って対応し、引き受けられる範囲を明確にしましょう。無理のない協力が良い関係を育みます。",
        "LLH": "意見の違いがあっても、すぐに距離を置くのではなく、互いの考えを確認しましょう。納得できる接し方を見つけることが大切です。",
        "LLL": "期待した結果が得られなくても、自分の可能性を否定しないようにしましょう。経験を振り返り、続ける価値のあることを見極めましょう。"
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
        "HHH": "豊かな発想を具体的な形にすることを意識しましょう。思いついたことに優先順位をつけ、一つずつ完成させることが成果につながります。",
        "HHL": "表現力を生かすには、伝えたいことだけでなく、相手がどう受け取るかにも気を配りましょう。言葉を選ぶことで理解が深まります。",
        "HLH": "新しいことへの関心を大切にしましょう。興味が広がっても、取り組んでいる課題を途中で投げ出さないようにしましょう。",
        "HLL": "自分の意見を率直に伝えることは大切ですが、感情に任せて言葉を強めないようにしましょう。事実を整理して話すことが大切です。",
        "LHH": "人との交流から得た刺激を発想に生かしましょう。楽しい雰囲気に流されず、約束したことには責任を持ちましょう。",
        "LHL": "思い浮かんだアイデアは記録し、実現するための方法を考えましょう。発想と実行を結びつけることで、持ち前の才知を生かせます。",
        "LLH": "思いどおりの反応が得られなくても、相手を責めたり焦って結論を出したりしないようにしましょう。伝え方を工夫することも大切です。",
        "LLL": "物事を前向きに進める力を大切にしましょう。勢いだけで判断せず、取り組む目的と必要な手順を確かめましょう。"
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
        "HHH": "物事を慎重に考える姿勢を大切にしましょう。問題点だけでなく、改善できる部分にも目を向けることで、次の一歩が見えてきます。",
        "HHL": "心配事や不満を一人で抱え込まないようにしましょう。気になっていることを整理し、信頼できる人に相談することも大切です。",
        "HLH": "粘り強く取り組む姿勢は長所です。ただし、一つの問題にこだわりすぎず、別の解決方法にも目を向けましょう。",
        "HLL": "相手の言動が気になったときは、事実と自分の受け止め方を分けて考えましょう。思い込みから不満を膨らませないことが大切です。",
        "LHH": "慎重に準備する力を生かし、必要なことを整理しましょう。すべての不安がなくなるまで待つのではなく、確認できたことから進めましょう。",
        "LHL": "不満はため込まず、必要なことを落ち着いて伝えましょう。相手の考えを確認することで、行き違いを解消できることがあります。",
        "LLH": "過去の経験を振り返ることは大切ですが、失敗だけに意識を向けないようにしましょう。経験から得た知識を次の判断に生かしましょう。",
        "LLL": "問題が重なっても、関係や取り組みを一度に断ち切らないようにしましょう。何を変え、何を残すべきか、個別に考えることが大切です。"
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
        "HHH": "周囲との調和を図る力を大切にしましょう。互いの希望を確かめ、納得できる方法を見つけることで、良い関係を育めます。",
        "HHL": "相手を思いやる気持ちを行動に移すときは、相手が何を望んでいるか確かめましょう。善意の押しつけにならないようにしましょう。",
        "HLH": "人と人の間を調整するときは、双方の立場を理解しましょう。場を収めるためだけの同意ではなく、問題の解決を意識することが大切です。",
        "HLL": "周囲に気を配ることは長所ですが、自分の意見や希望も大切にしましょう。無理に歩調を合わせる必要はありません。",
        "LHH": "協力関係では、役割や負担の釣り合いを意識しましょう。自分だけが調整を引き受けず、互いに支え合える方法を考えましょう。",
        "LHL": "気遣いから頼まれ事を引き受けるときは、できる範囲を明確にしましょう。誠実な意思表示が、長く良い関係を保つことにつながります。",
        "LLH": "意見の違いが生じたときは、相手の気持ちを想像するだけでなく、直接確認しましょう。思いやりの行き違いを防ぐことが大切です。",
        "LLL": "現実的な調整力を生かし、目的に合った方法を選びましょう。周囲との調和を大切にしながら、必要な変更にも柔軟に対応しましょう。"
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
        "HHH": "責任感を生かし、引き受けたことに誠実に取り組みましょう。役割を明確にすることで、自分も周囲も安心して協力できます。",
        "HHL": "人を支えるときは、相手の意思や希望を確認しましょう。相手自身ができることまで引き受けず、自立を尊重することも大切です。",
        "HLH": "困っている人に手を差し伸べることは長所です。ただし、頼まれていないことにまで深入りしないよう、適切な距離を意識しましょう。",
        "HLL": "自分の経験を人に伝えるときは、相手の考え方も尊重しましょう。助言と指示を区別し、最終的な判断は相手に委ねましょう。",
        "LHH": "周囲の期待に応えることだけを優先せず、自分が担うべき責任を見極めましょう。必要に応じて役割を分担することが大切です。",
        "LHL": "善意で引き受けたことでも、自分だけで解決する必要はありません。協力を求めることも、責任を果たすための大切な方法です。",
        "LLH": "相手が思いどおりに行動しなくても、自分のやり方を強く求めないようにしましょう。互いの考え方の違いを認めることが大切です。",
        "LLL": "人を守り支える気持ちを大切にしながら、自分の時間や目的も尊重しましょう。無理のない関係が継続的な支援につながります。"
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
        "HHH": "自分の信念を持ち、物事を深く考える姿勢を大切にしましょう。異なる意見にも耳を傾けることで、判断の根拠を深められます。",
        "HHL": "分析力を生かし、情報を整理してから判断しましょう。過去の経験だけに頼らず、新しい事実がないか確かめることも大切です。",
        "HLH": "一つの課題に集中できることは長所です。取り組む方法が目的に合っているかを振り返り、必要な改善を取り入れましょう。",
        "HLL": "自分の考えに確信があっても、意見の違う相手を否定しないようにしましょう。何が食い違っているのかを確認することが大切です。",
        "LHH": "独立して物事を進める力を生かしましょう。ただし、すべてを自分だけで行うことにこだわらず、周囲の知識や経験も活用しましょう。",
        "LHL": "納得できるまで考える姿勢は大切ですが、細かな疑問だけにとらわれないようにしましょう。目的と判断に必要な情報を整理しましょう。",
        "LLH": "意見を伝えるときは、結論だけでなく、その根拠も分かりやすく説明しましょう。相手の疑問に耳を傾けることで理解が深まります。",
        "LLL": "信念を守ることと、方法を変えないことは違います。より良い方法が見つかったときは、柔軟に取り入れることも大切です。"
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
        "HHH": "目標に向かって着実に実行する力を大切にしましょう。進める手順を明確にし、途中の成果も確認することで、持ち前の実務能力を生かせます。",
        "HHL": "効率よく進めることは大切ですが、必要な確認や説明を省かないようにしましょう。丁寧な手順が確かな成果につながります。",
        "HLH": "強い実行意志を生かすには、協力する人との目的の共有も必要です。自分の考えを通すだけでなく、相手の事情も尊重しましょう。",
        "HLL": "粘り強く取り組む姿勢を大切にしましょう。成果へのこだわりから無理に続けず、方法や目標が適切かを見直すことも大切です。",
        "LHH": "実現したいことを具体的な計画にしましょう。役割と優先順位を明確にすることで、周囲の力も生かすことができます。",
        "LHL": "面倒に感じる調整や話し合いも、物事を円滑に進めるために必要です。後回しにせず、相手と認識をそろえておきましょう。",
        "LLH": "これまでの実績や経験を生かしながら、新しい方法にも目を向けましょう。条件の変化に合わせた工夫が実行力を高めます。",
        "LLL": "意志の強さが相手との衝突につながらないようにしましょう。互いの目的を確認し、納得できる進め方を見つけることが大切です。"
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
        "HHH": "豊かな感性や洞察力を発想に生かしましょう。感じ取ったことを事実や周囲の意見と照らし合わせることで、より確かな判断につながります。",
        "HHL": "直感から得たひらめきを大切にしましょう。思いついたことを記録し、実現するための条件を確認することで、発想を形にできます。",
        "HLH": "相手の言葉や態度から多くのことを感じ取っても、意味を深読みしすぎないようにしましょう。気になることは直接確かめましょう。",
        "HLL": "自分の感性を大切にしながら、他の人の感じ方も尊重しましょう。同じ出来事でも受け止め方は異なることを意識しましょう。",
        "LHH": "物事の背景に目を向ける洞察力は長所です。ただし、感じた印象だけで判断せず、確認できる根拠も大切にしましょう。",
        "LHL": "人との交流や身近な出来事から得た気づきを、創造的な活動に生かしましょう。自分なりの表現を工夫することも大切です。",
        "LLH": "気になる出来事について考えるときは、事実と自分の解釈を分けて整理しましょう。一つの印象にとらわれすぎないことが大切です。",
        "LLL": "周囲の評価や一時的な失望で、自分の価値を決めないようにしましょう。持ち前の感性を生かせる課題や関心を大切にしましょう。"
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
        "HHH": "物事を深く考え、新しい可能性を見いだす力を大切にしましょう。これまで積み重ねた成果を生かしながら改善する方法を考えましょう。",
        "HHL": "方向転換を考えるときは、変更の目的と影響を整理しましょう。勢いで全体を変えるのではなく、必要な部分を見極めることが大切です。",
        "HLH": "思いどおりに進まないことがあっても、取り組みそのものの価値を否定しないようにしましょう。続ける部分と見直す部分を分けて考えましょう。",
        "HLL": "新しい方法を試すときは、現在の基盤を残しながら段階的に進めましょう。結果を確かめてから次の判断をすることが大切です。",
        "LHH": "不満が生じたときは、その原因を整理しましょう。一時の感情で人間関係や計画を断ち切らず、改善の余地を確かめましょう。",
        "LHL": "状況の変化に対応する力を生かしましょう。大きな判断をするときは、自分の考えだけでなく、信頼できる人の意見も参考にしましょう。",
        "LLH": "深く思案することは大切ですが、極端な結論に傾かないようにしましょう。複数の選択肢を比較し、実現できる方法を選びましょう。",
        "LLL": "目標を見直すときは、これまでの経験や成果を振り返りましょう。新たな方向に進む場合も、役立つものを引き継ぐことが大切です。"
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
  // 既存の主格／バイオリズムの文章を先に表示し、日運の文章を別行に追記する。
  appendDailyFortuneAdvice(result,birth,date);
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
function loadFortuneView(){
  if(!fortuneLoader)fortuneLoader=new Promise(function(resolve,reject){var script=document.createElement('script');script.src=new URL('shichusuimei-fortune-view.js?v=20261210webdaily1',fortuneBase).href;script.onload=resolve;script.onerror=function(){script.remove();reject(Error('四柱推命の表示を読み込めません。'));};document.head.append(script);}).catch(function(e){fortuneLoader=null;throw e;});
 return fortuneLoader;
}
// 四柱推命の日運単独の5段階（総合運勢・大運とは区別）。
var dailyFortuneAdvice=[
 '無理に物事を進めず、流れが変わるのを待ちましょう。',
 '流れの変化に注意し、慎重な判断と行動を心がけましょう。',
 '普段どおりの生活を心がけましょう。',
 '良い流れを生かし、物事を前向きに進めましょう。',
 '今日は良い流れが期待できます。積極的に行動してみましょう。'
];
function appendDailyFortuneAdvice(result,birth,date){
 loadFortuneView().then(function(){return window.OmifudaFortuneView.calculateToday(birth,date);}).then(function(data){
  if(!result.isConnected)return;
  if(!data){result.append(el('p','bio-note','四柱推命の日運アドバイスをご利用になるには、メニューの設定より基本データ（性別）を入力してください。'));return;}
  var grade=data.day&&data.day.grade;
  if(!Number.isInteger(grade)||grade<0||grade>=dailyFortuneAdvice.length)throw Error('日運の評価を取得できません。');
  result.append(el('p','bio-main-base',dailyFortuneAdvice[grade]));
 }).catch(function(){if(result.isConnected)result.append(el('p','bio-note','四柱推命の日運アドバイスを表示できませんでした。'));});
}
function appendFortune(root,birth,date){
 var details=el('details','bio-chart-details'),summary=el('summary','','四柱推命による人生の運勢を見る'),panel=el('div');summary.style.cssText='background:#843b5b;color:#fff;font-size:16px;font-weight:700;padding:12px 10px;min-height:44px;border-radius:8px;cursor:pointer;text-align:center;box-sizing:border-box;line-height:1.5';details.style.border='0';details.style.padding='0';details.append(summary,panel);root.append(details);
 var stateKey='omifuda_fortune_open_v1',mounted=false;
 try{details.open=localStorage.getItem(stateKey)==='1';}catch(e){}
 function show(){summary.textContent=details.open?'四柱推命の運勢を閉じる':'四柱推命による人生の運勢を見る';if(!details.open||mounted)return;mounted=true;panel.textContent='四柱推命を読み込み中…';
  loadFortuneView().then(function(){if(panel.isConnected)window.OmifudaFortuneView.mount(panel,birth,date);}).catch(function(e){mounted=false;panel.textContent=e.message+' 一度閉じて再度お試しください。';});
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
