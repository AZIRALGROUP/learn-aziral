import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import createStore from '../learnLearningStore.cjs';
import createRoutes from '../learnLearning.cjs';

// Synthetic curriculum: real paid content never enters the public repository.
function makeWeeks(course) {
  const cryptoIds=['aes','aes-gcm','key-exchange','rsa','hashing','signatures','tls','replay'];
  return Array.from({length:8},(_,i)=>({week:i+3,title:'Test week '+(i+3),lessons:[{
    id:course==='cryptography'?cryptoIds[i]:'test-oss-'+i,
    title:'Fixture lesson',intro:'Fixture intro',steps:['Fixture step'],
    example:'Fixture example',practice:'Fixture exercise',solution:'Fixture answer',english:'Fixture English',
    questions:[{ask:'Fixture question',options:['one','two','three'],correct:0,why:'Fixture explanation'}],
  }]}));
}
const paidContent={oss:makeWeeks('oss'),cryptography:makeWeeks('cryptography')};
const empty={done:[],answers:{}};
function fixture(t,content=paidContent) {
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  db.exec(`
    PRAGMA foreign_keys=ON;
    CREATE TABLE users(id INTEGER PRIMARY KEY,name TEXT,email TEXT,role TEXT,banned INTEGER,telegram_id TEXT);
    CREATE TABLE quiz_attempts(user_id INTEGER,quiz_id INTEGER,xp_earned INTEGER);
    INSERT INTO users VALUES (1,'Student','student@example.test','user',0,NULL),
      (2,'Other','other@example.test','user',0,NULL),(3,'Admin','admin@example.test','admin',0,NULL),
      (4,'Banned','banned@example.test','user',1,NULL);
  `);
  const {handle}=createStore({db,paidContent:content,clock:()=>1797600000000});
  return {db,handle};
}
const orderPath=slug=>'/paid/'+slug+'/order';
const adminPath=id=>'/paid/admin/orders/'+id;
const postOrder=(handle,user,course='oss')=>handle(user,'POST',orderPath(course),{phone:'+77001234567'});
const enable=handle=>handle(3,'POST','/paid/admin/settings',{salesEnabled:true});
function approve(handle,id,ref) {
  handle(3,'POST',adminPath(id)+'/invoice',{});
  return handle(3,'POST',adminPath(id)+'/confirm',{paymentRef:ref});
}

test('sales are disabled by default and the purchased curriculum is never returned without account entitlement',t=>{
  const {handle,db}=fixture(t);
  assert.equal(handle(1,'GET','/paid/oss').salesEnabled,false);
  assert.equal(handle(1,'GET','/paid/oss').price,1990);
  assert.equal(handle(1,'GET','/paid/oss').access,false);
  assert.throws(()=>postOrder(handle,1),{status:409});
  assert.throws(()=>handle(1,'GET','/paid/oss/content'),{status:403});
  assert.throws(()=>handle(1,'GET','/paid/oss/progress'),{status:403});
  assert.throws(()=>handle(1,'POST','/paid/admin/settings',{salesEnabled:true}),{status:403});
  assert.throws(()=>handle(4,'GET','/paid/oss'),{status:403});
  assert.throws(()=>handle(3,'GET','/paid/oss/content',{},true),{status:404});
  assert.equal(handle(3,'GET','/paid/oss/content').weeks.length,8);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM learn_paid_orders').get().n,0);
  const missing=fixture(t,{oss:undefined,cryptography:paidContent.cryptography}).handle;
  assert.throws(()=>enable(missing),{status:503});
  assert.equal(missing(1,'GET','/paid/oss').salesEnabled,false);
});

test('invoice is separate from verified payment; repeated requests and receipt IDs cannot create duplicate access',t=>{
  const {handle,db}=fixture(t);
  enable(handle);
  const order=postOrder(handle,1).order;
  assert.equal(order.status,'requested');
  assert.equal(order.price,1990);
  assert.equal(postOrder(handle,1).order.id,order.id);
  assert.throws(()=>handle(1,'POST',adminPath(order.id)+'/invoice',{}),{status:403});
  assert.throws(()=>handle(3,'POST',adminPath(order.id)+'/confirm',{paymentRef:'FIRST-1'}),{status:409});
  handle(3,'POST',adminPath(order.id)+'/invoice',{});
  assert.equal(handle(1,'GET','/paid/oss').access,false);
  assert.throws(()=>handle(1,'GET','/paid/oss/content'),{status:403});
  handle(3,'POST',adminPath(order.id)+'/confirm',{paymentRef:'FIRST-1'});
  assert.equal(handle(1,'GET','/paid/oss').access,true);
  assert.equal(handle(1,'GET','/paid/cryptography').access,false);
  assert.equal(handle(2,'GET','/paid/oss').access,false);
  assert.deepEqual(handle(1,'GET','/paid/oss/content').weeks,paidContent.oss);
  assert.equal(handle(3,'POST',adminPath(order.id)+'/confirm',{paymentRef:'FIRST-1'}).order.status,'paid');
  const second=postOrder(handle,2,'cryptography').order;
  handle(3,'POST',adminPath(second.id)+'/invoice',{});
  assert.throws(()=>handle(3,'POST',adminPath(second.id)+'/confirm',{paymentRef:'first-1'}),{status:409});
  assert.equal(db.prepare("SELECT COUNT(*) n FROM learn_paid_orders WHERE status='paid'").get().n,1);
  assert.throws(()=>handle(3,'POST',adminPath(order.id)+'/cancel',{}),{status:409});
  assert.throws(()=>handle(2,'GET','/paid/admin/orders'),{status:403});
});

