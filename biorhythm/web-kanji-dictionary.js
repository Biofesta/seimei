/* 御身札WEB版。アプリと共通の正本のみ参照し、正常に取得した辞書をブラウザーに保存。 */
(function(global){
  'use strict';
  if(global.OmifudaKanjiDictionary)return;
  const source='https://raw.githubusercontent.com/Biofesta/seimei/main/shared/kanjidic-naming.json';
  const cacheKey='omifuda_canonical_kanji_dictionary_v1';
  const checkInterval=30000, timeoutMs=3500;
  let current=null, initial=null, pending=null, lastCheck=0;
  function validate(data){
    if(!data || typeof data!=='object' || Array.isArray(data))throw Error('漢字辞書形式エラー');
    const entries=Object.entries(data);
    // 不完全な応答（サンプル・途中で欠けたデータ等）を正本として保存しない。
    if(entries.length<2000)throw Error('漢字辞書の件数が不足しています');
    for(const [ch,row] of entries){
      if(Array.from(ch).length!==1 || !row || typeof row!=='object' ||
         !Number.isInteger(row.kumazaki_strokes) || row.kumazaki_strokes<=0 ||
         !row.readings || !['on','kun','nanori'].every(k=>Array.isArray(row.readings[k]) && row.readings[k].every(v=>typeof v==='string'))){
        throw Error('漢字辞書の項目形式エラー');
      }
    }
    return data;
  }
  function init(){
    if(!initial)initial=(async function(){
      try {
        const stored=global.localStorage.getItem(cacheKey);
        if(stored){current=validate(JSON.parse(stored));return current;}
      } catch(e) { /* 壊れたキャッシュは使わない。 */ }
      return current;
    })();
    return initial;
  }
  async function get(force=false){
    await init();
    if(global.navigator.onLine!==false){
      if(pending){await pending;}
      else if(force || !current || Date.now()-lastCheck>=checkInterval){
        lastCheck=Date.now();
        pending=(async function(){
          const controller=new AbortController();
          const timer=setTimeout(()=>controller.abort(),timeoutMs);
          try{
            const response=await fetch(source,{cache:'no-store',signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
            if(!response.ok)throw Error('漢字辞書更新 HTTP '+response.status);
            const next=validate(await response.json());
            const serialized=JSON.stringify(next);
            // 通信・JSON・形式検査を全て通過した場合だけ一括で入れ替える。
            try {
              if(global.localStorage.getItem(cacheKey)!==serialized)global.localStorage.setItem(cacheKey,serialized);
            } catch(e) { /* 保存容量等の制限時も今回の正常な辞書は利用する。 */ }
            current=next;
          }catch(e){ /* 前回の正常な辞書を保持する。 */ }
          finally{clearTimeout(timer);}
        })();
        try{await pending;}finally{pending=null;}
      }
    }
    if(!current)throw Error('熊崎式画数辞書を読み込めません。');
    return current;
  }
  function check(){get(true).catch(()=>{});}
  global.OmifudaKanjiDictionary=Object.freeze({get:get});
  global.addEventListener('online',check);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check();});
  // 起動時の更新確認。既存の画面描画を止めない。
  get().catch(()=>{});
})(window);
