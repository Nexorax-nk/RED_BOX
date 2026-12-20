import test from 'node:test';
import assert from 'node:assert/strict';
import {merge,delta,ignore} from '../server/sync.mjs';
test('shell edits preserve prior changes and produce deletions, additions and reversions',async()=>{
 const initial=[{path:'a',original:'1',content:'2',mode:'100644'}];
 const base=new Map([['a','2'],['b','3']]);
 const result=await merge({files:[{path:'a'},{path:'b'}]},initial,delta(base,new Map([['a','1'],['c','4']])),()=>{},async()=>'3');
 assert.deepEqual(result.map(c=>[c.path,c.content,c.deleted]),[['c','4',false],['b','',true]]);
 assert.ok(ignore('src/.env.local')&&ignore('node_modules/x'));
});
