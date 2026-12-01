/* Browser-only Mealie API adapter. Nothing is sent to a Mealie server. */
(() => {
  'use strict';
  const {records,categories,groupId,householdId,userId}=window.FamilyCatalogData;
  const key='family-pasta-v1';
  const group={id:groupId,name:'家庭厨房',slug:'family',preferences:{privateGroup:false},aiProviderSettings:{aiEnabled:false}};
  const household={id:householdId,name:'家庭',slug:'family',groupId,preferences:{privateHousehold:false}};
  const user={id:userId,username:'家庭访客',fullName:'家庭访客',email:'',group:group.name,groupId,groupSlug:'family',household:household.name,householdId,householdSlug:'family',admin:false,canInvite:false,canManage:false,canOrganize:false,canManageHousehold:false,cacheKey:'public-catalog',tokens:[],preferences:{}};
  const about={version:'v3.28.0',defaultGroupSlug:'family',defaultHouseholdSlug:'family',production:true,isDemo:false,allowSignup:false,enableOpenai:false,oidcEnabled:false,baseUrl:location.origin};
  const theme={lightPrimary:'#1f4b3c',lightAccent:'#3e6656',lightSecondary:'#b8783a',lightInfo:'#1f4b3c'};
  const get=()=>{try{return JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{return {}}};
  const put=s=>{try{localStorage.setItem(key,JSON.stringify(s))}catch{}};
  const find=v=>records.find(r=>r.id===v||r.slug===v);
  const decorate=(r,s)=>({...r,rating:s.ratings?.[r.legacyId]??null,lastMade:s.made?.[r.legacyId]??null});
  const queryFrom=(u,p={})=>Object.assign(Object.fromEntries(u.searchParams),p||{});
  function page(items,q={}){
    const n=Math.max(1,Number(q.page)||1),size=Number(q.perPage??q.per_page??50);
    const pages=size>0?Math.max(1,Math.ceil(items.length/size)):1;
    return {page:n,perPage:size,total:items.length,totalPages:pages,items:size>0?items.slice((n-1)*size,n*size):items,next:n<pages?String(n+1):null,previous:n>1?String(n-1):null};
  }
  function list(q,s){
    const search=String(q.search||'').trim().toLowerCase();
    const terms=(search.match(/"[^"]+"|'[^']+'|[^\s,，、]+/g)||[]).map(term=>term.replace(/^["']|["']$/g,''));
    const matches=(values,queries=terms)=>queries.some(term=>values.some(value=>String(value??'').toLowerCase().includes(term)));
    const rank=r=>{
      if(!search)return 0;
      if(matches([r.name],[search]))return 4;
      if(matches([r.name]))return 3;
      if(matches(r.recipeIngredient.flatMap(i=>[i.food?.name,i.note,i.originalText,i.display])))return 2;
      if(matches([r.description,...r.recipeInstructions.flatMap(i=>[i.title,i.summary,i.text]),...r.notes.flatMap(n=>[n.title,n.text])]))return 1;
      return 0;
    };
    const cat=[q.categories??q['categories[]']??[]].flat();
    const filter=String(q.queryFilter||q.query_filter||'');
    const restrict=filter.includes('id IN')||filter.includes('00000000-0000-0000-0000-000000000000');
    let result=records.filter(r=>!(s.archived||[]).includes(r.legacyId)
      &&(!search||rank(r)>0)
      &&(!cat.length||r.recipeCategory.some(c=>cat.includes(c.id)))
      &&(!restrict||filter.includes(r.id))
      &&(!filter.includes('lastMade >')||!!s.made?.[r.legacyId])
      &&(!filter.includes('lastMade <=')||!s.made?.[r.legacyId])).map(r=>decorate(r,s));
    if(q.orderBy==='random') {
      let seed=String(q.paginationSeed||q.searchSeed||Date.now());
      const order=x=>Array.from(seed+x.id).reduce((h,c)=>Math.imul(31,h)+c.charCodeAt(0)|0,0);
      result.sort((a,b)=>order(a)-order(b));
    } else if(q.orderBy==='name') result.sort((a,b)=>a.name.localeCompare(b.name,'zh-CN')*(q.orderDirection==='desc'?-1:1));
    else if(q.orderBy==='created_at'||q.orderBy==='date_added'||q.orderBy==='updated_at') {
      const field=q.orderBy==='updated_at'?'updatedAt':'createdAt';
      result.sort((a,b)=>String(a[field]||a.dateAdded||'').localeCompare(String(b[field]||b.dateAdded||''))*(q.orderDirection==='asc'?1:-1));
    } else if(q.orderBy==='rating')result.sort((a,b)=>((b.rating||0)-(a.rating||0))*(q.orderDirection==='asc'?-1:1));
    if(q.orderBy==='last_made')result.sort((a,b)=>String(a.lastMade||'').localeCompare(String(b.lastMade||''))*(q.orderDirection==='asc'?1:-1));
    if(search&&q.orderBy!=='random')result.sort((a,b)=>rank(b)-rank(a));
    return page(result,q);
  }
  function answer(u,method='GET',body=null,params){
    const path=u.pathname.replace(/\/$/,'');
    const q=queryFrom(u,params),s=get();
    if(path==='/api/app/about/theme')return theme;
    if(path==='/api/app/about/startup-info')return {isDemo:false,isFirstLogin:false};
    if(path==='/api/app/about')return about;
    if(path==='/api/users/self')return user;
    if(path==='/api/groups/self'||path==='/api/groups/self/preferences')return path.endsWith('preferences')?group.preferences:group;
    if(path.startsWith('/api/households/')&&!path.includes('/recipes')&&!path.includes('/preferences'))return household;
    if(path.endsWith('/preferences'))return {};
    if(path==='/api/users/self/ratings'||path.endsWith('/favorites')){
      const ratings=records.filter(r=>s.ratings?.[r.legacyId]!=null||(s.favorites||[]).includes(r.legacyId)).map(r=>({recipeId:r.id,userId,rating:s.ratings?.[r.legacyId]??null,isFavorite:(s.favorites||[]).includes(r.legacyId)}));
      return {ratings,items:ratings};
    }
    const rating=path.match(/^\/api\/users\/[^/]+\/(ratings|favorites)\/([^/]+)$/);
    if(rating&&method!=='GET'){
      const r=find(decodeURIComponent(rating[2]));if(!r)return {};
      if(body?.rating!=null){s.ratings??={};s.ratings[r.legacyId]=body.rating;}
      const set=new Set(s.favorites||[]);
      const favorite=rating[1]==='favorites'?method!=='DELETE':body?.isFavorite;
      if(typeof favorite==='boolean')favorite?set.add(r.legacyId):set.delete(r.legacyId);
      s.favorites=[...set];put(s);
      return {recipeId:r.id,userId,rating:s.ratings?.[r.legacyId]??null,isFavorite:set.has(r.legacyId)};
    }
    if(path.includes('/timeline')||path.includes('/shopping/lists')||path.includes('/shopping/items')||path.endsWith('/cookbooks'))return page([],q);
    if(path.includes('/organizers/categories'))return page(categories,q);
    if(path.includes('/organizers/')||path.includes('/foods')||path.includes('/units'))return page([],q);
    if(path.endsWith('/recipes')&&method==='GET')return list(q,s);
    const recipe=path.match(/\/recipes\/([^/]+)(?:\/(last-made|rating))?$/);
    if(recipe){
      const r=find(decodeURIComponent(recipe[1]));
      if(r&&method==='GET')return decorate(r,s);
      if(r&&recipe[2]==='last-made'){s.made??={};s.made[r.legacyId]=body?.lastMade||new Date().toISOString();put(s);return decorate(r,s);}
    }
    if(path.endsWith('/settings'))return {};
    return method==='GET'?page([],q):{};
  }
  function api(url){try{const u=new URL(url,location.href);return u.origin===location.origin&&u.pathname.startsWith('/api/')&&!u.pathname.startsWith('/api/media/')?u:null}catch{return null}}
  const xhr=XMLHttpRequest.prototype,open=xhr.open,send=xhr.send,header=xhr.setRequestHeader;
  const data=new WeakMap();
  xhr.open=function(method,url,...rest){
    const u=api(url);
    if(!u){data.delete(this);return open.call(this,method,url,...rest);}
    data.set(this,{u,method:String(method).toUpperCase(),rest});
    // Axios configures this normally opened request, but it is never sent to the network.
    return open.call(this,'GET',location.href,...rest);
  };
  xhr.setRequestHeader=function(...args){if(!data.has(this))return header.apply(this,args);};
  xhr.send=function(body){
    const d=data.get(this);if(!d)return send.apply(this,arguments);
    const type=this.responseType,credentials=this.withCredentials,timeout=this.timeout;
    let value;try{value=typeof body==='string'?JSON.parse(body):null}catch{}
    const result=answer(d.u,d.method,value);
    const blob=URL.createObjectURL(new Blob([JSON.stringify(result)],{type:'application/json'}));
    open.call(this,'GET',blob,...d.rest);
    this.responseType=type;this.withCredentials=credentials;this.timeout=timeout;
    this.addEventListener('loadend',()=>URL.revokeObjectURL(blob),{once:true});
    return send.call(this,null);
  };
  const fetchRemote=window.fetch.bind(window);
  window.fetch=(input,init)=>{
    const u=api(input instanceof Request?input.url:input);
    return u?Promise.resolve(Response.json(answer(u,init?.method||'GET'))):fetchRemote(input,init);
  };
  // A local session marker selects the native household UI; it is never a credential.
  document.cookie='mealie.access_token=public-catalog; Path=/; SameSite=Lax';
  document.cookie='i18n_redirected=zh-CN; Path=/; SameSite=Lax';
  if(location.pathname==='/')history.replaceState(null,'','/g/family'+location.search+location.hash);
  document.addEventListener('click',e=>{
    const a=e.target.closest?.('a[href]');
    if(a&&new URL(a.href).origin===location.origin&&/^\/shopping-lists(?:\/|$)/.test(a.pathname)){
      e.preventDefault();e.stopImmediatePropagation();location.href='/shopping-lists/';
    }
  },true);
})();
