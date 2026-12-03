const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const ts = require('typescript');

// 실제 서버 함수를 실행하되 DB·인증 등 외부 의존성은 가짜로 바꾼다. 외부 통신·학생 자료는 쓰지 않는다.
function load(file, imports) {
  const source = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const exports = {};
  vm.runInNewContext(code, { exports, require: (name) => {
    if (!(name in imports)) throw new Error(`Unexpected import: ${name}`);
    return imports[name];
  } }, { filename: file });
  return exports;
}
const constants = { FRAME_BLANK: '(   )', MAX_ANSWER: 600, SAVES_PER_DAY: 30 };
const quality = load('lib/answer-quality.ts', { './constants.ts': constants });

test('화면을 거치지 않은 저장도 DB 쓰기 전에 미완성 입력을 거절한다', async () => {
  let writes = 0;
  const { saveConnection } = load('app/actions/connect.ts', {
    '@/lib/answer-quality': quality,
    '@/lib/constants': constants,
    '@/lib/filter': { checkText: () => null },
    '@/lib/auth': { requireUser: async () => ({ id: 'fake-user', interests: ['ゲーム'] }) },
    '@/lib/views': { openSet: () => ({ id: 'fake-unit', concepts: [] }) },
    '@/lib/rate': { allow: async () => true },
    '@/lib/db': { one: async () => { writes++; return { id: 'fake-post' }; }, q: async () => { writes++; } },
  });
  for (const rewrite of [false, true]) {
    for (const free of [false, true]) {
      for (const bad of ['ㅁㄴㅇㄹㅁㄴㅇㄹ', '하하하하하하', '(   )이 좋아', '', '가'.repeat(601)]) {
        const result = await saveConnection({ unitId: 'fake-unit', answers: [bad], free, rewrite });
        assert.ok(result.error);
        assert.equal(writes, 0);
      }
    }
  }
  assert.equal((await saveConnection({ unitId: 'fake-unit', answers: ['게임 속 확률이 궁금해.'], free: true })).error, undefined);
  assert.equal(writes, 1);
  assert.equal((await saveConnection({ unitId: 'fake-unit', answers: ['x²+1'], free: true, rewrite: true })).error, undefined);
  assert.equal(writes, 3);
});
