const {randomUUID} = require('node:crypto');

// Paid content is deliberately only imported by this server module. The client
// receives the curriculum after the authenticated account has been entitled.
const PRICE = 1990;
const COURSES = new Set(['oss', 'cryptography']);
const MAX_ORDERS_PER_DAY = 10;
const legacyPaidLessons = new Set(['aes','aes-gcm','key-exchange','rsa','hashing','signatures','tls','replay']);
const legacyPaidUnits = new Set([...legacyPaidLessons,'test-keys','test-trust']);
const legacyPaidAnswers = new Set([...legacyPaidLessons].flatMap(id=>Array.from({length:3},(_,i)=>id+'-'+i)));
const fail = (status,message) => { const error=new Error(message); error.status=status; throw error; };
const plainRecord = value => value!==null && typeof value==='object' &&
  [Object.prototype,null].includes(Object.getPrototypeOf(value));
function fields(value,required=[],optional=[]) {
  return plainRecord(value) && required.every(key=>Object.hasOwn(value,key)) &&
    Object.keys(value).every(key=>required.includes(key)||optional.includes(key));
}
function requireCourse(course) {
  if(!COURSES.has(course)) fail(404,'Курс не найден');
}
function contentContract(weeks) {
  if(!Array.isArray(weeks)||weeks.length!==8||weeks.some((week,i)=>week.week!==i+3||
    typeof week.title!=='string'||!week.title.trim()||!Array.isArray(week.lessons)||!week.lessons.length))throw new Error('Invalid paid curriculum');
  const lessonIds=new Set();
  const questionOptions=new Map();
  const units=new Set(['review']);
  for(const week of weeks) {
    units.add('week'+week.week);
    for(const lesson of week.lessons) {
      if(!lesson||typeof lesson.id!=='string'||!/^[a-z][a-z0-9-]{0,79}$/.test(lesson.id)||
        ['title','intro','example','practice','solution','english'].some(key=>typeof lesson[key]!=='string'||!lesson[key].trim())||
        !Array.isArray(lesson.steps)||!lesson.steps.length||lesson.steps.some(s=>typeof s!=='string'||!s.trim())||
        !Array.isArray(lesson.questions)||!lesson.questions.length||lesson.questions.some(q=>
          !q||typeof q.ask!=='string'||!q.ask.trim()||typeof q.why!=='string'||!q.why.trim()||
          !Array.isArray(q.options)||q.options.length<2||q.options.some(s=>typeof s!=='string'||!s.trim())||
          !Number.isInteger(q.correct)||q.correct<0||q.correct>=q.options.length))throw new Error('Invalid paid lesson');
      // IDs are checked here as well as in contract tests so a malformed release
      // cannot silently overwrite another lesson's progress.
      if(lessonIds.has(lesson.id)) throw new Error('Duplicate paid lesson ID');
      lessonIds.add(lesson.id);
      units.add(lesson.id);units.add('quiz-'+lesson.id);
      lesson.questions.forEach((question,i)=>{
        questionOptions.set(lesson.id+'-'+i,question.options.length);
      });
    }
  }
  return {lessonIds,questionOptions,units};
}
function emptyProgress() {return {done:[],answers:{}};}
function seedProgress(course,row,weeks) {
  const result=emptyProgress();
  if(course!=='cryptography'||!row) return result;
  const old=JSON.parse(row.progress);
  // The historical cryptography IDs and answer slots were fixed. The fallback
  // metadata also allows saving a free lesson before private content is shipped.
  const {lessonIds,questionOptions}=weeks?contentContract(weeks):{
    lessonIds:legacyPaidLessons,questionOptions:new Map([...legacyPaidAnswers].map(key=>[key,3]))
  };
  result.done=(old.done||[]).filter(id=>lessonIds.has(id));
  for(const [key,pick] of Object.entries(old.answers||{})) {
    if(questionOptions.has(key)&&Number.isInteger(pick)&&pick>=0&&pick<questionOptions.get(key))result.answers[key]=pick;
  }
  const unit=({'test-keys':'aes','test-trust':'hashing'})[old.unit]||old.unit;
  if(lessonIds.has(unit))result.last=unit;
  return result;
}
function validateProgress(input,userId,weeks) {
  if(!fields(input,['userId','revision','progress'])||!Number.isSafeInteger(input.userId)||
    !Number.isSafeInteger(input.revision)||input.revision<0||input.revision>=Number.MAX_SAFE_INTEGER) {
    fail(400,'Некорректные параметры сохранения');
  }
  if(input.userId!==userId)fail(403,'Аккаунт изменился. Обновите страницу');
  const p=input.progress;
  const {lessonIds,questionOptions,units}=contentContract(weeks);
  if(!fields(p,['done','answers'],['last'])||!Array.isArray(p.done)||p.done.length>lessonIds.size||
    new Set(p.done).size!==p.done.length||[...p.done].some(id=>!lessonIds.has(id))||
    (Object.hasOwn(p,'last')&&!units.has(p.last))||!plainRecord(p.answers)||
    Object.keys(p.answers).length>questionOptions.size||Object.entries(p.answers).some(([key,n])=>
      !questionOptions.has(key)||!Number.isInteger(n)||n<0||n>=questionOptions.get(key))) {
    fail(400,'Некорректный прогресс курса');
  }
}

