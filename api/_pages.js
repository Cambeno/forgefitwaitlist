/**
 * Shared look for everything the waitlist sends outside the Astro site: the
 * confirm / unsubscribe result pages and the confirmation email.
 * (Vercel ignores files starting with `_`, so this never becomes an endpoint.)
 */

/**
 * The site's address. Trimmed because the Vercel variable was saved with a
 * trailing line break, which ended up inside every link in every email.
 */
export function siteUrl() {
  return (process.env.APP_URL || 'https://www.forgefit.fitness').trim().replace(/\/+$/, '');
}

/**
 * Put an address on the Resend broadcast list, or take it off. Resend returns
 * errors instead of throwing, so check for them. Never fails the request: the
 * waitlist table is the source of truth.
 */
export async function syncAudience(resend, email, unsubscribed) {
  const audienceId = process.env.RESEND_AUDIENCE_ID?.trim();
  if (!audienceId) return;
  try {
    // Someone rejoining is already a contact, marked unsubscribed, and create()
    // won't change that. So update first, and create only if they're new.
    const { error } = await resend.contacts.update({ audienceId, email, unsubscribed });
    if (!error) return;
    if (unsubscribed) throw error;
    const made = await resend.contacts.create({ audienceId, email, unsubscribed: false });
    if (made.error) throw made.error;
  } catch (err) {
    console.error('[WAITLIST] Resend audience sync failed (non-fatal)', err);
  }
}

