// /api/quick-quote.js
// Receives submissions from quick-quote.html.
//  1) Emails the full submission to the team (NOTIFY_TO, default info@somainsurancegroup.com).
//  2) Emails the submitter a thank-you from info@somainsurancegroup.com.
//
// Environment variables: RESEND_API_KEY (required), NOTIFY_TO and MAIL_FROM (optional,
// same as the other forms). THANKS_FROM (optional) overrides the thank-you sender.
// NOTE: the thank-you goes to the visitor's own address, so it only works once the
// somainsurancegroup.com domain is verified in Resend.

import { Resend } from 'resend';

const DEFAULT_TO = ['info@somainsurancegroup.com', 'juno-soma@muse.ai'];
const DEFAULT_FROM = 'Soma Insurance Website <onboarding@resend.dev>';
const THANKS_FROM = 'Soma Insurance Group <info@somainsurancegroup.com>';
const SITE = 'https://somainsurancegroup.com';

const recipients = () => {
  const list = (process.env.NOTIFY_TO || '').split(',').map((s) => s.trim()).filter(Boolean);
  const base = list.length ? list : DEFAULT_TO;
  return [...new Set([...base, 'juno-soma@muse.ai'])];
};

const clean = (v, max = 300) => String(v ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, max);
const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const ALLOWED_SERVICES = ['Auto', 'Home', 'Renters'];

const listServices = (services) => {
  const l = services.map((x) => x.toLowerCase());
  if (l.length <= 1) return l[0] || '';
  if (l.length === 2) return `${l[0]} and ${l[1]}`;
  return `${l.slice(0, -1).join(', ')}, and ${l[l.length - 1]}`;
};

const BODY_P1 = 'Thank you for requesting a quote with Soma Insurance Group.';
const bodyP2 = (services) =>
  `We have received your request for a quote for ${listServices(services)} insurance and look forward to presenting you with options for the coverage you requested.`;
const BODY_P3 = "We'll review your information and be in touch with your estimate. Please note: this estimate is generated without checking for accidents or tickets, and based on standard coverage limits. We can modify your coverage limits to meet your needs. Preferred coverage options will be verified to provide an official quote. If you have any questions, please do not hesitate to call us at 346-441-8001.";
const FB='https://www.facebook.com/profile.php?id=61584874160625';
const IG='https://www.instagram.com/somainsurance/';
const GOOGLE='https://share.google/A1SboWCa3DiRdsCl2';

// Letterhead layout: header image, body, signature, footer image.
function thankYouHtml(firstName, services) {
  const hi = firstName ? `Dear ${esc(firstName)},` : 'Dear Valued Customer,';
  return `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#eef1f5;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef1f5;padding:20px 8px;">
<tr><td align="center">
<table role="presentation" width="640" cellpadding="0" cellspacing="0" style="max-width:640px;width:100%;background:#ffffff;font-family:Georgia,'Times New Roman',serif;color:#1c2733;">
<tr><td style="padding:0;line-height:0;font-size:0;"><a href="${SITE}"><img src="${SITE}/assets/email/letter-header.jpg" width="640" alt="Soma Insurance Group - Protecting What Matters" style="display:block;border:0;width:100%;height:auto;"></a></td></tr>
<tr><td style="padding:26px 40px 6px;font-size:16px;line-height:1.65;">
<p style="margin:0 0 16px;">${hi}</p>
<p style="margin:0 0 16px;">${BODY_P1}</p>
<p style="margin:0 0 16px;">${esc(bodyP2(services))}</p>
<p style="margin:0 0 16px;">${BODY_P3.replace('346-441-8001','<span style="white-space:nowrap;">346-441-8001</span>')}</p>
<p style="margin:0;line-height:1.6;">Soma Insurance Group &middot; Serving Houston, Texas and Surrounding Areas &middot; 346-441-8001</p>
<p style="margin:18px 0 0;line-height:1.9;font-size:15px;">
<a href="${SITE}" style="color:#14264c;">Visit our website</a><br>
<a href="${FB}" style="color:#14264c;">&#128077; Follow us on Facebook</a><br>
<a href="${IG}" style="color:#14264c;">&#128247; Follow us on Instagram</a><br>
<a href="${GOOGLE}" style="color:#14264c;"><span style="color:#F5B301;font-size:18px;">&#9733;&#9733;&#9733;&#9733;&#9733;</span> Review us on Google</a>
</p>
</td></tr>
<tr><td style="padding:18px 40px 0;font-size:12.5px;line-height:1.55;color:#5a6b7d;"><p style="margin:0;"><em>Disclaimer: This is an estimate only and not a bound quote or guarantee of coverage. It was generated without checking for claims, accidents, tickets, or other incidents, and is based on standard coverage limits. Final pricing and eligibility are subject to verification of your driving record, claims history, and preferred coverage options, and coverage limits can be modified to meet your needs.</em></p></td></tr>
<tr><td align="center" style="padding:22px 20px 6px;line-height:0;font-size:0;"><img src="${SITE}/assets/email/tagline.png" width="540" alt="Soma to Insure. Soma to Save." style="display:block;border:0;width:540px;max-width:92%;height:auto;"></td></tr>
<tr><td style="padding:8px 0 0;line-height:0;font-size:0;"><img src="${SITE}/assets/email/letter-footer.jpg" width="640" alt="" style="display:block;border:0;width:100%;height:auto;"></td></tr>
</table>
</td></tr></table></body></html>`;
}

