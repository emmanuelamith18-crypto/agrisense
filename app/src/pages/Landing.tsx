import { Link } from 'react-router-dom';
import { Sprout, Droplets, BrainCircuit, Wallet, TrendingUp, ArrowRight, Check, Leaf, MonitorDot, Calculator, BellRing } from 'lucide-react';
import { PublicNav, Footer, PAGE_MAX } from '../components/Layout';
import { Button, Card, SectionTitle, Badge, Reveal } from '../components/ui';

const VALUES = [
  {
    icon: Droplets,
    t: 'Know what your soil is doing',
    d: 'Moisture, temperature and pH from a small sensor in your field. If the reading is live we say so. If it is a test reading, we say that too — no guessing.',
  },
  {
    icon: BrainCircuit,
    t: 'Advice that starts from your farm',
    d: 'Tell us your crop, soil and what you are seeing in the field. You get a plain plan for water, fertiliser and what to watch next. Until our AI key is connected, it runs in a clearly marked demo mode.',
  },
  {
    icon: Wallet,
    t: 'See where the money actually goes',
    d: 'Seeds, fertiliser, labour, diesel — punched in once, totalled in rupees. Cost per acre, break-even price, and which crop paid for itself last season.',
  },
  {
    icon: TrendingUp,
    t: 'Check the mandi before you load the trolley',
    d: 'Official Agmarknet / data.gov.in prices with the market name, date and source on every row. Sample numbers until you add an API key — never passed off as today\u2019s rate.',
  },
];

