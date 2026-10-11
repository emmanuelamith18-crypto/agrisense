import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail, MessageCircle, Phone } from 'lucide-react';
import { PublicNav, Footer, PAGE_MAX } from '../components/Layout';
import { Button, Card, Input, Reveal, SectionTitle } from '../components/ui';

function Shell({ kicker, title, intro, children }: { kicker: string; title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-cream-50">
      <PublicNav />
      <main className={`mx-auto px-6 py-10 animate-page-in ${PAGE_MAX}`}>
        <Link to="/" className="inline-flex items-center gap-2 rounded-md border border-forest-900/20 bg-white px-3.5 py-2 text-sm font-medium text-forest-900 transition-all hover:border-forest-900 hover:bg-mist-100">
          <ArrowLeft size={16} /> Back to home
        </Link>
        <div className="mt-6 max-w-3xl">
          <SectionTitle kicker={kicker} title={title} sub={intro} />
        </div>
        <div className="mt-8 max-w-3xl space-y-4">{children}</div>
      </main>
      <Footer />
    </div>
  );
}

function Block({ h, children }: { h: string; children: React.ReactNode }) {
  return (
    <Reveal>
      <section className="rounded-lg border border-forest-900/15 bg-white p-6">
        <h2 className="font-display text-xl font-semibold text-forest-900">{h}</h2>
        <div className="mt-2 space-y-2.5 text-[15px] leading-relaxed text-charcoal-600">{children}</div>
      </section>
    </Reveal>
  );
}

export function Terms() {
  return (
    <Shell kicker="Legal · Updated January 2026" title="Terms of use" intro="Plain version: AgriSense is a record-keeping and information tool for your farm. It helps you organise soil readings, costs and market prices. It does not buy your crop, guarantee a price, or replace professional agronomy advice.">
      <Block h="1. What this product is">
        <p>AgriSense is currently a demonstration build. Your account, farms and readings are stored in this browser (localStorage), not on our servers. That means clearing browser data removes your records — export anything important from Reports first.</p>
      </Block>
      <Block h="2. What it is not">
        <p>Mandi prices shown are wholesale figures from Agmarknet / data.gov.in or clearly labelled sample data. They are not retail prices, not a promise of what a trader will pay you, and not a minimum support price (MSP) guarantee. AI advice is general agricultural information, not a prescription. Pesticide doses, in particular, depend on your exact product, crop stage and local rules — always confirm with your agriculture extension officer.</p>
      </Block>
      <Block h="3. Your responsibilities">
        <p>You are responsible for what you enter: correct sowing dates, honest expense figures, and lawful use of any sensor device you connect. Do not enter anyone else's personal data without their permission, and do not use the simulator output as evidence of real field conditions for insurance, credit or legal claims.</p>
      </Block>
      <Block h="4. Accounts and acceptable use">
        <p>One account per person for now. Keep your password to yourself — in this demo build passwords are stored as a simple local hash, so do not reuse a banking password here. Do not attempt to break, scrape or overload the app, and do not upload images you do not have the right to share.</p>
      </Block>
      <Block h="5. Availability and changes">
        <p>We aim to keep the app working but make no uptime promises at this stage. Features, sample data and prices shown may change without notice. If we add server accounts later, we will ask you to migrate and will publish fresh terms before that happens.</p>
      </Block>
      <Block h="6. Liability, honestly put">
        <p>Farming decisions carry real risk — weather, pests, markets. To the extent the law allows, AgriSense is provided as-is and we are not liable for crop loss, financial loss or decisions taken on the basis of demo, sample or AI-generated content. Where consumer law gives you rights that cannot be excluded, those rights are unaffected.</p>
      </Block>
      <Block h="7. Contact">
        <p>Questions about these terms: <Link to="/support" className="font-medium text-forest-800 underline">talk to support</Link>. If you disagree with any of this, please do not use the app.</p>
      </Block>
    </Shell>
  );
}

export function Privacy() {
  return (
    <Shell kicker="Legal · Updated January 2026" title="Privacy policy" intro="Short version: right now your data never leaves your device. There is no tracking, no analytics, no advertising. When we add server storage later, this page will be updated first and you will be asked before anything moves.">
      <Block h="1. What we collect today: nothing on servers">
        <p>This demo stores your profile, farms, expenses and sensor readings in your own browser's local storage under the key <code className="rounded bg-mist-100 px-1.5 py-0.5 text-[13px]">agrisense-db-v1</code>. We do not operate a backend database in this build, so we cannot see, sell or leak what we never receive.</p>
      </Block>
      <Block h="2. What stays on your device">
        <p>Your name and email, farm size and location, crop notes, financial entries, advice history and simulated sensor readings. Clearing site data in your browser deletes all of it. The demo account (<code className="rounded bg-mist-100 px-1.5 py-0.5 text-[13px]">demo@agrisense.in</code>) is seeded locally the same way and is isolated from any other account on that device.</p>
      </Block>
      <Block h="3. Third-party data you choose to connect">
        <p>If you add a <code className="rounded bg-mist-100 px-1.5 py-0.5 text-[13px]">data.gov.in</code> API key, your browser requests mandi prices directly from the government portal. Those requests are governed by the portal's own terms. We do not proxy or log your key in this build — it lives in your environment configuration, never in page URLs.</p>
      </Block>
      <Block h="4. Cookies and analytics">
        <p>No advertising cookies. No cross-site trackers. If we add privacy-respecting analytics later (for example, counting which pages crash on low-end phones), it will be opt-in and described here with an off switch in Settings.</p>
      </Block>
      <Block h="5. Your controls">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Export your records any time from Reports → CSV / print.</li>
          <li>Delete everything: Settings → Danger zone → Clear local data, or clear site data in your browser.</li>
          <li>Correct a farm or entry by editing it where it was created — there is no hidden copy elsewhere.</li>
        </ul>
      </Block>
      <Block h="6. Children and sensitive data">
        <p>AgriSense is intended for adults managing farms. Please do not enter Aadhaar numbers, bank account numbers or passwords into notes fields — expense amounts and dates are all the planner needs.</p>
      </Block>
      <Block h="7. Changes and contact">
        <p>If this policy changes, the date at the top changes and the app's footer keeps linking here. Privacy questions: <Link to="/support" className="font-medium text-forest-800 underline">contact support</Link>.</p>
      </Block>
    </Shell>
  );
}

