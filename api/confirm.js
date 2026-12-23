import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';
import { resultPage, siteUrl, syncAudience } from './_pages.js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);

const resend = new Resend(process.env.RESEND_API_KEY);
const APP_URL = siteUrl();

// Only double opted-in people ever reach the broadcast list: it is filled here,
// at confirmation, and never at sign-up.

export default async function handler(req, res) {
  const { token } = req.query;

  if (!token || typeof token !== 'string' || token.length !== 64) {
    return res.status(400).send(errorPage('Invalid confirmation link.'));
  }

  const { data: entry, error } = await supabase
    .from('waitlist')
    .select('id, email, status, confirmation_token_expires_at, waitlist_position')
    .eq('confirmation_token', token)
    .maybeSingle();

  if (error || !entry) {
    return res.status(404).send(errorPage("It may have been used already. If you've confirmed before, you're still on the list."));
  }

  if (entry.status === 'confirmed') {
    return res.status(200).send(successPage(entry.waitlist_position, true));
  }

  if (entry.status === 'unsubscribed') {
    return res.status(400).send(errorPage('This email has been unsubscribed. Sign up again at forgefit.fitness.'));
  }

  // Check token expiry (24 hours)
  const expiresAt = new Date(entry.confirmation_token_expires_at);
  if (Date.now() > expiresAt.getTime()) {
    // Clean up expired entry
    await supabase.from('waitlist').delete().eq('id', entry.id);
    return res.status(410).send(errorPage('This confirmation link has expired. Please sign up again at forgefit.fitness.'));
  }

  // Confirm the entry
  const { error: updateError } = await supabase
    .from('waitlist')
    .update({
      status: 'confirmed',
      confirmation_timestamp: new Date().toISOString(),
      // The token stays, so opening the link twice (or after an email scanner
      // has) says "you're already in" instead of showing an error.
      confirmation_token_expires_at: null,
    })
    .eq('id', entry.id);

  if (updateError) {
    console.error('Confirmation update error:', updateError);
    return res.status(500).send(errorPage('Something went wrong. Please try again.'));
  }

  // Now that consent is confirmed, add them to the broadcast audience.
  await syncAudience(resend, entry.email, false);

  return res.status(200).send(successPage(entry.waitlist_position, false));
}

function successPage(position, alreadyConfirmed) {
  return resultPage({
    title: "You're in | ForgeFit",
    heading: alreadyConfirmed ? "You're already in." : "You're in.",
    number: position,
    message: "Your spot is locked in. We'll email you the moment your TestFlight invite is ready.",
    ember: true,
    share: true,
    appUrl: APP_URL,
  });
}

function errorPage(message) {
  return resultPage({ title: 'Waitlist | ForgeFit', heading: "That link didn't work.", message, appUrl: APP_URL });
}
