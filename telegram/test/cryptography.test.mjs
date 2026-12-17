import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { registerHooks } from 'node:module';
import createStore from '../learnLearningStore.cjs';
import createRoutes from '../learnLearning.cjs';

const path = '/cryptography';
const origin = 'https://learn.aziral.com';
const initial = {userId:1,revision:0,progress:{done:[],answers:{}}};
const first = {userId:1,revision:0,progress:{done:['cia'],answers:{'cia-0':1},unit:'test-basics'}};

function fixture(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE users(id INTEGER PRIMARY KEY,name TEXT,role TEXT,banned INTEGER,telegram_id TEXT);
    CREATE TABLE quiz_attempts(user_id INTEGER,quiz_id INTEGER,xp_earned INTEGER);
    INSERT INTO users VALUES (1,'First','user',0,'111'),(2,'Other','admin',0,'222'),(3,'Blocked','user',1,'333');
  `);
  const {handle} = createStore({db});
  return {db,handle};
}

test('crypto progress belongs to the signed-in user, not a requested id or Telegram bridge', t => {
  const {db,handle} = fixture(t);
  assert.deepEqual(handle(1,'GET',path),initial);
  assert.deepEqual(handle(1,'PUT',path,first),{...first,revision:1});
  assert.deepEqual(handle(2,'GET',path,{userId:1}),{...initial,userId:2});
  assert.throws(() => handle(2,'PUT',path,first),{status:403});
  assert.throws(() => handle(3,'GET',path),{status:403});
  assert.throws(() => handle(404,'GET',path),{status:401});
  for (const method of ['GET','PUT']) {
    assert.throws(() => handle(1,method,path,first,true),{status:404});
  }
  assert.throws(() => handle(1,'POST',path,first),{status:404});
  db.exec('DELETE FROM users WHERE id=1');
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM learn_crypto_progress').get().n,0);
});

test('stale laptop or phone saves do not overwrite a newer snapshot', t => {
  const {db,handle} = fixture(t);
  const phone = createStore({db});
  assert.throws(() => handle(1,'PUT',path,{...first,revision:1}),{status:409});
  const saved = handle(1,'PUT',path,first);
  assert.throws(() => phone.handle(1,'PUT',path,initial),{status:409});
  assert.deepEqual(phone.handle(1,'GET',path),saved);
  const change = {...saved,progress:{done:['cia','keys'],answers:{'cia-0':2},unit:'review'}};
  assert.deepEqual(phone.handle(1,'PUT',path,change),{...change,revision:2});
  assert.throws(() => handle(1,'PUT',path,saved),{status:409});
  assert.deepEqual(handle(1,'GET',path),{...change,revision:2});
  const reset = {...initial,revision:2};
  assert.deepEqual(handle(1,'PUT',path,reset),{...reset,revision:3});
  assert.deepEqual(phone.handle(1,'GET',path),{...initial,revision:3});
});

test('crypto progress rejects invalid, oversized and unknown fields without writing', t => {
  const {handle} = fixture(t);
  const invalid = value => assert.throws(() => handle(1,'PUT',path,value),{status:400});
  invalid(null);
  invalid({revision:0,progress:initial.progress});
  invalid({...initial,other:1});
  for (const revision of [-1,0.5,null,'1',Number.MAX_SAFE_INTEGER]) invalid({...first,revision});
  for (const progress of [null,[],{},{done:[]},{answers:{}}]) invalid({...initial,progress});
  for (const patch of [
    {done:'cia'}, {done:['cia','cia']}, {done:['other']}, {done:Array(1000).fill('auth')},
    {unit:null}, {unit:'other'}, {unit:'a'.repeat(50000)}, {xp:10000},
    {answers:null}, {answers:[]}, {answers:{'auth-2':1}}, {answers:{'cia-3':0}},
    {answers:JSON.parse('{"__proto__":0}')}, {answers:{constructor:2}},
    ...[-1,3,0.1,true,'1',null,[],{}].map(n => ({answers:{'cia-0':n}})),
  ]) invalid({...first,progress:{...first.progress,...patch}});
  assert.deepEqual(handle(1,'GET',path),initial);
});

test('browser routes require sign-in and a valid write origin, and are never cached', t => {
  const {db} = fixture(t);
  const route = createRoutes({db,jwtAuth(req,res,next) {
    if (!req.user) {res.statusCode=401;return res.end();}
    return next();
  }});
  function request(method,user,headers={}) {
    const res = {statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v;},end(data){if(data)this.body=JSON.parse(data);}};
    route({method,user,url:path,headers,body:first},res);
    return res;
  }
  const user = {id:1};
  assert.equal(request('GET').statusCode,401);
  assert.equal(request('PUT',null,{origin}).statusCode,401);
  assert.equal(request('PUT',user).statusCode,403);
  assert.equal(request('PUT',user,{origin:'https://example.org'}).statusCode,403);
  assert.equal(request('PUT',user,{origin}).statusCode,200);
  const read = request('GET',user);
  assert.equal(read.headers['Cache-Control'],'private, no-store');
  assert.deepEqual(read.body,{...first,revision:1});
});

test('crypto progress accepts all live lesson, quiz and answer ids', async t => {
  const {handle} = fixture(t);
  // Resolve Vite's extensionless local imports only for the course entry.
  const entry = new URL('../../src/learning/cryptography/course.ts',import.meta.url).href;
  const hooks = registerHooks({
    resolve(specifier,context,next) {
      if (context.parentURL===entry && /^\.\/[^.]+$/.test(specifier)) return next(specifier+'.ts',context);
      return next(specifier,context);
    },
  });
  t.after(() => hooks.deregister());
  const {lessons,questions,blocks} = await import(entry);
  const done = lessons.map(l => l.id);
  const answers = Object.fromEntries(questions.map(q => [q.key,q.options.length-1]));
  let revision = 0;
  for (const unit of [...done,...blocks.map(b => b.id),'review']) {
    const progress = {done,answers,unit};
    const saved = handle(1,'PUT',path,{userId:1,revision,progress});
    assert.deepEqual(saved,{userId:1,revision:++revision,progress});
  }
});