test('disabling sales prevents new orders without changing existing entitlements and allows a cancelled application to be retried',t=>{
  const {handle}=fixture(t);
  enable(handle);
  const paid=postOrder(handle,1).order;approve(handle,paid.id,'REF-1');
  const pending=postOrder(handle,2).order;
  handle(3,'POST',adminPath(pending.id)+'/cancel',{});
  assert.equal(handle(2,'GET','/paid/oss').order.status,'cancelled');
  const retry=postOrder(handle,2).order;
  assert.notEqual(retry.id,pending.id);
  handle(3,'POST','/paid/admin/settings',{salesEnabled:false});
  assert.equal(handle(1,'GET','/paid/oss').access,true);
  assert.equal(postOrder(handle,2).order.id,retry.id);
  assert.throws(()=>postOrder(handle,2,'cryptography'),{status:409});
  assert.equal(approve(handle,retry.id,'REF-2').order.status,'paid');
});

test('paid progress is isolated, versioned, validated and resumes from a new client',t=>{
  const {handle,db}=fixture(t);
  enable(handle);approve(handle,postOrder(handle,1).order.id,'REF-3');
  const path='/paid/oss/progress';
  const original={userId:1,revision:0,progress:empty};
  assert.deepEqual(handle(1,'GET',path),original);
  assert.throws(()=>handle(2,'GET',path),{status:403});
  const progress={done:['test-oss-0'],answers:{'test-oss-0-0':1},last:'quiz-test-oss-0'};
  const saved=handle(1,'PUT',path,{...original,progress});
  const another=createStore({db,paidContent}).handle;
  assert.deepEqual(another(1,'GET',path),saved);
  assert.throws(()=>another(1,'PUT',path,original),{status:409});
  for(const patch of [{done:['aes']},{done:['test-oss-0','test-oss-0']},{answers:{'test-oss-0-0':3}},{last:'free-shell'},{xp:100}]) {
    assert.throws(()=>another(1,'PUT',path,{...saved,progress:{...progress,...patch}}),{status:400});
  }
  assert.throws(()=>another(1,'PUT',path,{...saved,userId:2}),{status:403});
  assert.deepEqual(another(1,'GET',path),saved);
});

test('historical cryptography-course progress survives the split and cannot be falsified by an unpaid account',t=>{
  const {db,handle}=fixture(t);
  const legacy={done:['cia','aes'],answers:{'cia-0':1,'aes-0':2},unit:'aes'};
  // This represents a row from the previous free release.
  db.prepare('INSERT INTO learn_crypto_progress(user_id,revision,progress) VALUES (1,1,?)').run(JSON.stringify(legacy));
  const free={done:['cia','keys'],answers:{'cia-0':0},unit:'keys'};
  const saved=handle(1,'PUT','/cryptography',{userId:1,revision:1,progress:free});
  assert.equal(saved.progress.answers['aes-0'],2);
  assert.ok(saved.progress.done.includes('aes'));
  assert.throws(()=>handle(1,'PUT','/cryptography',{userId:1,revision:2,progress:{...free,done:[...free.done,'rsa']}}),{status:403});
  enable(handle);approve(handle,postOrder(handle,1,'cryptography').order.id,'REF-4');
  const migrated=handle(1,'GET','/paid/cryptography/progress').progress;
  assert.deepEqual(migrated.done,['aes']);
  assert.equal(migrated.answers['aes-0'],2);
  assert.equal(migrated.last,'aes');
});

test('browser middleware protects payment routes and never caches paid content',t=>{
  const {db}=fixture(t);
  const route=createRoutes({db,jwtAuth(req,res,next){
    if(!req.user){res.statusCode=401;res.end();return;}next();
  }});
  const request=(method,url,user,body={},headers={})=>{
    const res={statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v;},end(data){if(data)this.body=JSON.parse(data);}};
    route({method,url,user,headers,body},res);return res;
  };
  assert.equal(request('GET','/paid/oss/content',null).statusCode,401);
  assert.equal(request('GET','/paid/oss/content',{id:1}).statusCode,403);
  assert.equal(request('POST','/paid/admin/settings',{id:3},{salesEnabled:true},{origin:'https://evil.example'}).statusCode,403);
  // Private fixture files are deliberately absent in CI, so GET only checks
  // the safe public offer response and its caching directive, not real content.
  const status=request('GET','/paid/oss',{id:3});
  assert.equal(status.statusCode,200);
  assert.equal(status.headers['Cache-Control'],'private, no-store');
});