/** Full-page result. `ember: false` for errors and unsubscribes. */
export function resultPage({ title, heading, number, message, ember = false, share = false, appUrl }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="robots" content="noindex" />
  <meta name="theme-color" content="#060705" />
  <title>${title}</title>
  <link rel="icon" href="/favicon.ico" sizes="48x48" />
  <style>
    @font-face { font-family: Archivo; font-weight: 900; src: url(/fonts/archivo-900.woff2) format('woff2'); font-display: swap; }
    @font-face { font-family: Barlow; font-weight: 500; src: url(/fonts/barlow-500.woff2) format('woff2'); font-display: swap; }
    :root { color-scheme: dark; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font: 500 18px/1.5 Barlow, -apple-system, system-ui, sans-serif;
      color: #f4f4f6;
      background: #060705;
      min-height: 100vh; min-height: 100svh;
      display: grid; place-items: center;
      padding: 32px 24px 48px;
      text-align: center;
      overflow-x: hidden;
    }
    ${ember ? 'body { background: radial-gradient(90% 60% at 50% 30%, rgba(92,130,26,.38), transparent 100%), #060705; }' : ''}
    main { width: 100%; max-width: 520px; }
    .ember {
      display: block; width: min(330px, 40svh, 86vw); aspect-ratio: 4 / 5; object-fit: cover;
      margin: -20px auto -34px; mix-blend-mode: screen;
      -webkit-mask-image: radial-gradient(50% 58% at 50% 52%, #000 60%, transparent 100%);
      mask-image: radial-gradient(50% 58% at 50% 52%, #000 60%, transparent 100%);
      transform-origin: 50% 84%;
      animation: ignite 1.1s cubic-bezier(.16, 1, .3, 1);
    }
    @keyframes ignite { from { transform: scale(.55, .3); filter: brightness(2.2); } }
    .num { font: 900 clamp(110px, 34vw, 176px)/.86 Archivo, system-ui, sans-serif; letter-spacing: -.06em; color: #b5f23d; margin-left: -.06em; }
    h1 { font: 900 clamp(34px, 9vw, 52px)/1 Archivo, system-ui, sans-serif; letter-spacing: -.035em; margin-top: 18px; }
    .msg { color: #b9beb0; margin: 16px auto 0; max-width: 36ch; text-wrap: pretty; }
    .row { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 30px; }
    .btn {
      font: 900 16px/1 Archivo, system-ui, sans-serif; letter-spacing: -.01em;
      display: inline-flex; align-items: center; min-height: 54px; padding: 0 26px;
      border-radius: 15px; border: 0; cursor: pointer; text-decoration: none;
      color: #0a0a0c; background: #b5f23d; transition: background .15s, transform .15s;
    }
    .btn:hover { background: #c9ff5c; }
    .btn:active { transform: scale(.97); }
    .btn.quiet { color: #f4f4f6; background: rgba(255,255,255,.09); }
    .btn.quiet:hover { background: rgba(255,255,255,.15); }
    :focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
    @media (prefers-reduced-motion: reduce) { .ember { animation: none; } }
  </style>
</head>
<body>
  <main>
    ${ember ? `<video class="ember" autoplay muted loop playsinline poster="/ember/ember-poster.webp" aria-hidden="true">
      <source src="/ember/ember.webm" type="video/webm" /><source src="/ember/ember.mp4" type="video/mp4" />
    </video>` : ''}
    ${number ? `<p class="num">#${Number(number)}</p>` : ''}
    <h1>${heading}</h1>
    <p class="msg">${message}</p>
    <div class="row">
      ${share ? '<button class="btn" type="button" id="share">Bring a training partner</button>' : ''}
      <a class="btn ${share ? 'quiet' : ''}" href="${appUrl}">Back to ForgeFit</a>
    </div>
  </main>
  ${ember ? `<script>
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelector('.ember').pause();
  </script>` : ''}
  ${share ? `<script>
    document.getElementById('share').addEventListener('click', async function () {
      var d = { title: 'ForgeFit', text: "I'm on the ForgeFit waitlist. Come train.", url: 'https://www.forgefit.fitness' };
      try {
        if (navigator.share) await navigator.share(d);
        else { await navigator.clipboard.writeText(d.url); this.textContent = 'Link copied'; }
      } catch (e) {}
    });
  </script>` : ''}
</body>
</html>`;
}

const ASSETS = 'https://www.forgefit.fitness/ember';

/**
 * Double opt-in email.
 *
 * Gmail's iOS dark mode inverts any email it can, including ones that are
 * already dark: the old version arrived white with forest-green type. Three
 * things stop that here:
 *  - every dark surface is also a flat linear-gradient, which Gmail won't invert
 *  - text sits in .gs/.gd, a screen + difference blend pair that turns Gmail's
 *    inverted text back to white (`u + .body` only matches inside Gmail)
 *  - anything lime (the flame, the button) is an image
 */
export function confirmationEmail({ position, confirmUrl, unsubUrl, appUrl }) {
  const n = Number(position);
  const bg = 'background-color:#0a0c07;background-image:linear-gradient(#0a0c07,#0a0c07);';
  const sans = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;";
  const heavy = "font-family:'Archivo Black','Arial Black',-apple-system,Helvetica,Arial,sans-serif;font-weight:900;";
  const text = (inner) => `<div class="gs"><div class="gd">${inner}</div></div>`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="color-scheme" content="dark" />
  <meta name="supported-color-schemes" content="dark" />
  <title>You're #${n}. Confirm your spot.</title>
  <style>
    :root { color-scheme: dark; supported-color-schemes: dark; }
    body { margin: 0 !important; padding: 0 !important; }
    u + .body .gs { background: #000; mix-blend-mode: screen; }
    u + .body .gd { background: #000; mix-blend-mode: difference; }
    @media (max-width: 480px) { .num { font-size: 112px !important; } .pad { padding-left: 24px !important; padding-right: 24px !important; } }
  </style>
</head>
<body class="body" bgcolor="#0a0c07" style="margin:0;padding:0;${bg}">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">One tap and your spot is locked in. The link works for 24 hours.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0a0c07" style="${bg}">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
        <tr><td align="center" style="padding:28px 0 0;">
          <a href="${confirmUrl}" style="text-decoration:none;"><img src="${ASSETS}/ember-email.gif" width="300" height="340" alt="Ember, the ForgeFit flame" style="display:block;border:0;width:300px;height:340px;" /></a>
        </td></tr>
        <tr><td class="pad" align="center" style="padding:0 40px;color:#ffffff;">
          ${text(`<p class="num" style="margin:0;${heavy}font-size:136px;line-height:1;letter-spacing:-8px;color:#ffffff;">#${n}</p>
          <p style="margin:14px 0 0;${heavy}font-size:30px;line-height:1.12;letter-spacing:-1px;color:#ffffff;">That's your spot.<br />Lock it in.</p>
          <p style="margin:16px 0 0;${sans}font-size:17px;line-height:1.5;color:#ffffff;">Confirm your email and we'll tell you the moment your ForgeFit invite is ready.</p>`)}
        </td></tr>
        <tr><td class="pad" align="center" style="padding:28px 40px 0;">
          <a href="${confirmUrl}" style="display:inline-block;text-decoration:none;"><img src="${ASSETS}/confirm-button.png" width="280" height="60" alt="Confirm my spot" style="display:block;border:0;width:280px;height:60px;border-radius:16px;background-color:#b5f23d;color:#0a0a0c;${heavy}font-size:18px;line-height:60px;text-align:center;" /></a>
        </td></tr>
        <tr><td class="pad" align="center" style="padding:22px 40px 0;color:#ffffff;">
          ${text(`<p style="margin:0;${sans}font-size:14px;line-height:1.5;color:#c4c4c4;">The link works for 24 hours. Button not working? <a href="${confirmUrl}" style="color:#ffffff;text-decoration:underline;">Open the link here</a>.</p>`)}
        </td></tr>
        <tr><td class="pad" align="center" style="padding:52px 40px 44px;color:#ffffff;">
          ${text(`<p style="margin:0;${sans}font-size:12px;line-height:1.6;color:#a0a0a0;">You signed up at <a href="${appUrl}" style="color:#a0a0a0;">forgefit.fitness</a>. Wasn't you? Ignore this and nothing happens.<br /><a href="${unsubUrl}" style="color:#a0a0a0;">Unsubscribe</a> &middot; ForgeFit, Campbell Blair, Australia</p>`)}
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const plain = `You're #${n} on the ForgeFit waitlist.

Confirm your spot (the link works for 24 hours):
${confirmUrl}

We'll email you the moment your invite is ready.

You signed up at forgefit.fitness. Wasn't you? Ignore this and nothing happens.
Unsubscribe: ${unsubUrl}
ForgeFit, Campbell Blair, Australia`;

  return { subject: `You're #${n}. Confirm your ForgeFit spot.`, html, text: plain };
}
