import { FRAME_BLANK, MAX_ANSWER } from './constants.ts';

/** 명백한 미완성 입력만 확인한다. 짧은 문장이나 수식의 정확성은 평가하지 않는다. */
export function answerProblem(answers: string[]): string | null {
  const text = answers.map((a) => a.normalize('NFC').trim());
  if (!text.some(Boolean)) return '한 줄이라도 써 줘.';
  if (text.some((a) => a.length > MAX_ANSWER)) return `한 칸에 ${MAX_ANSWER}자까지 쓸 수 있어.`;
  for (let i = 0; i < text.length; i++) {
    const a = text[i];
    if (!a) continue;
    const where = text.length > 1 ? `${i + 1}번째 칸에 ` : '';
    if (a.includes(FRAME_BLANK)) return `${where}아직 채우지 않은 빈칸이 있어. 채우거나 지워 줘.`;
    const compact = a.replace(/\s/gu, '');
    // 완성된 글자 없이 한글 자모만 나열한 경우. 숫자·영문 변수·수식에는 적용하지 않는다.
    if (/^[\p{Script=Hangul}\p{P}\p{S}]+$/u.test(compact) && /[\u1100-\u11ff\u3130-\u318f\ua960-\ua97f\ud7b0-\ud7ff]/u.test(compact) && !/[가-힣]/u.test(compact)) {
      return `${where}자음과 모음만 있어. 떠오른 생각을 짧은 문장으로 써 줘. 막히면 문장 틀을 써 봐.`;
    }
    // 한글 한 글자를 여섯 번 이상 반복한 글만 제한한다. 본문 속 강조와 수식은 허용한다.
    if (/^([가-힣])\1{5,}[.!?~…]*$/u.test(compact)) {
      return `${where}같은 글자만 반복되어 있어. 네 관심사와 연결한 생각을 한 줄 써 줘.`;
    }
  }
  return null;
}
