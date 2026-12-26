const {createHash} = require('node:crypto');
const {dailyQuestions} = require('./gameQuestions.cjs');
const englishQuestions = require('./gameQuestions.en.json');

const DAY = 86400000;
const OFFSET = 5 * 3600000;
const LEVEL_XP = 100;
const tasks = [
  {id:'challenge-complete',title:'Ответить на 5 вопросов дня',target:5,reward:30},
  {id:'challenge-correct',title:'Ответить верно на 3 вопроса дня',target:3,reward:20},
  {id:'lesson',title:'Завершить новый урок',target:1,reward:15},
];
const badges = [
  {id:'first-lesson',title:'Первый шаг',description:'Заверши первый урок',earned:s=>s.lessons>=1},
  {id:'ten-lessons',title:'Исследователь',description:'Заверши 10 уроков',earned:s=>s.lessons>=10},
  {id:'first-answer',title:'Точный ответ',description:'Дай первый верный ответ в курсе',earned:s=>s.answers>=1},
  {id:'twenty-answers',title:'Знаток',description:'Дай 20 верных ответов в курсах',earned:s=>s.answers>=20},
  {id:'daily-finish',title:'Задача дня',description:'Ответь на все 5 вопросов дня',earned:s=>s.completedDays>=1},
  {id:'streak-three',title:'В ритме',description:'Учись 3 дня подряд',earned:s=>s.bestStreak>=3},
  {id:'streak-seven',title:'Целая неделя',description:'Учись 7 дней подряд',earned:s=>s.bestStreak>=7},
  {id:'level-five',title:'Профи в пути',description:'Достигни 5 уровня',earned:s=>s.xp>=400},
];
const dayNumber = now => Math.floor((now + OFFSET) / DAY);
const dateKey = n => new Date(n * DAY).toISOString().slice(0,10);
const dateNumber = key => Math.floor(Date.parse(key+'T00:00:00Z') / DAY);
const fail = (status,message) => { const err=new Error(message);err.status=status;throw err; };

function transaction(db,fn) {
  if (typeof db.transaction==='function') {
    const wrapped=db.transaction(fn);
    return typeof wrapped.immediate==='function'?wrapped.immediate():wrapped();
  }
  db.exec('BEGIN IMMEDIATE');
  try { const value=fn();db.exec('COMMIT');return value; }
  catch (error) { db.exec('ROLLBACK');throw error; }
}

// Mix two subjects in a stable, server-selected set. Store the question
// snapshot, so an update to the bank cannot change a day's existing attempts.
function selectQuestions(day) {
  const rank = q => createHash('sha256').update(`${day}:${q.id}`).digest('hex');
  const ordered = list => list.map(q=>({q,key:rank(q)})).sort((a,b)=>a.key.localeCompare(b.key)).map(item=>item.q);
  const ossCount = dateNumber(day) % 2 === 0 ? 3 : 2;
  return ordered([
    ...ordered(dailyQuestions.filter(q=>q.course==='oss')).slice(0,ossCount),
    ...ordered(dailyQuestions.filter(q=>q.course==='cryptography')).slice(0,5-ossCount),
  ]);
}