export function Support() {
  const [sent, setSent] = useState(false);
  const [f, setF] = useState({ name: '', email: '', topic: 'Using the app', message: '' });
  return (
    <div className="min-h-screen bg-cream-50">
      <PublicNav />
      <main className={`mx-auto px-6 py-10 animate-page-in ${PAGE_MAX}`}>
        <Link to="/" className="inline-flex items-center gap-2 rounded-md border border-forest-900/20 bg-white px-3.5 py-2 text-sm font-medium text-forest-900 transition-all hover:border-forest-900 hover:bg-mist-100">
          <ArrowLeft size={16} /> Back to home
        </Link>
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionTitle kicker="Support" title="Talk to a human" sub="Something confusing on screen? A mandi price that looks wrong? Tell us what you were trying to do and what you saw — we reply within two working days, usually faster during sowing season." />
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                { icon: MessageCircle, t: 'In-app message', d: 'Use the form here. It opens your email app — nothing is tracked.' },
                { icon: Mail, t: 'Email', d: 'support@agrisense.in — attach a screenshot if you can.' },
                { icon: Phone, t: 'Phone hours', d: 'Mon–Sat, 10am–5pm IST. Village network? SMS works too.' },
              ].map((c) => (
                <Card key={c.t} className="lift">
                  <c.icon size={20} className="text-forest-700" />
                  <p className="mt-2 font-display text-lg font-semibold">{c.t}</p>
                  <p className="mt-1 text-sm leading-relaxed text-charcoal-600">{c.d}</p>
                </Card>
              ))}
            </div>
            <Card className="mt-4">
              <p className="font-display text-lg font-semibold">Before you write in</p>
              <ul className="mt-2 space-y-2 text-[15px] leading-relaxed text-charcoal-600">
                <li><span className="font-semibold text-charcoal-900">Wrong or old mandi price?</span> Note the commodity, market, and the reporting date on the row — then check Agmarknet directly. Tell us all three and we will trace it.</li>
                <li><span className="font-semibold text-charcoal-900">Sensor gone quiet?</span> Check power and network first, then Soil Monitoring → last-updated time. A gap usually means the device stopped sending, not that the app broke.</li>
                <li><span className="font-semibold text-charcoal-900">Lost your records?</span> If you cleared browser data, local records are gone — this is why Reports → export matters. We cannot recover what was never on a server.</li>
              </ul>
            </Card>
          </div>
          <div className="lg:col-span-5">
            <Card>
              <p className="font-display text-xl font-semibold text-forest-900">Send a message</p>
              {!sent ? (
                <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
                  <Input label="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Meera Yadav" required />
                  <Input label="Email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="you@example.com" required />
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-charcoal-600">Topic</span>
                    <select value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })} className="w-full rounded-md border border-forest-900/20 bg-cream-50 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700">
                      <option>Using the app</option><option>Mandi price looks wrong</option><option>Sensor help</option><option>Privacy or data deletion</option><option>Something else</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-charcoal-600">What happened?</span>
                    <textarea value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} rows={5} required placeholder="I was on the Market page, looking at wheat in Ludhiana, and…" className="w-full rounded-md border border-forest-900/20 bg-cream-50 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700" />
                  </label>
                  <Button type="submit" className="w-full">Send via email</Button>
                  <p className="text-xs leading-relaxed text-charcoal-600">This opens your email app addressed to support@agrisense.in with your message filled in. In this demo nothing is sent automatically.</p>
                </form>
              ) : (
                <div className="mt-4 animate-page-in">
                  <p className="text-[15px] leading-relaxed">Thanks, {f.name || 'friend'}. Your email app should have opened with the message ready to send to <span className="font-semibold">support@agrisense.in</span>. If it did not, just mail us directly and mention “{f.topic}”.</p>
                  <a className="mt-3 inline-flex items-center justify-center gap-2 rounded-md bg-forest-900 px-5 py-2.5 text-sm font-semibold text-cream-50" href={`mailto:support@agrisense.in?subject=${encodeURIComponent(`AgriSense support — ${f.topic}`)}&body=${encodeURIComponent(`${f.message}\n\n— ${f.name} (${f.email})`)}`}>Open email app</a>
                </div>
              )}
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
