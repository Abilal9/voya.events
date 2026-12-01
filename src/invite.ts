import './invite.css';

/**
 * The fallback page for https://voya.events/i/#<token> (Voya B6.2), shown
 * when the app is not installed (or a browser opened the link directly).
 *
 * The token is in the URL fragment, which the browser never sends to any
 * server: it reaches neither this host's logs nor a referrer. The page
 * discloses nothing about the plan: it never calls the Voya API, holds no
 * plan data and loads nothing from third parties. It only builds the
 * `voya://invite/<token>` link; the app checks the invitation itself,
 * after sign-in, under current authorization.
 */
const TOKEN = /^#([A-Za-z0-9_-]{16,128})$/;

const match = window.location.pathname.replace(/\/+$/, '') === '/i' ? TOKEN.exec(window.location.hash) : null;
const open = document.getElementById('open') as HTMLAnchorElement | null;

if (match && open) {
  open.href = `voya://invite/${match[1]}`;
} else {
  // Not an invitation link (also the 404 page): say so plainly.
  document.title = 'Page not found · Voya';
  const set = (id: string, text: string) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  set('eyebrow', 'Voya');
  set('title', 'This page isn’t here');
  set('body', 'The link may be incomplete. If someone sent you an invitation, open the full link they shared.');
  open?.remove();
  document.getElementById('hint')?.remove();
}