module.exports = function createGamification({db,clock=Date.now}) {
  db.exec(`CREATE TABLE IF NOT EXISTS user_xp (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    total_xp INTEGER DEFAULT 0,updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS learn_game_rewards (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reward_key TEXT NOT NULL,kind TEXT NOT NULL,xp INTEGER NOT NULL CHECK(xp>=0),
    day TEXT,earned_at INTEGER NOT NULL,PRIMARY KEY(user_id,reward_key)
  );
  CREATE INDEX IF NOT EXISTS learn_game_reward_day ON learn_game_rewards(user_id,day,kind);
  CREATE TABLE IF NOT EXISTS learn_game_challenges (
    day TEXT PRIMARY KEY,questions TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS learn_game_daily_answers (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    day TEXT NOT NULL REFERENCES learn_game_challenges(day),question_id TEXT NOT NULL,
    answer INTEGER NOT NULL,correct INTEGER NOT NULL CHECK(correct IN (0,1)),answered_at INTEGER NOT NULL,
    PRIMARY KEY(user_id,day,question_id)
  );
  CREATE TABLE IF NOT EXISTS learn_game_achievements (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    achievement TEXT NOT NULL,earned_at INTEGER NOT NULL,PRIMARY KEY(user_id,achievement)
  );`);
  // A single insertion and its trigger award XP atomically, including if two
  // instances process the same progress or retry after a lost response.
  db.exec(`CREATE TRIGGER IF NOT EXISTS learn_game_award_xp AFTER INSERT ON learn_game_rewards
  WHEN NEW.xp>0 BEGIN
    INSERT INTO user_xp(user_id,total_xp,updated_at) VALUES (NEW.user_id,NEW.xp,CURRENT_TIMESTAMP)
      ON CONFLICT(user_id) DO UPDATE SET total_xp=COALESCE(total_xp,0)+NEW.xp,updated_at=CURRENT_TIMESTAMP;
  END;`);

  function award(userId,key,kind,xp,day,now) {
    db.prepare('INSERT OR IGNORE INTO learn_game_rewards(user_id,reward_key,kind,xp,day,earned_at) VALUES (?,?,?,?,?,?)')
      .run(userId,key,kind,xp,day,now);
  }
  function reconcile(userId,snapshots,active,now=clock()) {
    const day=active?dateKey(dayNumber(now)):null;
    for(const {course,scope,progress,lessonIds,correctAnswers} of snapshots) {
      for(const id of progress.done||[]) if(lessonIds.has(id)) {
        award(userId,`${course}:${scope}:lesson:${id}`,'lesson',20,day,now);
      }
      for(const [key,answer] of Object.entries(progress.answers||{})) if(correctAnswers.has(key)&&correctAnswers.get(key)===answer) {
        award(userId,`${course}:${scope}:answer:${key}`,'answer',5,day,now);
      }
    }
  }
  function challenge(day, persist=true) {
    const existing=db.prepare('SELECT questions FROM learn_game_challenges WHERE day=?').get(day);
    if(existing)return JSON.parse(existing.questions);
    const questions=selectQuestions(day);
    if(questions.length!==5)throw new Error('Incomplete daily challenge bank');
    if(!persist)return questions;
    db.prepare('INSERT OR IGNORE INTO learn_game_challenges(day,questions) VALUES (?,?)').run(day,JSON.stringify(questions));
    return JSON.parse(db.prepare('SELECT questions FROM learn_game_challenges WHERE day=?').get(day).questions);
  }
  function dailyProgress(userId,day) {
    const answers=db.prepare('SELECT question_id,answer,correct FROM learn_game_daily_answers WHERE user_id=? AND day=?').all(userId,day);
    const lessonCount=db.prepare("SELECT COUNT(*) AS n FROM learn_game_rewards WHERE user_id=? AND day=? AND kind='lesson'").get(userId,day).n;
    const correct=answers.filter(answer=>answer.correct===1).length;
    const values=[answers.length,correct,lessonCount];
    const mapped=tasks.map((task,i)=>({...task,progress:Math.min(values[i],task.target),completed:values[i]>=task.target}));
    return {answers,correct,tasks:mapped};
  }
  function streaks(userId,today) {
    const dates=db.prepare(`SELECT day FROM learn_game_rewards WHERE user_id=? AND day IS NOT NULL
      UNION SELECT day FROM learn_game_daily_answers WHERE user_id=? ORDER BY day`).all(userId,userId);
    let latest=null,run=0,best=0;
    for(const row of dates) {
      const n=dateNumber(row.day);
      if(n>today)continue;
      run=latest!==null&&n===latest+1?run+1:1;
      best=Math.max(best,run);latest=n;
    }
    return {streak:latest!==null&&today-latest<=1?run:0,bestStreak:best};
  }
  function scores(userId,number) {
    const {streak,bestStreak}=streaks(userId,number);
    const xp=Number(db.prepare('SELECT total_xp FROM user_xp WHERE user_id=?').get(userId)?.total_xp||0);
    return {xp,streak,bestStreak};
  }
  function settle(userId,now=clock()) {
    const number=dayNumber(now),day=dateKey(number);
    const daily=dailyProgress(userId,day);
    for(const task of daily.tasks) if(task.completed) award(userId,`task:${day}:${task.id}`,'task',task.reward,day,now);
    const counts=db.prepare(`SELECT COUNT(CASE WHEN kind='lesson' THEN 1 END) AS lessons,
      COUNT(CASE WHEN kind='answer' THEN 1 END) AS answers,
      COUNT(CASE WHEN kind='task' AND reward_key LIKE 'task:%:challenge-complete' THEN 1 END) AS completedDays
      FROM learn_game_rewards WHERE user_id=?`).get(userId);
    const score=scores(userId,number);
    const stats={...counts,...score};
    for(const badge of badges) if(badge.earned(stats)) {
      db.prepare('INSERT OR IGNORE INTO learn_game_achievements(user_id,achievement,earned_at) VALUES (?,?,?)').run(userId,badge.id,now);
    }
    return {day,number,daily,...score};
  }
  function snapshot(userId,now=clock(),readOnly=false) {
    const today=dayNumber(now),todayKey=dateKey(today);
    const {day,number,daily,xp,streak,bestStreak}=readOnly
      ? {day:todayKey,number:today,daily:dailyProgress(userId,todayKey),...scores(userId,today)}
      : settle(userId,now);
    const earned=new Map(db.prepare('SELECT achievement,earned_at FROM learn_game_achievements WHERE user_id=?').all(userId).map(row=>[row.achievement,row.earned_at]));
    const answers=new Map(daily.answers.map(row=>[row.question_id,row.answer]));
    const questions=challenge(day,!readOnly).map(({id,course,ask,options,correct,explanation})=>{
      const answered=answers.has(id);
      const english=englishQuestions[id];
      return {
        id,course,ask,options,answer:answers.get(id)??null,
        ...(answered?{correct,explanation}:{}),
        ...(english && english.options.length===options.length?{
          en:{ask:english.ask,options:english.options,...(answered?{explanation:english.explanation}:{})},
        }:{}),
      };
    });
    return {userId,xp,level:Math.floor(xp/LEVEL_XP)+1,levelXp:xp%LEVEL_XP,nextLevelXp:LEVEL_XP,
      streak,bestStreak,day,resetAt:(number+1)*DAY-OFFSET,tasks:daily.tasks,
      achievements:badges.map(({id,title,description})=>({id,title,description,earnedAt:earned.get(id)??null})),
      challenge:{questions,answered:daily.answers.length,correct:daily.correct}};
  }
  function answer(userId,input,now=clock()) {
    const day=dateKey(dayNumber(now));
    if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(key=>!['day','questionId','answer','userId'].includes(key))||
      typeof input.day!=='string'||typeof input.questionId!=='string'||!Number.isInteger(input.answer))fail(400,'Некорректный ответ');
    if(Object.hasOwn(input,'userId')&&input.userId!==userId)fail(403,'Аккаунт изменился. Обновите страницу');
    if(input.day!==day)fail(409,'Начался новый учебный день. Обновите задания');
    const q=challenge(day).find(question=>question.id===input.questionId);
    if(!q||input.answer<0||input.answer>=q.options.length)fail(400,'Некорректный ответ');
    const correct=input.answer===q.correct;
    db.prepare('INSERT OR IGNORE INTO learn_game_daily_answers(user_id,day,question_id,answer,correct,answered_at) VALUES (?,?,?,?,?,?)')
      .run(userId,day,q.id,input.answer,Number(correct),now);
    const saved=db.prepare('SELECT answer,correct FROM learn_game_daily_answers WHERE user_id=? AND day=? AND question_id=?').get(userId,day,q.id);
    if(saved.answer!==input.answer)fail(409,'Ответ уже сохранён');
    if(saved.correct)award(userId,`daily-answer:${day}:${q.id}`,'daily-answer',5,day,now);
    return snapshot(userId,now);
  }
  return {atomic:fn=>transaction(db,fn),reconcile,settle,snapshot,answer};
};
