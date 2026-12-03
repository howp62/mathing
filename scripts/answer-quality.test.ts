import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { answerProblem } from '../lib/answer-quality.ts';

test('미완성 입력을 각 칸과 자유 쓰기에서 거절한다', () => {
  for (const bad of ['', '   ', 'ㅁㄴㅇㄹㅁㄴㅇㄹ', 'ㅋㅋㅋㅋ', 'ᄆᄂᄋᄅ', 'ㅏㅓㅗㅜ', '하하하하하하', '내 관심사는 (   )이야.', '가'.repeat(601)]) {
    assert.ok(answerProblem([bad]), JSON.stringify(bad));
  }
  assert.match(answerProblem(['짧아도 생각은 있어', 'ㅁㄴㅇㄹ', ''])!, /2번째 칸/);
});

test('짧은 생각·영어·수식·숫자·정상 문장의 강조를 허용한다', () => {
  for (const good of ['게임이 좋아.', '왜?', '아직 잘 모르겠어.', 'x', 'x² + y² = 1', '2', '0.33333333', 'P(A)=1/6', 'π', '∴', '게임이 좋아 ㅋㅋ', '하하하하하하, 웃는 횟수도 셀 수 있을까?', 'I like games.']) {
    assert.equal(answerProblem([good]), null, good);
  }
  assert.equal(answerProblem(['', '게임 속 확률이 궁금해.', '']), null);
  assert.equal(answerProblem(['게임이 좋아.'.normalize('NFD')]), null);
});
