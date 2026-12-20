import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';

test('GitHub device login, scoped paginated repositories, file access and logout',async t=>{
  process.env.GITHUB_CLIENT_ID='fixture';
  const {default:app}=await import('../server/server.mjs');
  const server=app.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>server.close());
  const base='http://127.0.0.1:'+server.address().port+'/auth/';
  const client=globalThis.fetch;
  const post=(path,id='',origin='http://127.0.0.1:8190')=>client(base+path,{method:'POST',headers:{Authorization:id,Origin:origin,'X-Redbox':'1'}});
  let polls=0;
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    const path=new URL(url).pathname;
    if(path==='/login/device/code')return Response.json({user_code:'ABCD',device_code:'secret',interval:.001,expires_in:60});
    if(path==='/login/oauth/access_token')return Response.json(polls++?{access_token:'test-token'}:{error:'authorization_pending'});
    assert.equal(opts.headers.Authorization,'Bearer test-token');
    if(path==='/user')return Response.json({login:'test'});
    if(path==='/user/installations')return Response.json({total_count:1,installations:[{id:123}]});
    if(path==='/user/installations/123/repositories'){
      const id=Number(new URL(url).searchParams.get('page'));
      return Response.json({total_count:2,repositories:[{id,full_name:'owner/repo'+id,private:id===1,updated_at:'2026-01-01',default_branch:'trunk'}]});
    }
    if(path==='/repos/owner/repo1/contents')return Response.json([{name:'README',type:'file',path:'README'}]);
    if(path==='/repos/owner/repo2/contents')return new Response(null,{status:404});
    if(path==='/repos/owner/repo2')return Response.json({default_branch:'trunk'});
    if(path==='/repos/owner/repo2/git/trees/trunk')return Response.json({tree:[{path:'src',type:'tree'}]});
    if(path==='/repos/owner/repo1/contents/README')return Response.json({encoding:'base64',content:'SGVsbG8=',size:5});
    throw new Error('Unexpected GitHub path '+path);
  });
  assert.equal((await post('start','','https://untrusted.invalid')).status,403);
  assert.equal((await post('repos')).status,401);
  const flow=await (await post('start')).json();
  assert.equal(flow.code,'ABCD');
  assert.ok(!JSON.stringify(flow).includes('secret'));
  const poll=async()=>{await new Promise(resolve=>setTimeout(resolve,10));return (await post('poll',flow.id)).json();};
  assert.ok((await poll()).interval);
  const user=await poll();
  assert.equal(user.login,'test');
  assert.ok(!JSON.stringify(user).includes('test-token'));
  const {repos}=await (await post('repos',user.session)).json();
  assert.equal(repos.length,2);
  assert.equal((await (await post('files?repo=owner/repo2',user.session)).json()).files[0].type,'dir');
  assert.equal(repos[0].visibility,'private');
  assert.equal(repos[1].branch,'trunk');
  assert.equal((await post('files?repo=other/secret',user.session)).status,403);
  assert.equal((await post('files?repo=owner/repo1&path=../secret',user.session)).status,400);
  assert.equal((await (await post('files?repo=owner/repo1',user.session)).json()).files[0].name,'README');
  assert.equal((await (await post('files?repo=owner/repo1&path=README',user.session)).json()).content,'Hello');
  await post('logout',user.session);
  assert.equal((await post('repos',user.session)).status,401);
});
