import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import createStore from '../learnLearningStore.cjs';
import createRoutes from '../learnLearning.cjs';
import bank from '../gameQuestions.cjs';

const DAY=86400000;
const begin=Date.UTC(2026,0,1,18,59,59); // 23:59:59 in Kazakhstan.
const weeks=course=>Array.from({length:8},(_,i)=>({week:i+3,title:'Test week '+(i+3),lessons:[{
  id:course==='oss'?'test-oss-'+i:(i===0?'aes':'test-crypto-'+i),title:'Fixture lesson',intro:'Fixture intro',steps:['Fixture step'],example:'Fixture example',practice:'Fixture exercise',solution:'Fixture answer',english:'Fixture English',
  questions:[{ask:'Fixture question',options:['one','two','three'],correct:1,why:'Fixture explanation'}],
}]}));
const paidContent={oss:weeks('oss'),cryptography:weeks('cryptography')};
const task=(snapshot,id)=>snapshot.tasks.find(t=>t.id===id);
function fixture(t) {
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  db.exec(`PRAGMA foreign_keys=ON;
    CREATE TABLE users(id INTEGER PRIMARY KEY,name TEXT,email TEXT,role TEXT,banned INTEGER,telegram_id TEXT);
    CREATE TABLE quiz_attempts(user_id INTEGER,quiz_id INTEGER,xp_earned INTEGER);
    CREATE TABLE user_xp(user_id INTEGER PRIMARY KEY,total_xp INTEGER,updated_at TEXT);
    INSERT INTO users VALUES (1,'Student','first@example.test','user',0,NULL),(2,'Other','second@example.test','user',0,NULL),(3,'Admin','admin@example.test','admin',0,NULL),(4,'Banned','blocked@example.test','user',1,NULL);
    INSERT INTO user_xp(user_id,total_xp) VALUES (1,50);`);
  let now=begin;
  const options={db,clock:()=>now,paidContent};
  const {handle}=createStore(options);
  const game=(id=1)=>handle(id,'GET','/gamification');
  const submit=(snapshot,index,correct=true,id=1)=>{
    const q=snapshot.challenge.questions[index];
    const key=bank.dailyQuestions.find(x=>x.id===q.id).correct;
    return handle(id,'POST','/gamification/answer',{day:snapshot.day,questionId:q.id,answer:correct?key:(key+1)%q.options.length});
  };
  return {db,handle,game,submit,setTime:value=>{now=value;},options};
}

test('lesson reward summary reads saved data without writing or creating a daily challenge',t=>{
  const {db,handle,game}=fixture(t);
  const legacy={done:['cia'],answers:{},unit:'cia'};
  db.prepare('INSERT INTO learn_crypto_progress VALUES (1,1,?)').run(JSON.stringify(legacy));
  db.exec('PRAGMA query_only=ON');
  const summary=handle(1,'GET','/gamification/summary');
  db.exec('PRAGMA query_only=OFF');
  assert.equal(summary.xp,50);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM learn_game_challenges').get().n,0);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM learn_game_rewards').get().n,0);
  const full=game();
  assert.equal(full.xp,70);
  assert.deepEqual(summary.challenge.questions,full.challenge.questions);
  assert.deepEqual(handle(1,'GET','/gamification/summary'),full);
});

test('moving the paid resume point saves progress without a rewards transaction',t=>{
  const {db,handle}=fixture(t);
  const statements=[];
  const exec=db.exec.bind(db);
  db.exec=sql=>{statements.push(sql);return exec(sql);};
  const path='/paid/cryptography/progress';
  const moved=handle(3,'PUT',path,{userId:3,revision:0,progress:{done:[],answers:{},last:'aes'}});
  assert.equal(moved.revision,1);
  assert.equal(handle(3,'GET',path).progress.last,'aes');
  assert.deepEqual(statements,[]);
  const completed=handle(3,'PUT',path,{...moved,progress:{...moved.progress,done:['aes']}});
  assert.equal(completed.revision,2);
  assert.ok(statements.some(sql=>sql.startsWith('BEGIN')));
  assert.equal(handle(3,'GET','/gamification/summary').xp,35);
});

