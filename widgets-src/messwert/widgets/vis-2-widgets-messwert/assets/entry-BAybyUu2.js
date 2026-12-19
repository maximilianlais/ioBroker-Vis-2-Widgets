const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./helpers-CXa13eD0.js","./utils-B0-KJLDo.js","./pendingShares-TN_X4Xdo.js","./vite-preload-helper-DVTsklIy.js"])))=>i.map(i=>d[i]);
import{t as e}from"./vite-preload-helper-DVTsklIy.js";var t=`__mf_module_cache__`;globalThis[t]||={share:{},remote:{}},globalThis[t].share||={},globalThis[t].remote||={};var n=globalThis[t];for(let e of Object.keys(n.share))if(e.startsWith(`default:`)){let t=e.slice(8);n.share[t]===void 0&&(n.share[t]=n.share[e])}else if(!e.includes(`:`)){let t=`default:`+e;n.share[t]===void 0&&(n.share[t]=n.share[e])}(async()=>{let t=await e(()=>import(`./hostInit-CQH305p5.js`),__vite__mapDeps([0,1]),import.meta.url);await t.__tla;let{initHost:r}=t;await r();let i=await e(()=>import(`./pendingShares-TN_X4Xdo.js`),__vite__mapDeps([2,3]),import.meta.url).catch(()=>void 0);i&&typeof i.preloadPendingShares==`function`&&await i.preloadPendingShares(),n.pendingShareLoads&&await Promise.all(n.pendingShareLoads);let a=globalThis.__mf_module_cache_react_server__;a!=null&&a.pendingShareLoads&&await Promise.all(a.pendingShareLoads)})().then(()=>e(()=>import(`./entry-BvRk9kiK.js`),[],import.meta.url));
if (typeof document !== 'undefined' && document.head) {
  try {
    for (const __mfWarmupPath of ["./entry-BvRk9kiK.js","./pendingShares-TN_X4Xdo.js","./_virtual_mf-localSharedImportMap___mfe_internal__vis2Messwert__mf_owner__1-B9mbPksZ.js","./hostInit-CQH305p5.js","../customWidgets.js","./vite-preload-helper-DVTsklIy.js","./dist-DJhqlUal.js","./helpers-CXa13eD0.js","./utils-B0-KJLDo.js"]) {
      const __mfWarmupLink = document.createElement('link');
      __mfWarmupLink.rel = 'modulepreload';
      __mfWarmupLink.crossOrigin = '';
      __mfWarmupLink.href = new URL(__mfWarmupPath, import.meta.url).href;
      document.head.appendChild(__mfWarmupLink);
    }
  } catch (__mfWarmupError) {}
}