const STEPS = [
  ['Tell us about your farm', 'Name, district, size, soil if you know it. Two minutes, and you can skip anything you are unsure of.'],
  ['Add a crop or connect a sensor', 'Type in your sowing date by hand, or stick our simulator on first to see how readings look.'],
  ['Look at one screen', 'Soil, tasks, money and nearby mandi rates sit together, so you are not jumping between notebooks.'],
  ['Do the next small thing', 'One recommendation at a time — irrigate, top-dress, or just go look at the field.'],
  ['Come back after the week', 'Mark tasks done, add what you spent, and the picture gets sharper for next season.'],
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-cream-50">
      <PublicNav />

      {/* Hero — asymmetric split, flat ink panel */}
      <section className="border-b border-forest-900/15 bg-forest-950 text-white">
        <div className={`grid gap-10 px-6 py-16 sm:py-20 md:grid-cols-12 md:items-center ${PAGE_MAX} mx-auto`}>
          <div className="md:col-span-7 animate-fade-up">
            <p className="inline-flex items-center gap-2 rounded-sm border border-white/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-300">
              <Leaf size={13} /> Built for smallholders · Works on a budget phone
            </p>
            <h1 className="mt-5 font-display text-5xl font-medium leading-[1.05] sm:text-6xl lg:text-[5.2rem]">
              Smarter farming starts with <em className="text-amber-300">better insights.</em>
            </h1>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-white/70">
              AgriSense keeps four things in one place: your soil readings, crop notes,
              farm expenses, and mandi prices — so the decision you take on Sunday
              morning is based on something, not a hunch.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button to="/signup">Get started <ArrowRight size={16} /></Button>
              <Link to="#features" className="inline-flex items-center rounded-md border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:border-white/60 hover:bg-white/5">See what it does</Link>
            </div>
            <p className="mt-6 border-t border-white/15 pt-4 text-xs tracking-wide text-white/50">
              Rice, wheat and maize planners&ensp;·&ensp;Rupees throughout&ensp;·&ensp;No sensor needed to begin
            </p>
          </div>
          <div className="md:col-span-5 animate-fade-up stagger-2">
            <div className="rounded-lg border border-white/15 bg-white/[0.04] p-5">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/50">Yesterday on a demo farm</p>
                <Badge tone="accent">Demo</Badge>
              </div>
              <div className="mt-4 divide-y divide-white/10 border-y border-white/10">
                {[
                  ['Soil moisture', '34.5%', 'Test reading · Sensor 001', 'text-amber-300'],
                  ['Soil temp', '27.2°C', 'Test reading · Sensor 001', 'text-white'],
                  ['Soil pH', '6.4', 'Comfortable for wheat', 'text-white/80'],
                ].map(([k, v, s, c]) => (
                  <div key={k} className="flex items-baseline justify-between py-3">
                    <div><p className="text-[11px] uppercase tracking-wider text-white/50">{k}</p>
                      <p className="text-[11px] text-white/40">{s}</p></div>
                    <p className={`font-display text-3xl font-semibold ${c}`}>{v}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4">
                <p className="text-xs text-white/50">Season estimate — wheat, 2 acres</p>
                <p className="font-display text-4xl font-semibold text-amber-300">₹18,400</p>
                <p className="mt-1 text-[11px] text-white/40">Revenue minus recorded costs so far. Check it in the planner.</p>
                <div className="mt-2 h-1.5 bg-white/10"><div className="h-full w-2/3 bg-amber-400 transition-all duration-700" /></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values — editorial ledger */}
      <section id="features" className={`mx-auto px-6 py-16 ${PAGE_MAX}`}>
        <Reveal>
          <div className="md:grid md:grid-cols-12 md:items-end md:gap-8">
            <div className="md:col-span-7">
              <SectionTitle kicker="Why AgriSense" title="Four jobs, one notebook" sub="Most farm apps do one thing well and ignore the rest. We do four ordinary things carefully: soil, advice, money and markets — written for people who farm, not people who buy farm software." />
            </div>
            <p className="mt-3 max-w-md text-[15px] leading-relaxed text-charcoal-600 md:col-span-5">
              Nothing here pretends to be magic. If data is missing or old,
              the screen tells you. That honesty is the whole point.
            </p>
          </div>
        </Reveal>
        <div className="mt-8 border-t border-forest-900/15">
          {VALUES.map((v, i) => (
            <Reveal key={v.t} delay={Math.min(i * 60, 180)}>
              <div className="grid gap-3 border-b border-forest-900/15 py-7 transition-colors hover:bg-white md:grid-cols-12 md:items-center">
                <span className="font-display text-6xl font-semibold text-forest-900/20 md:col-span-1">0{i + 1}</span>
                <h3 className="font-display text-2xl font-semibold leading-tight tracking-tight md:col-span-5">{v.t}</h3>
                <p className="max-w-lg text-[15px] leading-relaxed text-charcoal-600 md:col-span-5">{v.d}</p>
                <v.icon className="text-amber-700 md:col-span-1 md:justify-self-end" size={24} />
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* How — narrow steps rail + wide preview stack */}
      <section id="how" className="border-y border-forest-900/15 bg-cream-100">
        <div className={`grid gap-10 px-6 py-16 md:grid-cols-12 ${PAGE_MAX} mx-auto`}>
          <div className="md:col-span-5">
            <Reveal>
              <SectionTitle kicker="How it works" title="Five evenings, then it runs itself" sub="You do a little setup once. After that it is two minutes in the morning: glance at soil, tick off yesterday's task, note what you spent." />
              <ol className="mt-6 border-t border-forest-900/15">
                {STEPS.map(([s, d], i) => (
                  <li key={s} className="flex gap-4 border-b border-forest-900/15 py-4">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-sm bg-forest-900 font-display text-base font-semibold text-cream-50 dark:bg-leaf-400 dark:text-forest-950">{i + 1}</span>
                    <span><span className="block text-sm font-semibold">{s}</span><span className="mt-0.5 block text-sm leading-relaxed text-charcoal-600">{d}</span></span>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
          <div className="grid content-start gap-4 md:col-span-7">
            <Reveal delay={80}><Card className="lift"><div className="flex items-center gap-2 font-display text-xl font-semibold"><MonitorDot className="text-forest-700" size={20} /> Soil, without the jargon</div>
              <p className="mt-1 text-[15px] leading-relaxed text-charcoal-600">Moisture in percent, temperature in °C, pH as a plain number. We tell you when a sensor goes quiet, and we never show a reading your hardware cannot actually measure.</p></Card></Reveal>
            <Reveal delay={140}><Card className="lift"><div className="flex items-center gap-2 font-display text-xl font-semibold"><Calculator className="text-forest-700" size={20} /> Money you can argue with</div>
              <p className="mt-1 text-[15px] leading-relaxed text-charcoal-600">Every total shows its working: this much seed, this much labour, this much diesel. Estimates and actual sales sit in separate columns so you always know which is which.</p></Card></Reveal>
            <Reveal delay={200}><Card className="lift"><div className="flex items-center gap-2 font-display text-xl font-semibold"><BellRing className="text-forest-700" size={20} /> Markets, with footnotes</div>
              <p className="mt-1 text-[15px] leading-relaxed text-charcoal-600">Compare two or three nearby mandis, look at last week's trend, and read the MSP line separately. A modal wholesale price is not a promise — we print that on the screen, not in small print.</p></Card></Reveal>
            <Reveal delay={260}>
              <div className="flex flex-wrap gap-3 pt-1">
                <Button to="/signup">Try it free <ArrowRight size={16} /></Button>
                <Link to="/market-preview" className="inline-flex items-center rounded-md border border-forest-900/30 bg-white px-5 py-2.5 text-sm font-semibold text-forest-900 transition-all hover:border-forest-900 hover:bg-mist-100">Peek at mandi prices</Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Field note — an editorial breather, in our own voice */}
      <section className="border-b border-forest-900/15 bg-forest-950">
        <div className={`mx-auto px-6 py-14 ${PAGE_MAX}`}>
          <Reveal>
            <p className="font-display text-3xl font-medium leading-snug text-white sm:text-4xl">
              “No magic. Just your soil, your money, and the mandi —{" "}
              <em className="text-amber-300">written down in one place.”</em>
            </p>
            <p className="mt-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-white/40">
              <span aria-hidden className="inline-block h-px w-6 bg-white/30" />
              How we think about this product
            </p>
          </Reveal>
        </div>
      </section>

      {/* Free/Premium */}
      <section className={`mx-auto px-6 py-16 ${PAGE_MAX}`}>
        <Reveal>
          <SectionTitle kicker="Pricing" title="Free does the real work" sub="The free tier is not a teaser. It plans crops, tracks money and shows your soil. Premium adds comparisons and reminders for when you are handling more than one field." />
        </Reveal>
        <div className="mt-6 grid gap-4 md:grid-cols-12">
          <Reveal className="md:col-span-7" delay={60}>
            <Card className="h-full">
              <p className="font-display text-2xl font-semibold text-forest-800">Free, always</p>
              <p className="mt-1 text-sm text-charcoal-600">For one farm getting organised.</p>
              <ul className="mt-3 space-y-2.5 text-[15px]">
                {['Crop planner for rice, wheat and maize — sowing windows, water needs, things to watch', 'Cost calculator that totals everything per acre, in rupees', 'Yield and profit estimator that separates guesses from actual sales', 'Farm dashboard with your latest soil readings and tasks'].map(f => (
                  <li key={f} className="flex gap-2 border-b border-forest-900/10 pb-2.5 last:border-0"><Check size={16} className="mt-1 shrink-0 text-forest-700" /> {f}</li>))}
              </ul>
            </Card>
          </Reveal>
          <Reveal className="md:col-span-5" delay={140}>
            <Card className="h-full border-amber-700/40 bg-amber-50">
              <p className="font-display text-2xl font-semibold text-amber-700">Premium, when you need it</p>
              <p className="mt-1 text-sm text-charcoal-600">For comparing crops and staying ahead of tasks.</p>
              <ul className="mt-3 space-y-2.5 text-[15px]">
                {['Side-by-side crop comparison: cost, yield and profit on one screen', 'Care reminders with progress — irrigation, fertiliser, inspections', 'Sell Smart: mandi comparison plus price history where the data exists'].map(f => (
                  <li key={f} className="flex gap-2 border-b border-amber-700/15 pb-2.5 last:border-0"><Check size={16} className="mt-1 shrink-0 text-amber-700" /> {f}</li>))}
              </ul>
            </Card>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section id="about" className={`mx-auto px-6 pb-16 ${PAGE_MAX}`}>
        <div className="md:grid md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <Reveal>
              <SectionTitle kicker="Straight answers" title="Asked by farmers, answered plainly" sub="We get the same three questions in every village visit. Here is what we tell people face to face." />
              <p className="mt-4 flex items-center gap-2 text-sm text-charcoal-600"><Sprout size={16} className="text-forest-700" /> Big buttons, readable text, works on patchy networks. More Indian languages are on the way.</p>
            </Reveal>
          </div>
          <div className="mt-6 border-t border-forest-900/15 md:col-span-7 md:mt-0">
            <Reveal delay={60}>
              <div className="grid gap-1 border-b border-forest-900/15 py-5 sm:grid-cols-12 sm:gap-4">
                <p className="font-display text-xl font-semibold sm:col-span-5">Do I need to buy a sensor?</p>
                <p className="text-[15px] leading-relaxed text-charcoal-600 sm:col-span-7">No. Most people start by typing in what they know and running the simulator for a week. Buy hardware later only if the readings prove useful to you.</p>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className="grid gap-1 border-b border-forest-900/15 py-5 sm:grid-cols-12 sm:gap-4">
                <p className="font-display text-xl font-semibold sm:col-span-5">Are the mandi prices live?</p>
                <p className="text-[15px] leading-relaxed text-charcoal-600 sm:col-span-7">Only if you connect a data.gov.in key — then every row shows LIVE with its date. Otherwise you see clearly marked sample rows so you can learn the screen without being misled.</p>
              </div>
            </Reveal>
            <Reveal delay={140}>
              <div className="grid gap-1 border-b border-forest-900/15 py-5 sm:grid-cols-12 sm:gap-4">
                <p className="font-display text-xl font-semibold sm:col-span-5">Can I trust the AI advice?</p>
                <p className="text-[15px] leading-relaxed text-charcoal-600 sm:col-span-7">Treat it like a knowledgeable neighbour, not a doctor. Good for planning water and fertiliser, never the final word on pesticides or a sick crop — for that, show the photos to your local extension officer.</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