module.exports=function createPaidCourses({db,clock=Date.now,content}) {
  db.exec(`CREATE TABLE IF NOT EXISTS learn_paid_orders (
    id TEXT PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course TEXT NOT NULL CHECK(course IN ('oss','cryptography')),
    price INTEGER NOT NULL CHECK(price=1990),phone TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('requested','invoiced','paid','cancelled')),
    created INTEGER NOT NULL,updated INTEGER NOT NULL,
    payment_ref TEXT UNIQUE, confirmed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    confirmed_at INTEGER,
    CHECK(status!='paid' OR (payment_ref IS NOT NULL AND confirmed_at IS NOT NULL))
  );
  CREATE UNIQUE INDEX IF NOT EXISTS learn_paid_active_order ON learn_paid_orders(user_id,course) WHERE status!='cancelled';
  CREATE INDEX IF NOT EXISTS learn_paid_order_history ON learn_paid_orders(user_id,course,created);
  CREATE TABLE IF NOT EXISTS learn_paid_settings (
    id INTEGER PRIMARY KEY CHECK(id=1),sales_enabled INTEGER NOT NULL CHECK(sales_enabled IN (0,1)),
    updated INTEGER NOT NULL,updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL
  );
  CREATE TABLE IF NOT EXISTS learn_paid_progress (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course TEXT NOT NULL CHECK(course IN ('oss','cryptography')),
    revision INTEGER NOT NULL,progress TEXT NOT NULL,PRIMARY KEY(user_id,course)
  );`);

  function loadContent(course) {
    requireCourse(course);
    try {
      const weeks=content ? content[course] : course==='oss'
        ? require('./course-content/oss.json') : require('./course-content/cryptography.json');
      contentContract(weeks);
      return weeks;
    } catch { fail(503,'Материалы курса временно недоступны'); }
  }

  const translations=new Map();
  function translatedContent(course,weeks) {
    if(content) return undefined;
    if(translations.has(course)) return translations.get(course);
    try {
      const english=course==='oss'
        ? require('./course-content/oss.en.json') : require('./course-content/cryptography.en.json');
      contentContract(english);
      const sameSlots=weeks.every((week,i)=>week.lessons.length===english[i].lessons.length &&
        week.lessons.every((lesson,j)=>{
          const translated=english[i].lessons[j];
          return translated.id===lesson.id && translated.questions.length===lesson.questions.length &&
            lesson.questions.every((q,k)=>translated.questions[k].correct===q.correct &&
              translated.questions[k].options.length===q.options.length);
        }));
      if(sameSlots) translations.set(course,english);
    } catch { /* The base curriculum remains usable without a translation. */ }
    return translations.get(course);
  }

  function activeOrder(userId,course) {
    return db.prepare("SELECT * FROM learn_paid_orders WHERE user_id=? AND course=? AND status!='cancelled'").get(userId,course);
  }
  function access(course,u) {
    requireCourse(course);
    return u.role==='admin'||activeOrder(u.id,course)?.status==='paid';
  }
  function publicOrder(row) {
    return row ? {id:row.id,status:row.status,phone:row.phone,price:row.price,created:row.created,updated:row.updated} : null;
  }
  function salesEnabled() {
    return db.prepare('SELECT sales_enabled FROM learn_paid_settings WHERE id=1').get()?.sales_enabled===1;
  }
  function status(course,u) {
    requireCourse(course);
    const order=activeOrder(u.id,course)||db.prepare('SELECT * FROM learn_paid_orders WHERE user_id=? AND course=? ORDER BY created DESC,rowid DESC LIMIT 1').get(u.id,course);
    return {course,price:PRICE,currency:'KZT',access:u.role==='admin'||order?.status==='paid',salesEnabled:salesEnabled(),order:publicOrder(order)};
  }
  function requestOrder(course,u,input) {
    if(!fields(input,['phone'])||typeof input.phone!=='string'||input.phone.length>32)fail(400,'Введите номер телефона Halyk');
    const phone=input.phone.replace(/[\s()-]/g,'');
    if(!/^\+7[67]\d{9}$/.test(phone))fail(400,'Введите номер Казахстана в формате +77001234567');
    if(u.role==='admin'||activeOrder(u.id,course))return status(course,u);
    if(!salesEnabled())fail(409,'Прием новых заявок временно недоступен');
    loadContent(course);
    const now=clock();
    // Unique active index also protects against requests from multiple tabs.
    const count=db.prepare('SELECT COUNT(*) AS n FROM learn_paid_orders WHERE user_id=? AND created>=?').get(u.id,now-86400000).n;
    if(count>=MAX_ORDERS_PER_DAY)fail(429,'Слишком много заявок. Попробуйте позже.');
    db.prepare(`INSERT OR IGNORE INTO learn_paid_orders(id,user_id,course,price,phone,status,created,updated)
      SELECT ?,?,?,?,?,'requested',?,? WHERE EXISTS(SELECT 1 FROM learn_paid_settings WHERE id=1 AND sales_enabled=1)`)
      .run(randomUUID().replaceAll('-',''),u.id,course,PRICE,phone,now,now);
    if(!activeOrder(u.id,course))fail(409,'Прием новых заявок временно недоступен');
    return status(course,u);
  }
  function progress(course,u,method,input) {
    if(!access(course,u))fail(403,'Для курса нужен подтверждённый доступ');
    const weeks=loadContent(course);
    if(method==='GET') {
      const row=db.prepare('SELECT revision,progress FROM learn_paid_progress WHERE user_id=? AND course=?').get(u.id,course);
      if(row)return {userId:u.id,revision:row.revision,progress:JSON.parse(row.progress)};
      const legacy=course==='cryptography'?db.prepare('SELECT progress FROM learn_crypto_progress WHERE user_id=?').get(u.id):null;
      return {userId:u.id,revision:0,progress:seedProgress(course,legacy,weeks)};
    }
    validateProgress(input,u.id,weeks);
    const {revision,progress:p}=input;
    const saved=revision===0
      ? db.prepare('INSERT INTO learn_paid_progress(user_id,course,revision,progress) VALUES (?,?,1,?) ON CONFLICT(user_id,course) DO NOTHING').run(u.id,course,JSON.stringify(p))
      : db.prepare('UPDATE learn_paid_progress SET revision=revision+1,progress=? WHERE user_id=? AND course=? AND revision=?').run(JSON.stringify(p),u.id,course,revision);
    if(!saved.changes)fail(409,'На другом устройстве уже есть изменения');
    return {userId:u.id,revision:revision+1,progress:p};
  }

  function requireAdmin(u) {
    if(u.role!=='admin')fail(403,'Доступ только для администратора');
  }
  function adminOrder(row) {
    return {...publicOrder(row),course:row.course,userId:row.user_id,name:row.name,email:row.email,
      ...(row.payment_ref?{paymentRef:row.payment_ref}:{})};
  }
  const orderSelect='SELECT o.*,u.name,u.email FROM learn_paid_orders o JOIN users u ON u.id=o.user_id';
  function getAdminOrder(id) {
    const row=db.prepare(orderSelect+' WHERE o.id=?').get(id);
    if(!row)fail(404,'Заявка не найдена');
    return row;
  }
  function adminOrders(u) {
    requireAdmin(u);
    const rows=db.prepare(orderSelect+` ORDER BY CASE o.status WHEN 'requested' THEN 0 WHEN 'invoiced' THEN 1 ELSE 2 END,
      o.updated DESC,o.id LIMIT 200`).all();
    return {orders:rows.map(adminOrder),salesEnabled:salesEnabled()};
  }
  function updateSettings(u,input) {
    requireAdmin(u);
    if(!fields(input,['salesEnabled'])||typeof input.salesEnabled!=='boolean')fail(400,'Некорректные настройки продаж');
    if(input.salesEnabled)for(const course of COURSES)loadContent(course);
    db.prepare(`INSERT INTO learn_paid_settings(id,sales_enabled,updated,updated_by) VALUES(1,?,?,?)
      ON CONFLICT(id) DO UPDATE SET sales_enabled=excluded.sales_enabled,updated=excluded.updated,updated_by=excluded.updated_by`)
      .run(Number(input.salesEnabled),clock(),u.id);
    return {salesEnabled:salesEnabled()};
  }
  function updateOrder(u,id,action,input) {
    requireAdmin(u);
    const row=getAdminOrder(id);
    const now=clock();
    if(action==='confirm') {
      if(!fields(input,['paymentRef'])||typeof input.paymentRef!=='string'||input.paymentRef.length>128)fail(400,'Укажите идентификатор проверенного платежа');
      const ref=input.paymentRef.trim().toUpperCase();
      if(!/^[A-Z0-9][A-Z0-9._:/-]{2,127}$/.test(ref))fail(400,'Некорректный идентификатор платежа');
      if(row.status==='paid') {
        if(row.payment_ref!==ref)fail(409,'Заявка уже подтверждена с другим платежом');
        return {order:adminOrder(row)};
      }
      if(row.status!=='invoiced')fail(409,'Сначала выставьте счет в Onlinebank');
      if(row.price!==PRICE)fail(409,'Сумма заявки не совпадает со стоимостью курса');
      if(db.prepare('SELECT id FROM learn_paid_orders WHERE payment_ref=? AND id<>?').get(ref,id))fail(409,'Этот платеж уже использован для другой заявки');
      // This conditional write and the unique constraint protect against races.
      // Only an admin who checked a real receipt invokes confirmation.
      const changed=db.prepare(`UPDATE OR IGNORE learn_paid_orders
        SET status='paid',payment_ref=?,confirmed_by=?,confirmed_at=?,updated=?
        WHERE id=? AND status='invoiced' AND price=?`).run(ref,u.id,now,now,id,PRICE);
      if(!changed.changes) {
        const latest=getAdminOrder(id);
        if(latest.status==='paid'&&latest.payment_ref===ref)return {order:adminOrder(latest)};
        fail(409,'Заявка или платеж уже изменены');
      }
    } else {
      if(!fields(input))fail(400,'Некорректные параметры заявки');
      if(action==='invoice') {
        if(row.status==='invoiced')return {order:adminOrder(row)};
        if(row.status!=='requested')fail(409,'Счет нельзя выставить для этой заявки');
        if(!db.prepare("UPDATE learn_paid_orders SET status='invoiced',updated=? WHERE id=? AND status='requested'").run(now,id).changes)fail(409,'Заявка уже изменена');
      } else {
        if(row.status==='cancelled')return {order:adminOrder(row)};
        if(!['requested','invoiced'].includes(row.status))fail(409,'Оплаченную заявку нельзя отменить');
        if(!db.prepare("UPDATE learn_paid_orders SET status='cancelled',updated=? WHERE id=? AND status IN ('requested','invoiced')").run(now,id).changes)fail(409,'Заявка уже изменена');
      }
    }
    return {order:adminOrder(getAdminOrder(id))};
  }

  // Free cryptography clients may still send old premium IDs cached before
  // the split. Preserve already recorded history while preventing new writes
  // to that history from an unpaid account. Premium progress has its own row.
  function preserveLegacyCrypto(u,input) {
    const p=input.progress;
    const row=db.prepare('SELECT progress FROM learn_crypto_progress WHERE user_id=?').get(u.id);
    const old=row?JSON.parse(row.progress):emptyProgress();
    const entitled=access('cryptography',u);
    if(!entitled && (p.done.some(id=>legacyPaidLessons.has(id)&&!old.done?.includes(id))||
      Object.entries(p.answers).some(([key,n])=>legacyPaidAnswers.has(key)&&old.answers?.[key]!==n)||
      (legacyPaidUnits.has(p.unit)&&old.unit!==p.unit)))fail(403,'Для курса нужен подтверждённый доступ');
    // Before a free lesson changes the legacy cursor, persist the initial paid
    // snapshot if an older premium cursor existed. The migration is idempotent.
    const seed=row&&legacyPaidUnits.has(old.unit)&&old.unit!==p.unit?seedProgress('cryptography',row):null;
    const done=[...new Set([...p.done,...(old.done||[]).filter(id=>legacyPaidLessons.has(id))])];
    const answers={...p.answers};
    for(const [key,n] of Object.entries(old.answers||{}))if(legacyPaidAnswers.has(key)&&(!entitled||!Object.hasOwn(answers,key)))answers[key]=n;
    return {input:{...input,progress:{...p,done,answers}},seed};
  }
  function rememberLegacyCrypto(userId,seed) {
    if(seed)db.prepare("INSERT OR IGNORE INTO learn_paid_progress(user_id,course,revision,progress) VALUES (?,'cryptography',1,?)")
      .run(userId,JSON.stringify(seed));
  }
  function handle(u,method,path,input={}) {
    if(path==='/paid/admin/orders'&&method==='GET')return adminOrders(u);
    if(path==='/paid/admin/settings'&&method==='POST')return updateSettings(u,input);
    const admin=path.match(/^\/paid\/admin\/orders\/([a-f0-9]{32})\/(invoice|confirm|cancel)$/);
    if(admin&&method==='POST')return updateOrder(u,admin[1],admin[2],input);
    const match=path.match(/^\/paid\/(oss|cryptography)(?:\/(order|content|progress))?$/);
    if(match) {
      const [,course,action]=match;
      if(!action&&method==='GET')return status(course,u);
      if(action==='order'&&method==='POST')return requestOrder(course,u,input);
      if(action==='content'&&method==='GET') {
        if(!access(course,u))fail(403,'Для курса нужен подтверждённый доступ');
        const weeks=loadContent(course);
        const englishWeeks=translatedContent(course,weeks);
        return englishWeeks ? {weeks,englishWeeks} : {weeks};
      }
      if(action==='progress'&&(method==='GET'||method==='PUT'))return progress(course,u,method,input);
    }
    fail(404,'Маршрут не найден');
  }
  function rewardSnapshots(u) {
    const snapshots=[];
    for(const course of COURSES) {
      if(!access(course,u))continue;
      const row=db.prepare('SELECT progress FROM learn_paid_progress WHERE user_id=? AND course=?').get(u.id,course);
      const legacy=!row&&course==='cryptography'?db.prepare('SELECT progress FROM learn_crypto_progress WHERE user_id=?').get(u.id):null;
      if(!row&&!legacy)continue;
      let weeks;
      try { weeks=loadContent(course); }
      catch(e) { if(e.status===503)continue;throw e; }
      const {lessonIds}=contentContract(weeks);
      const correctAnswers=new Map(weeks.flatMap(week=>week.lessons.flatMap(lesson=>lesson.questions.map((question,i)=>[lesson.id+'-'+i,question.correct]))));
      snapshots.push({course,scope:'paid',lessonIds,correctAnswers,progress:row?JSON.parse(row.progress):seedProgress(course,legacy,weeks)});
    }
    return snapshots;
  }
  return {handle,preserveLegacyCrypto,rememberLegacyCrypto,rewardSnapshots};
};