test('existing total and saved free course history backfill once, while legacy paid content needs entitlement',t=>{
  const {db,handle,game,options}=fixture(t);
  const legacy={done:['cia','oss-risk','aes'],answers:{'cia-0':1,'oss-risk-0':1,'aes-0':1},unit:'cia'};
  db.prepare('INSERT INTO learn_crypto_progress VALUES (1,1,?)').run(JSON.stringify(legacy));
  const result=game();
  assert.equal(result.xp,100); // 50 legacy XP + 2 lessons + 2 first correct answers.
  assert.equal(result.level,2);assert.equal(result.levelXp,0);
  assert.equal(result.streak,0);assert.equal(task(result,'lesson').progress,0);
  assert.ok(result.achievements.find(a=>a.id==='first-lesson').earnedAt);
  assert.equal(createStore(options).handle(1,'GET','/gamification').xp,100);
  assert.equal(game(2).xp,0);
  assert.throws(()=>handle(1,'PUT','/cryptography',{userId:1,revision:1,progress:{...legacy,done:[...legacy.done,'rsa']}}),{status:403});
  assert.equal(game().xp,100);
});

test('unique rewards on validated progress, corrected answers and retry on one saved account',t=>{
  const {handle,game,options}=fixture(t);
  const progress={done:['cia'],answers:{'cia-0':0},unit:'cia'};
  const first=handle(1,'PUT','/cryptography',{userId:1,revision:0,progress});
  assert.equal(game().xp,85); // previous 50 + lesson 20 + daily lesson 15.
  assert.equal(task(game(),'lesson').completed,true);
  assert.equal(game().streak,1);
  assert.throws(()=>handle(1,'PUT','/cryptography',{userId:1,revision:0,progress:{done:['keys'],answers:{'keys-0':0}}}),{status:409});
  assert.equal(game().xp,85);
  const corrected=createStore(options).handle(1,'PUT','/cryptography',{...first,progress:{...progress,answers:{'cia-0':1}}});
  assert.equal(game().xp,90);
  const reset=handle(1,'PUT','/cryptography',{...corrected,progress:{...progress,done:[],answers:{}}});
  handle(1,'PUT','/cryptography',{...reset,progress:{...progress,answers:{'cia-0':1}}});
  assert.equal(game().xp,90);
  assert.equal(game(2).xp,0);
  assert.throws(()=>handle(2,'PUT','/cryptography',first),{status:403});
  assert.equal(game(2).xp,0);
});

test('OSS and entitled paid lessons have independent reward keys and stale or forged updates cannot earn rewards',t=>{
  const {handle,game}=fixture(t);
  const oss={done:['cia'],answers:{'cia-0':0},cards:{},runs:{},last:'cia'};
  handle(1,'PUT','/oss',{userId:1,revision:0,progress:oss});
  handle(1,'PUT','/cryptography',{userId:1,revision:0,progress:{done:['cia'],answers:{'cia-0':1}}});
  assert.equal(game().xp,115); // 50 + two lessons + two correct + daily lesson.
  const paid={userId:1,revision:0,progress:{done:['aes'],answers:{'aes-0':1},last:'aes'}};
  assert.throws(()=>handle(1,'PUT','/paid/cryptography/progress',paid),{status:403});
  assert.equal(game().xp,115);
  handle(3,'POST','/paid/admin/settings',{salesEnabled:true});
  const {order}=handle(1,'POST','/paid/cryptography/order',{phone:'+77001234567'});
  handle(3,'POST','/paid/admin/orders/'+order.id+'/invoice',{});
  handle(3,'POST','/paid/admin/orders/'+order.id+'/confirm',{paymentRef:'FIXTURE-123'});
  assert.throws(()=>handle(1,'PUT','/paid/cryptography/progress',{...paid,progress:{done:['free-cia'],answers:{}}}),{status:400});
  const saved=handle(1,'PUT','/paid/cryptography/progress',paid);
  assert.equal(game().xp,140);
  assert.throws(()=>handle(1,'PUT','/paid/cryptography/progress',paid),{status:409});
  handle(1,'PUT','/paid/cryptography/progress',saved);
  assert.equal(game().xp,140);
});

