// Run locally with the private curriculum and a built dist directory.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { premiumPreviews } from '../src/learning/premium/preview.ts';

const dist = new URL('../dist/assets/',import.meta.url);
const built = readdirSync(dist).filter(file=>/\.js$/.test(file))
  .map(file=>readFileSync(new URL(file,dist),'utf8')).join('\n');
for (const course of ['oss','cryptography']) {
  const weeks=JSON.parse(readFileSync(new URL('../telegram/course-content/'+course+'.json',import.meta.url),'utf8'));
  assert.equal(weeks.length,8);
  assert.deepEqual(weeks.map(week=>({
    week:week.week,title:week.title,
    lessons:week.lessons.map(lesson=>({id:lesson.id,title:lesson.title,questionCount:lesson.questions.length})),
  })),premiumPreviews[course]);
  const lessons=weeks.flatMap(week=>week.lessons);
  assert.equal(new Set(lessons.map(l=>l.id)).size,lessons.length);
  for (const lesson of lessons) {
    assert.ok(lesson.steps.length>=3);
    assert.ok(lesson.practice && lesson.solution && lesson.english);
    for (const q of lesson.questions) {
      assert.equal(new Set(q.options).size,3);
      assert.ok(q.options[q.correct] && q.why.length>10);
    }
    // Check full lesson intros and longer explanations, not public titles.
    const privateStrings=[lesson.intro,...lesson.steps,lesson.practice,lesson.solution,
      ...lesson.questions.map(q=>q.why)].filter(s=>s.length>40);
    for (const value of privateStrings) {
      const escaped=JSON.stringify(value).slice(1,-1);
      assert.ok(!built.includes(value) && !built.includes(escaped),'Private lesson text found in frontend: '+lesson.id);
    }
  }
  console.log(course+': '+lessons.length+' private lessons, outline matches, not in the client build');
}