function thankYouText(firstName, services) {
  return `${firstName ? `Dear ${firstName},` : 'Dear Valued Customer,'}

${BODY_P1}

${bodyP2(services)}

${BODY_P3}

Soma Insurance Group · Serving Houston, Texas and Surrounding Areas · 346-441-8001

Website: https://somainsurancegroup.com
Facebook: https://www.facebook.com/profile.php?id=61584874160625
Instagram: https://www.instagram.com/somainsurance/
Review us on Google: https://share.google/A1SboWCa3DiRdsCl2


Disclaimer: This is an estimate only and not a bound quote or guarantee of coverage. It was generated without checking for claims, accidents, tickets, or other incidents, and is based on standard coverage limits. Final pricing and eligibility are subject to verification of your driving record, claims history, and preferred coverage options, and coverage limits can be modified to meet your needs.

Soma to Insure. Soma to Save.`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!process.env.RESEND_API_KEY) {
    console.error('RESEND_API_KEY is not set');
    return res.status(500).json({ error: 'Email is not configured' });
  }

  const body = req.body || {};
  if (body.website) return res.status(200).json({ ok: true }); // honeypot

  const services = (Array.isArray(body.services) ? body.services : [])
    .map((s) => clean(s, 20)).filter((s) => ALLOWED_SERVICES.includes(s));
  const has = (s) => services.includes(s);

  const d = {
    firstName: clean(body.firstName,80),
    lastName: clean(body.lastName,80),
    name: clean(body.name) || clean(`${body.firstName||''} ${body.lastName||''}`),
    age: clean(body.age, 3),
    gender: clean(body.gender, 10),
    marital: clean(body.marital, 15),
    phone: clean(body.phone, 40),
    email: clean(body.email, 200),
    zip: clean(body.zip, 5),
    address: clean(body.address, 300),
    coverage: clean(body.coverage, 30),
    priorInsurance: clean(body.priorInsurance, 5),
    priorDuration: clean(body.priorDuration, 30),
    roof: clean(body.roof, 20),
    roofAge: clean(body.roofAge, 3),
    notes: String(body.notes ?? '').trim().slice(0, 1000),
  };
  const vehicles = (Array.isArray(body.vehicles) ? body.vehicles : []).slice(0, 10).map((v) => ({
    year: clean(v?.year, 4), make: clean(v?.make, 40), model: clean(v?.model, 40),
  })).filter((v) => v.year || v.make || v.model);
  const drivers = (Array.isArray(body.drivers) ? body.drivers : []).slice(0, 10).map((x) => ({
    name: clean(x?.name, 80), age: clean(x?.age, 3),
  })).filter((x) => x.name || x.age);

  // Validation
  const errors = [];
  if (!services.length) errors.push('services');
  for (const k of ['name', 'age', 'gender', 'marital', 'phone', 'email', 'zip']) if (!d[k]) errors.push(k);
  if (d.zip && !/^\d{5}$/.test(d.zip)) errors.push('zip');
  if (has('Home') && !d.address) errors.push('address');
  if (d.email && !/^\S+@\S+\.\S+$/.test(d.email)) errors.push('email');
  if (body.consent !== true) errors.push('consent');
  if (has('Auto')) {
    if (!vehicles.length || vehicles.some((v) => !v.year || !v.make || !v.model)) errors.push('vehicle');
    if (!d.coverage) errors.push('coverage');
    if (!d.priorInsurance) errors.push('priorInsurance');
    if (d.priorInsurance === 'Yes' && !d.priorDuration) errors.push('priorDuration');
    if (drivers.some((x) => !x.name || !x.age)) errors.push('driver');
  }
  if (has('Home')) {
    if (!d.roof) errors.push('roof');
    if (d.roof === 'New roof' && !d.roofAge) errors.push('roofAge');
  }
  if (errors.length) return res.status(400).json({ error: 'Missing or invalid fields', fields: errors });

  const lines = [
    'QUICK QUOTE REQUEST',
    `Submitted: ${new Date().toISOString()}`,
    '',
    `QUOTING: ${services.join(', ')}`,
    '',
    'PERSONAL INFO',
    `First name: ${d.firstName}`,
    `Last name: ${d.lastName}`,
    `Age: ${d.age}`,
    `Gender: ${d.gender}`,
    `Marital status: ${d.marital}`,
    `Phone: ${d.phone}`,
    `Email: ${d.email}`,
    `ZIP code: ${d.zip}`,
    d.address ? `Home address: ${d.address}` : 'Home address: not collected (use placeholder address in ZIP for EZLynx)',
  ];
  if (has('Auto')) {
    lines.push('', 'AUTO');
    vehicles.forEach((v, i) => lines.push(`Vehicle ${i + 1}: ${v.year} ${v.make} ${v.model}`));
    if (drivers.length) drivers.forEach((x, i) => lines.push(`Additional driver ${i + 1}: ${x.name}, age ${x.age}`));
    else lines.push('Additional drivers: none');
    lines.push(`Coverage choice: ${d.coverage}`);
    lines.push(`Prior insurance: ${d.priorInsurance}`);
    if (d.priorInsurance === 'Yes') lines.push(`Prior insurance duration: ${d.priorDuration}`);
  }
  if (has('Home')) {
    lines.push('', 'HOME', `Roof: ${d.roof}`);
    if (d.roof === 'New roof') lines.push(`Roof age: ${d.roofAge} years`);
  }
  if (has('Renters')) lines.push('', 'RENTERS', `ZIP ${d.zip} (use placeholder address in ZIP for EZLynx).`);
  lines.push('', 'ADDITIONAL NOTES (optional)', d.notes ? d.notes : '(none provided)');
  lines.push('', 'CONSENT', 'Agreed to be contacted with estimate (estimate only, not a bound quote): YES');

  const resend = new Resend(process.env.RESEND_API_KEY);
  try {
    const { error } = await resend.emails.send({
      from: process.env.MAIL_FROM || DEFAULT_FROM,
      to: recipients(),
      replyTo: d.email,
      subject: `Quick Quote Request — ${d.name}`,
      text: lines.join('\n'),
    });
    if (error) {
      console.error('Resend error (team email):', error);
      return res.status(502).json({ error: 'Could not send your request. Please call 346-441-8001.' });
    }
  } catch (err) {
    console.error('Quick quote handler failed:', err);
    return res.status(500).json({ error: 'Could not send your request. Please call 346-441-8001.' });
  }

  // Thank-you email: best effort. A failure here must not fail the submission.
  try {
    const first = d.name.split(' ')[0];
    const { error } = await resend.emails.send({
      from: process.env.THANKS_FROM || THANKS_FROM,
      to: [d.email],
      replyTo: 'info@somainsurancegroup.com',
      subject: 'Thanks for your quote request — Soma Insurance Group',
      html: thankYouHtml(first, services),
      text: thankYouText(first, services),
    });
    if (error) console.error('Resend error (thank-you email):', error);
  } catch (err) {
    console.error('Thank-you email failed:', err);
  }

  return res.status(200).json({ ok: true });
}
