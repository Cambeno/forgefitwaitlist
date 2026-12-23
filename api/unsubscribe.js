import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';
import { resultPage, siteUrl, syncAudience } from './_pages.js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);

const APP_URL = siteUrl();

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  const { token } = req.query;

  if (!token || typeof token !== 'string' || token.length !== 64) {
    return res.status(400).send(page('Invalid unsubscribe link.', true));
  }

  const { data: entry, error } = await supabase
    .from('waitlist')
    .select('id, email, status, unsubscribed_at')
    .eq('unsubscribe_token', token)
    .maybeSingle();

  if (error || !entry) {
    return res.status(404).send(page('This unsubscribe link is invalid.', true));
  }

  if (entry.unsubscribed_at) {
    return res.status(200).send(page('You\'ve already been unsubscribed. You won\'t receive any more emails from ForgeFit.', false));
  }

  const { error: updateError } = await supabase
    .from('waitlist')
    .update({
      status: 'unsubscribed',
      unsubscribed_at: new Date().toISOString(),
    })
    .eq('id', entry.id);

  if (updateError) {
    console.error('Unsubscribe update error:', updateError);
    return res.status(500).send(page('Something went wrong. Please try again or email hello@forgefit.fitness.', true));
  }

  await syncAudience(resend, entry.email, true);

  return res.status(200).send(page('You\'ve been unsubscribed from ForgeFit emails. You won\'t hear from us again.', false));
}

function page(message, isError) {
  return resultPage({
    title: 'Unsubscribe | ForgeFit',
    heading: isError ? "That link didn't work." : "You're unsubscribed.",
    message,
    appUrl: APP_URL,
  });
}
