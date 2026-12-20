self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil((async()=>{
 const tabs=await clients.matchAll({type:'window',includeUncontrolled:true});
 const tab=tabs.find(t=>t.url===event.notification.data.url);
 if(tab){await tab.focus();tab.postMessage({redboxCall:event.notification.data.id});return;}
 return clients.openWindow('/');
 })());
});
