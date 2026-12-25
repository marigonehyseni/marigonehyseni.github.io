// Personal data: saved in this browser at once, and in the viewer's private cloud space when signed in.
const Store=(()=>{
  const KEY='kupola-v1';
  let s={items:{},gone:{},dirty:{},lang:'en'}, col=null, db=null;
  try{ s=Object.assign(s,JSON.parse(localStorage.getItem(KEY)||'{}')) }catch{}
  const keep=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(s)) }catch{} };
  const chain={};
  const push=id=>{ if(!col) return;
    chain[id]=(chain[id]||Promise.resolve()).then(async()=>{
      if(s.gone[id]){ await col.doc(id).delete(); delete s.gone[id] }
      else if(s.items[id]&&s.dirty[id]){ await col.doc(id).set(JSON.parse(JSON.stringify(s.items[id]))); delete s.dirty[id] }
      keep();
    }).catch(()=>{}) };
  return {
    get lang(){return s.lang}, set lang(v){s.lang=v;keep()},
    get synced(){return !!col}, get db(){return db},
    all:k=>Object.values(s.items).filter(i=>i.kind===k).sort((a,b)=>b.at-a.at),
    get:id=>s.items[id],
    put(it){ it.id=it.id||'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6); it.at=it.at||Date.now(); s.items[it.id]=it; delete s.gone[it.id]; s.dirty[it.id]=1; keep(); push(it.id); return it },
    del(id){ const o=s.items[id]; delete s.items[id]; delete s.dirty[id]; s.gone[id]=1; keep(); push(id); return o },
    clear(){ Object.keys(s.items).forEach(id=>this.del(id)) },
    async connect(done){
      if(!window.claude?.use) return;
      try{
        const [d,u]=await Promise.all([claude.use('db'),claude.use('user')]);
        db=d; const id=d&&u&&await u.id(); if(!id){ done(); return }
        const c=d.collection('data/users/'+id);
        c.onSnapshot(snap=>{
          if(snap.metadata?.fromCache) return;
          const seen={};
          snap.docs.forEach(x=>{ const v=x.data(); if(!v||!v.kind) return; seen[x.id]=1; if(!s.gone[x.id]&&!s.dirty[x.id]) s.items[x.id]=JSON.parse(JSON.stringify(v)) });
          Object.keys(s.items).forEach(i=>{ if(!seen[i]&&!s.dirty[i]) delete s.items[i] });
          const first=!col; col=c; keep();
          if(first) [...Object.keys(s.gone),...Object.keys(s.dirty)].forEach(push);
          done();
        },()=>{});
      }catch{}
    }
  };
})();
