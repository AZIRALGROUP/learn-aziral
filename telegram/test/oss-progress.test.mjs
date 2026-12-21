import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { registerHooks } from 'node:module';
import createStore from '../learnLearningStore.cjs';
import createRoutes from '../learnLearning.cjs';

const path = '/oss';
const origin = 'https://learn.aziral.com';
const initial = {userId:1,revision:0,progress:{done:[],answers:{},cards:{},runs:{}}};
const first = {
  userId:1,revision:0,progress:{
    done:['actors'],
    answers:{'actors-0':2},
    cards:{actors:{due:1797500000000,level:2}},
    runs:{'quiz-actors':{keys:['actors-2','actors-0','actors-1'],picks:[0,2]}},
    last:'quiz-actors',
  },
};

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

test('OSS belongs to the authenticated account and is distinct from cryptography', t => {
  const {db,handle} = fixture(t);
  const crypto = {userId:1,revision:0,progress:{done:['keys'],answers:{'keys-0':0}}};
  handle(1,'PUT','/cryptography',crypto);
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
  assert.deepEqual(handle(1,'GET','/cryptography'),{...crypto,revision:1});
  db.exec('DELETE FROM users WHERE id=1');
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM learn_oss_progress').get().n,0);
});

test('phone resumes a shuffled partial attempt and a stale laptop cannot overwrite it', t => {
  const {db,handle} = fixture(t);
  const phone = createStore({db});
  assert.throws(() => phone.handle(1,'PUT',path,{...first,revision:1}),{status:409});
  const saved = handle(1,'PUT',path,first);
  assert.throws(() => phone.handle(1,'PUT',path,initial),{status:409});
  assert.deepEqual(phone.handle(1,'GET',path),saved);
  const progress = {...saved.progress, last:'oral', done:['actors','cia']};
  progress.runs = {'quiz-actors':{...progress.runs['quiz-actors'],picks:[0,2,1]}};
  progress.cards = {...progress.cards,cia:{due:1797600000000,level:0}};
  const change = {...saved,progress};
  assert.deepEqual(phone.handle(1,'PUT',path,change),{...change,revision:2});
  assert.throws(() => handle(1,'PUT',path,saved),{status:409});
  assert.deepEqual(handle(1,'GET',path),{...change,revision:2});
});

test('OSS validates all nested fields, bounds and allowed keys without writing', t => {
  const {handle} = fixture(t);
  const invalid = value => assert.throws(() => handle(1,'PUT',path,value),{status:400});
  for (const value of [null,[],{}, {...first,other:1},{...first,progress:null}]) invalid(value);
  for (const revision of [-1,0.5,null,'1',Number.MAX_SAFE_INTEGER]) invalid({...first,revision});
  for (const patch of [
    {done:'cia'}, {done:['actors','actors']}, {done:['keys']}, {done:Array(1000).fill('actors')},
    {last:null}, {last:'test-basics'}, {last:'a'.repeat(50000)}, {xp:10000},
    {answers:[]},{answers:null},{answers:{'actors-3':0}}, {answers:{'keys-0':0}},
    {answers:JSON.parse('{"__proto__":0}')}, {answers:{constructor:2}},
    {answers:{'exam-20':1}}, {answers:{'exam-0':4}},
    ...[-1,3,0.1,true,'1',null,[],{}].map(n => ({answers:{'actors-0':n}})),
    {cards:null}, {cards:[]}, {cards:{keys:{due:0,level:0}}},
    {cards:JSON.parse('{"__proto__":{"due":0,"level":0}}')},
    ...[-1,0.5,'0',null,8.64e15+1].map(due => ({cards:{actors:{due,level:0}}})),
    ...[-1,0.5,'1',null,6].map(level => ({cards:{actors:{due:0,level}}})),
    {cards:{actors:{due:0,level:0,extra:1}}}, {cards:{actors:{due:0}}},
    {runs:[]}, {runs:null}, {runs:{review:{keys:['actors-0'],picks:[0]}}},
    {runs:{constructor:{keys:[],picks:[]}}}, {runs:JSON.parse('{"__proto__":{"keys":[],"picks":[]}}')},
    ...[
      null,[],{}, {keys:['actors-0'],picks:[]},
      {keys:['actors-0','actors-1','actors-1'],picks:[]},
      {keys:['actors-0','actors-1','data-0'],picks:[]},
      {keys:['actors-0','actors-1','actors-2'],picks:[0,1,2,0]},
      {keys:['actors-0','actors-1','actors-2'],picks:[3]},
      {keys:['actors-0','actors-1','actors-2'],picks:[null]},
      {keys:['actors-0','actors-1','actors-2'],picks:[],extra:1},
    ].map(run => ({runs:{'quiz-actors':run}})),
  ]) invalid({...first,progress:{...first.progress,...patch}});
  for (const field of ['done','answers','cards','runs']) {
    const progress = {...first.progress};
    delete progress[field];
    invalid({...first,progress});
  }
  assert.deepEqual(handle(1,'GET',path),initial);
});

