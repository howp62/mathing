'use client';
import { useState } from 'react';

/** 복구 코드는 이 화면에서 한 번만 보여 준다. 서버에는 섞어서(해시)만 남는다 */
export function RecoveryCode({ code, title }: { code: string; title: string }) {
  const [message, setMessage] = useState('');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setMessage('코드를 복사했어. 너만 볼 수 있는 곳에 보관해 둬.');
    } catch {
      setMessage('복사하지 못했어. 코드 부분을 길게 눌러 복사하거나 공책에 적어 둬.');
    }
  };
  return (
    <div>
      <div className="top"><span className="ttl">{title}</span></div>
      <h1>복구 코드를 꼭 저장해 둬</h1>
      <p className="sub">이메일을 받지 않아서, 비밀번호를 잊으면 이 코드와 별명으로 다시 정할 수 있어. <b>지금 한 번만</b> 보여 줘.</p>
      <div className="code" aria-label="복구 코드">{code}</div>
      <button type="button" className="btn ghost" onClick={copy}>코드 복사하기</button>
      <p role="status" className="muted">{message}</p>
      <p className="msg warn">너만 볼 수 있는 곳에 적어 둬. 다른 사람에게 보여 주지 마. 비밀번호와 이 코드를 모두 잃어버리면 계정을 되찾을 수 없어.</p>
      <div className="foot"><a className="btn" href="/home">코드 보관했어, 시작하기</a></div>
    </div>
  );
}
