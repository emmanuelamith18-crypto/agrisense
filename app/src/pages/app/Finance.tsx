import { useState } from 'react';
import { Card, Button, Input, Select, SectionTitle, Empty, StatStrip } from '../../components/ui';
import { EXPENSE_CATS, CROPS } from '../../lib/data';
import { activeFarm, db, inr, uid } from '../../lib/store';
import { financeSummary } from '../../lib/data';

export default function FinancePage() {
  const d = db.read();
  const farm = activeFarm();
  const [, force] = useState(0);
  const [ex, setEx] = useState({ category: 'Seeds', amount: '', date: new Date().toISOString().slice(0, 10), notes: '' });
  const [inc, setInc] = useState({ qty: '', price: '', date: new Date().toISOString().slice(0, 10) });
  const [est, setEst] = useState({ yieldQ: '20', price: '2400', acres: '2' });

  if (!farm) return <Empty title="No farm" hint="Create a farm first." />;
  const expenses = d.expenses.filter(e => e.farmId === farm.id);
  const incomes = d.incomes.filter(i => i.farmId === farm.id);
  const estRev = Number(est.yieldQ) * Number(est.price) * Number(est.acres) || 0;
  const fin = financeSummary(expenses, incomes, estRev);
  const costPerAcre = fin.totalCost / (farm.size || 1);

  const addEx = () => {
    if (!Number(ex.amount)) return;
    db.write(dd => { dd.expenses.push({ id: uid('ex_'), farmId: farm.id, category: ex.category, amount: Number(ex.amount), date: ex.date, notes: ex.notes }); });
    setEx({ ...ex, amount: '', notes: '' }); force(x => x + 1);
  };
  const addInc = () => {
    const total = Number(inc.qty) * Number(inc.price);
    if (!total) return;
    db.write(dd => { dd.incomes.push({ id: uid('in_'), farmId: farm.id, quantity: Number(inc.qty), unit: 'quintal', pricePerUnit: Number(inc.price), total, date: inc.date }); });
    setInc({ ...inc, qty: '', price: '' }); force(x => x + 1);
  };

  return (
    <div className="space-y-4">
      <SectionTitle kicker="Financial Planner · INR" title="Cost, revenue & profit" sub="Estimated profit = Estimated revenue − Estimated cultivation expenses. Estimates are separate from recorded sales." />
      <StatStrip items={[
        { label: 'Total cost', value: inr(fin.totalCost) },
        { label: 'Recorded revenue', value: inr(fin.actualRevenue) },
        { label: 'Profit', value: `${fin.profit >= 0 ? '▲' : '▼'} ${inr(Math.abs(fin.profit))}`, accent: true },
        { label: 'Cost / acre', value: inr(costPerAcre) },
      ]} />
      <Card><p className="font-bold">Break-even: {inr(fin.breakEven)} total revenue needed to cover costs.</p></Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <p className="font-bold">Add expense</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Select label="Category" value={ex.category} onChange={e => setEx({ ...ex, category: e.target.value })}>{EXPENSE_CATS.map(c => <option key={c}>{c}</option>)}</Select>
            <Input label="Amount ₹" type="number" value={ex.amount} onChange={e => setEx({ ...ex, amount: e.target.value })} />
            <Input label="Date" type="date" value={ex.date} onChange={e => setEx({ ...ex, date: e.target.value })} />
            <Input label="Notes" value={ex.notes} onChange={e => setEx({ ...ex, notes: e.target.value })} />
          </div>
          <div className="mt-3"><Button onClick={addEx}>Add expense</Button></div>
          <div className="mt-3 space-y-1 text-sm">
            {expenses.map(e => <p key={e.id} className="flex justify-between border-b py-1"><span>{e.category} · {e.date}</span><b>{inr(e.amount)}</b></p>)}
            {expenses.length === 0 && <p className="text-charcoal-600">No expenses yet.</p>}
          </div>
        </Card>
        <div className="space-y-4">
          <Card>
            <p className="font-bold">Yield / revenue estimator</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              <Input label="Yield q/acre" value={est.yieldQ} onChange={e => setEst({ ...est, yieldQ: e.target.value })} />
              <Input label="Price ₹/q" value={est.price} onChange={e => setEst({ ...est, price: e.target.value })} />
              <Input label="Acres" value={est.acres} onChange={e => setEst({ ...est, acres: e.target.value })} />
            </div>
            <p className="mt-2 text-sm">Estimated revenue: <b>{inr(estRev)}</b> · Estimated profit: <b>{inr(estRev - fin.totalCost)}</b></p>
            <p className="text-xs text-charcoal-600">Tip — {farm.size} {farm.unit} farm. Reference: Wheat ~{CROPS.Wheat.yieldPerAcre}.</p>
          </Card>
          <Card>
            <p className="font-bold">Record sale (actual income)</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              <Input label="Qty (q)" value={inc.qty} onChange={e => setInc({ ...inc, qty: e.target.value })} />
              <Input label="₹/q" value={inc.price} onChange={e => setInc({ ...inc, price: e.target.value })} />
              <Input label="Date" type="date" value={inc.date} onChange={e => setInc({ ...inc, date: e.target.value })} />
            </div>
            <div className="mt-3"><Button onClick={addInc}>Record sale</Button></div>
            <div className="mt-2 text-sm">{incomes.map(i => <p key={i.id} className="flex justify-between border-b py-1"><span>{i.quantity}q @ {inr(i.pricePerUnit)}</span><b>{inr(i.total)}</b></p>)}</div>
          </Card>
        </div>
      </div>
    </div>
  );
}
