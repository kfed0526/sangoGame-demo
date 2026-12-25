const shell=["index.html","app.webmanifest","art/login.png","art/city-panorama.png","art/court-hall.png","art/travel-mountain.png","art/ambition-dojo.png","art/ambition-academy.png","art/ambition-inn.png","art/palace-jade.png","art/palace-lotus.png","art/palace-beauty-garden.png","art/palace-zhenji.png","art/palace-caiwenji.png","art/palace-prince-warrior.png","art/palace-prince-strategist.png","art/palace-prince.png","art/palace-princess-warrior.png","art/palace-princess-strategist.png","art/palace-princess-court.png","art/city-atlas.png","art/palace-lord-walk.png","art/hulao.png","art/travel-clouds.png","art/generals-atlas.png","art/generals-purple.png","art/generals-gold.png","art/general-lu-bu.png","art/generals-reinforcements.png","art/favicon.svg","art/app-180.png","style.css","forge.css","generals.css","travel-scenes.css","palace.css","login.css","duel.css","mobile.css","handheld.css","reign.css","guide.css","imperial.css","ambition.css","ambition-service.js","ambition-path.js","ambition-family.js","ambition-model.js","ambition.js","install.js","cloud.js","login.js","vendor/phaser.min.js","campaign-model.js","city-model.js","troops-model.js","world-model.js","bonds-model.js","combat.js","gear-model.js","refinement.js","research-model.js","mission-model.js","palace-model.js","court-model.js","reign-model.js","chronicles-model.js","nation-model.js","nobility-model.js","expedition-model.js","travel-model.js","imperial-model.js","generals-model.js","guide.js","game.js","generals.js","campaign.js","gear.js","navigation.js","mobile.js","forge.js","city-map.js","town-life.js","city.js","palace-map.js","palace.js","troops.js","world.js","shop.js","settings.js","backup.js","reign.js","research.js","missions.js","travel-scenes.js","travel.js","vendor/three.min.js","vendor/horse-gltf.js","duel-model.js","duel-motion.js","duel-horse.js","duel-riders.js","duel-scene.js","duel.js","imperial.js","art/cutlass.png"];
// build-pages.cjs prepends the list of public shell files.
const cacheName='sango-demo:'+self.registration.scope+':1';
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(shell)));
});
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
  const file=url.pathname.slice(new URL(self.registration.scope).pathname.length);
  const home=file===''||file==='index.html';
  if(!home&&!shell.includes(file)&&!/^art\/[\w-]+\.(png|svg|glb|js)$/.test(file))return;
  const key=home?'index.html':file;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    let response;
    try{response=await fetch(request);}
    catch{
      return (await cache.match(key))||Response.error();
    }
    if(response.status===200&&response.type==='basic'&&!response.redirected){
      try{await cache.put(key,response.clone());}catch{/* Storage quota cannot block play. */}
    }
    return response;
  })());
});
