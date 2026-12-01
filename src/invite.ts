import './invite.css';

/**
 * The fallback page for https://voya.events/i/<token> (Voya B6.2), shown
 * when the app is not installed (or a browser opened the link directly).
 *
 * It discloses nothing about the plan: it never calls the Voya API, holds no
 * plan data and loads nothing from third parties. The token stays in the
 * address bar and in the custom-scheme link only (the page sends no
 * referrer and is not indexed). The app checks the invitation itself, after
 * sign-in, under current authorization.
 */
const TOKEN = /^\/i\/([A-Za-z0-9_-]{3,64})\/?$/;

const match = TOKEN.exec(window.location.pathname);
const open = document.getElementById('open') as HTMLAnchorElement | null;

if (match && open) {
  open.href = `voya://invite/${match[1]}`;
} else {
  // Not an invitation link (also the GitHub Pages 404 fallback): say so plainly.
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
