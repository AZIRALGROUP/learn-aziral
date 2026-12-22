import {test} from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {cryptoCorrect,dailyQuestions} from '../gameQuestions.cjs';

test('XP rules match every answer key in free cryptography, excluding legacy paid material', async t => {
  const entry = new URL('../../src/learning/cryptography/course.ts',import.meta.url).href;
  const hooks = registerHooks({
    resolve(specifier,context,next) {
      if (context.parentURL===entry && /^\.\/[^.]+$/.test(specifier)) return next(specifier+'.ts',context);
      return next(specifier,context);
    },
  });
  t.after(() => hooks.deregister());
  const {lessons,questions} = await import(entry);
  assert.ok(lessons.every(lesson => lesson.week <= 2));
  assert.equal(questions.length,21);
  assert.deepEqual([...cryptoCorrect],questions.map(question=>[question.key,question.correct]));
});

test('daily quiz bank contains diverse, valid public questions for both courses', () => {
  const counts = {oss:0,cryptography:0};
  const answerCounts = [0,0,0];
  const ids = new Set(), prompts = new Set();
  assert.ok(dailyQuestions.length >= 36);
  for (const question of dailyQuestions) {
    assert.ok(Object.hasOwn(counts,question.course));
    assert.match(question.id,/^(oss|crypto)-[a-z0-9-]+$/);
    assert.ok(question.id.startsWith(question.course==='oss'?'oss-':'crypto-'));
    assert.equal(ids.has(question.id),false);
    assert.equal(prompts.has(question.ask),false);
    ids.add(question.id); prompts.add(question.ask);
    assert.equal(typeof question.ask,'string');
    assert.ok(question.ask.length>20 && question.ask.length<=250);
    assert.ok(Array.isArray(question.options));
    assert.equal(question.options.length,3);
    assert.equal(new Set(question.options).size,question.options.length);
    assert.ok(question.options.every(option=>typeof option==='string' && option.trim().length>0));
    assert.ok(Number.isInteger(question.correct) && question.correct>=0 && question.correct<question.options.length);
    assert.equal(typeof question.explanation,'string');
    assert.ok(question.explanation.length>20);
    counts[question.course]++;
    answerCounts[question.correct]++;
  }
  assert.equal(counts.oss,counts.cryptography);
  assert.ok(Math.min(...answerCounts)>dailyQuestions.length/4);
});