test('OSS seeds from legacy cases without changing the old account data', t => {
  const {db,handle} = fixture(t);
  const legacy = {
    done:['cia','oss-risk','oss-malware'],
    answers:{'oss-risk-0':1,'oss-risk-1':0,'oss-malware-0':2,'oss-malware-1':1,'cia-0':2},
    unit:'oss-malware',
  };
  handle(1,'PUT','/cryptography',{userId:1,revision:0,progress:legacy});
  const progress = {
    done:['oss-risk','oss-malware'],
    answers:{'oss-risk-0':0,'oss-risk-1':1,'oss-malware-0':2,'oss-malware-1':0},
    cards:{},runs:{},last:'oss-malware',
  };
  assert.deepEqual(handle(1,'GET',path),{...initial,progress});
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM learn_oss_progress').get().n,0);
  assert.deepEqual(handle(2,'GET',path),{...initial,userId:2});
  const newProgress = {...progress,answers:{...progress.answers,'oss-risk-1':0},last:'oral'};
  handle(1,'PUT',path,{...initial,progress:newProgress});
  assert.deepEqual(handle(1,'GET','/cryptography'),{userId:1,revision:1,progress:legacy});
  assert.deepEqual(handle(1,'GET',path),{userId:1,revision:1,progress:newProgress});
});

test('OSS browser route requires sign-in and validates write origins', t => {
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

test('all live OSS lessons, test permutations, questions and legacy conversions match the server', async t => {
  const {handle} = fixture(t);
  const entry = new URL('../../src/learning/oss/course.ts',import.meta.url).href;
  const hooks = registerHooks({
    resolve(specifier,context,next) {
      if (context.parentURL===entry && /^\.{1,2}\/[^.]+$/.test(specifier)) return next(specifier+'.ts',context);
      return next(specifier,context);
    },
  });
  t.after(() => hooks.deregister());
  const {topics,bank,lookup,sections,testKeys} = await import(entry);
  const {oss} = await import(new URL('../../src/learning/oss/cases.ts',import.meta.url).href);
  const done = topics.map(t => t.id);
  const units = [...done.map(id => 'quiz-'+id),...sections.map(s=>s.id),'exam'];
  const answers = Object.fromEntries(bank.map(q => [q.key,q.options.length-1]));
  const cards = Object.fromEntries(done.map(id => [id,{due:1797500000000,level:5}]));
  const runs = Object.fromEntries(units.map(unit => {
    const keys = [...testKeys(unit)].reverse();
    return [unit,{keys,picks:keys.map(key => lookup.get(key).options.length-1)}];
  }));
  const progress = {done,answers,cards,runs};
  let revision = 0;
  for (const last of [...done,...units,'review','oral']) {
    const p = {...progress,last};
    const saved = handle(1,'PUT',path,{userId:1,revision,progress:p});
    assert.deepEqual(saved,{userId:1,revision:++revision,progress:p});
  }
  for (const q of bank) {
    assert.throws(() => handle(1,'PUT',path,{
      userId:1,revision,progress:{...progress,answers:{[q.key]:q.options.length}},
    }),{status:400});
  }
  let cryptoRevision = 0;
  for (const pick of [0,1,2]) {
    const oldAnswers = {};
    const converted = {};
    for (const lesson of oss) lesson.questions.forEach((q,i) => {
      const key = lesson.id+'-'+i;
      oldAnswers[key] = pick;
      converted[key] = lookup.get(key).options.indexOf(q.options[pick]);
    });
    handle(2,'PUT','/cryptography',{
      userId:2,revision:cryptoRevision++,progress:{done:oss.map(l=>l.id),answers:oldAnswers},
    });
    assert.deepEqual(handle(2,'GET',path).progress.answers,converted);
    assert.equal(handle(2,'GET',path).revision,0);
  }
});