test('mixed daily challenge hides solutions, saves answers, pays bonuses once and rolls over on Kazakhstan midnight',t=>{
  const {handle,game,submit,setTime,options}=fixture(t);
  const first=game();
  assert.equal(first.day,'2026-01-01');assert.equal(first.resetAt,begin+1000);
  assert.equal(first.challenge.questions.length,5);
  assert.equal(new Set(first.challenge.questions.map(q=>q.course)).size,2);
  for(const q of first.challenge.questions) {
    assert.equal(q.answer,null);
    assert.equal('correct' in q,false);
    assert.equal('explanation' in q,false);
    assert.ok(q.en.ask);
    assert.equal(q.en.options.length,q.options.length);
    assert.equal('explanation' in q.en,false);
  }
  let result=submit(first,0);
  assert.equal(result.challenge.correct,1);assert.equal(result.challenge.answered,1);
  assert.equal(result.xp,55);assert.equal(result.streak,1);
  assert.ok(result.challenge.questions[0].explanation);
  assert.ok(result.challenge.questions[0].en.explanation);assert.equal(typeof result.challenge.questions[0].correct,'number');
  assert.deepEqual(createStore(options).handle(1,'GET','/gamification'),result);
  assert.equal(submit(first,0).xp,55);
  assert.throws(()=>submit(first,0,false),{status:409});
  assert.equal(game(2).challenge.answered,0);
  for(let i=1;i<5;i++)result=submit(first,i,i<3);
  assert.equal(result.xp,115); // existing XP 50 + 3*5 + bonuses 20+30
  assert.equal(task(result,'challenge-correct').completed,true);
  assert.equal(task(result,'challenge-complete').completed,true);
  assert.ok(result.achievements.find(a=>a.id==='daily-finish').earnedAt);
  setTime(begin+1000);
  const tomorrow=game();assert.equal(tomorrow.day,'2026-01-02');assert.equal(tomorrow.challenge.answered,0);assert.equal(tomorrow.streak,1);
  assert.throws(()=>submit(first,0),{status:409});
  assert.equal(submit(tomorrow,0,false).streak,2);
  setTime(begin+DAY+1000);
  const third=submit(game(),0,false);
  assert.equal(third.streak,3);assert.ok(third.achievements.find(a=>a.id==='streak-three').earnedAt);
  setTime(begin+3*DAY+1000);
  assert.equal(game().streak,0);assert.equal(game().bestStreak,3);
  assert.equal(game().xp,115);
  assert.throws(()=>handle(1,'POST','/gamification/answer',{day:game().day,questionId:'invented',answer:0}),{status:400});
  assert.throws(()=>handle(1,'POST','/gamification/answer',{day:game().day,questionId:game().challenge.questions[0].id,answer:0,userId:2}),{status:403});
  assert.throws(()=>handle(4,'GET','/gamification'),{status:403});
  assert.throws(()=>handle(404,'GET','/gamification'),{status:401});
  assert.throws(()=>handle(1,'GET','/gamification',{},true),{status:404});
});

test('gamification browser API preserves authentication, origin checks and private cache policy',t=>{
  const {db}=fixture(t);
  const route=createRoutes({db,clock:()=>begin,jwtAuth(req,res,next){if(!req.user){res.statusCode=401;res.end();return;}next();}});
  const request=(method,url,user,body={},headers={})=>{
    const res={statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v;},end(data){if(data)this.body=JSON.parse(data);}};
    route({method,url,user,headers,body},res);return res;
  };
  assert.equal(request('GET','/gamification',null).statusCode,401);
  const view=request('GET','/gamification',{id:1});
  assert.equal(view.statusCode,200);
  assert.equal(view.headers['Cache-Control'],'private, no-store');
  const body={day:view.body.day,questionId:view.body.challenge.questions[0].id,answer:0};
  assert.equal(request('POST','/gamification/answer',{id:1},body,{origin:'https://example.test'}).statusCode,403);
  assert.equal(request('POST','/gamification/answer',{id:1},body,{origin:'https://learn.aziral.com'}).statusCode,200);
});
