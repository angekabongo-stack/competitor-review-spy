import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { FACEBOOK_POOL } from '@/lib/email-sequences/facebook-pool';
import { rotationEmailIndexes, rotationPassComplete } from '@/lib/facebook-rotation';
import { paidReportEmails, stopSalesEmails } from '@/lib/email-audience';
import { bearerAuthorized } from '@/lib/security';

function upcomingSlots(): Date[] {
  const now = new Date();
  return [1, 3, 5].map((offset) => {
    const d = new Date(now);
    d.setUTCDate(now.getUTCDate() + offset);
    d.setUTCHours(15, 0, 0, 0);
    return d;
  });
}

export async function GET(req: NextRequest) {
  if (!bearerAuthorized(req, 'CRON_SECRET')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = getServiceSupabase();
  const poolLength = FACEBOOK_POOL.length;

  const { data: leads, error } = await supabase
    .from('facebook_leads')
    .select('id, email, name, last_scheduled_index')
    .eq('unsubscribed', false)
    .eq('finished', false);

  if (error) {
    console.error('facebook-sequence cron skipped:', error.message);
    return NextResponse.json({ scheduled: 0, skipped: true });
  }

  if (!leads || leads.length === 0) {
    return NextResponse.json({ scheduled: 0, message: 'No active leads' });
  }

  const buyers = await paidReportEmails(leads.map((lead) => lead.email).filter(Boolean));
  const slots = upcomingSlots();
  let scheduled = 0;
  let stopped = 0;

  for (const lead of leads) {
    if (!lead.email) continue;

    if (buyers.has(lead.email.trim().toLowerCase())) {
      await stopSalesEmails(lead.email);
      stopped++;
      continue;
    }

    const indexes = rotationEmailIndexes(lead.last_scheduled_index, slots.length, poolLength);
    if (indexes.length === 0) {
      // One pass is already scheduled. Do not insert more rows.
      // Pending rows already in facebook_scheduled_emails stay pending.
      await supabase.from('facebook_leads').update({ finished: true }).eq('id', lead.id);
      stopped++;
      continue;
    }

    const rows = indexes.map((emailIndex, i) => ({
      lead_id: lead.id,
      email_index: emailIndex,
      send_at: slots[i].toISOString(),
      status: 'pending',
    }));

    const { error: insertErr } = await supabase.from('facebook_scheduled_emails').insert(rows);
    if (insertErr) {
      console.error(`schedule error for ${lead.email}:`, insertErr.message);
      continue;
    }

    const last = indexes[indexes.length - 1];
    await supabase
      .from('facebook_leads')
      .update({
        last_scheduled_index: last,
        ...(rotationPassComplete(last, poolLength) ? { finished: true } : {}),
      })
      .eq('id', lead.id);

    scheduled += rows.length;
  }

  return NextResponse.json({ leads: leads.length, scheduled, stopped });
}
