'use client';
import { useEffect, useRef, type ReactNode } from 'react';

/** 가입 양식을 유지한 채 방침을 읽는다. 비밀번호는 저장하거나 주소에 넣지 않는다. */
export function PrivacyDialog({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    let previousOverflow = '';
    const sync = () => {
      if (window.location.hash === '#privacy') {
        if (!el.open) {
          previousOverflow = document.body.style.overflow;
          el.showModal();
          document.body.style.overflow = 'hidden';
        }
      } else if (el.open) {
        el.close();
        document.body.style.overflow = previousOverflow;
        trigger.current?.focus();
      }
    };
    sync();
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
      if (el.open) {
        el.close();
        document.body.style.overflow = previousOverflow;
      }
    };
  }, []);

  const open = () => {
    window.history.pushState({ ...window.history.state, mathingPrivacy: true }, '', '#privacy');
    window.dispatchEvent(new PopStateEvent('popstate'));
  };
  const close = () => {
    if (window.history.state?.mathingPrivacy) window.history.back();
    else {
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };
  return <>
    <button ref={trigger} type="button" className="link" aria-haspopup="dialog" onClick={open}>개인정보 처리방침 읽기</button>
    <dialog ref={dialog} className="privacy-dialog" aria-labelledby="privacy-dialog-title" onCancel={(event) => { event.preventDefault(); close(); }}>
      <div className="privacy-dialog-head">
        <h2 id="privacy-dialog-title">개인정보 처리방침</h2>
        <button type="button" className="chip" onClick={close} autoFocus>닫고 가입 계속하기</button>
      </div>
      {children}
      <button type="button" className="btn" onClick={close}>닫고 가입 계속하기</button>
    </dialog>
  </>;
}
