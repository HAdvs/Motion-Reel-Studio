/* Commerce rules with no I/O: prices, periods, access. Money is always an integer in halalas. */
const DAY = 86400000;
class Refused extends Error { constructor(code) { super(code); this.code = code; } }
const refuse = (code) => { throw new Refused(code); };

function addPeriod(ms, period) {
  const d = new Date(ms); const day = d.getUTCDate(); const months = period === 'yearly' ? 12 : 1;
  d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + months);
  d.setUTCDate(Math.min(day, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()));
  return d.getTime();
}
const isPrice = (n) => Number.isInteger(n) && n >= 0;

function couponDiscount(c, base, { kind, itemId, period, now }) {
  if (!c || !c.active) refuse('coupon_invalid');
  if (c.startsAt && now < c.startsAt) refuse('coupon_invalid');
  if (c.endsAt && now >= c.endsAt) refuse('coupon_expired');
  if (c.maxUses > 0 && (c.uses || 0) >= c.maxUses) refuse('coupon_used_up');
  if (c.kind && c.kind !== kind) refuse('coupon_not_for_item');
  if (c.items && c.items.length && !c.items.includes(itemId)) refuse('coupon_not_for_item');
  if (c.period && c.period !== period) refuse('coupon_not_for_item');
  return Math.min(base, c.percent ? Math.round(base * c.percent / 100) : (c.amount || 0));
}

const live = (sub, now) => !!sub && ['active', 'trial', 'past_due'].includes(sub.status) && now < sub.validUntil;

/* What is left of the paid period, credited when moving up a plan. */
function unusedCredit(sub, now) {
  if (!live(sub, now) || sub.status !== 'active' || !sub.paid || now >= sub.periodEnd) return 0;
  const from = Math.max(now, sub.periodStart);
  return Math.floor(sub.paid * (sub.periodEnd - from) / (sub.periodEnd - sub.periodStart));
}

function quotePlan({ plan, period, sub, currentPlan, coupon, now }) {
  if (!plan || !plan.active) refuse('plan_unavailable');
  if (!['monthly', 'yearly'].includes(period)) refuse('bad_period');
  const base = plan[period]; if (!isPrice(base) || base === 0) refuse('plan_unavailable');
  let credit = 0;
  if (live(sub, now) && currentPlan && sub.plan !== plan.id && sub.status !== 'trial') {
    if (plan.rank < currentPlan.rank) refuse('downgrade_at_period_end');
    credit = unusedCredit(sub, now);
  }
  const discount = coupon ? couponDiscount(coupon, base, { kind: 'plan', itemId: plan.id, period, now }) : 0;
  // Never swallow money: a credit larger than the price means the shorter period is the wrong choice.
  if (credit > base - discount) refuse('credit_exceeds_price');
  return { base, discount, credit, amount: base - discount - credit };
}

function quoteProduct({ product, owned, coupon, now }) {
  if (!product || product.status !== 'published' || !isPrice(product.price) || product.price === 0) refuse('product_unavailable');
  if (owned) refuse('already_owned');
  const base = product.price;
  const discount = coupon ? couponDiscount(coupon, base, { kind: 'product', itemId: product.id, now }) : 0;
  return { base, discount, credit: 0, amount: base - discount };
}

/* The single answer to "what may this account do", copied to entitlements/{uid}. */
function entitlement({ sub, plan, free, purchases, now }) {
  const on = live(sub, now) && plan;
  const p = on ? plan : free;
  return { plan: p.id, rank: p.rank, limits: p.limits, commercial: !!p.commercial, status: on ? sub.status : 'free',
    periodStart: on ? sub.periodStart : null, periodEnd: on ? sub.periodEnd : null, validUntil: on ? sub.validUntil : null,
    products: purchases.filter((x) => x.status === 'owned').map((x) => x.productId).sort() };
}

/* packs: ids of the packs that contain the product. */
function access(product, packs, ent, free, now) {
  if (!product) return { ok: false, why: 'product_unavailable' };
  // Bought once, kept for good: withdrawing a product from sale does not take it from its owners.
  if (ent && (ent.products.includes(product.id) || packs.some((k) => ent.products.includes(k)))) return { ok: true, by: 'purchase' };
  if (product.status !== 'published') return { ok: false, why: 'product_unavailable' };
  if (product.access === 'free') return { ok: true, by: 'free' };
  const on = ent && ent.validUntil && now < ent.validUntil;
  if (product.access === 'plan' && on && ent.rank >= product.minRank) return { ok: true, by: 'plan' };
  return { ok: false, why: product.access === 'plan' ? 'needs_plan' : 'needs_purchase' };
}
const limitsNow = (ent, free, now) => (ent && ent.validUntil && now < ent.validUntil ? ent.limits : free.limits);
const month = (now) => new Date(now + 3 * 3600000).toISOString().slice(0, 7); // Riyadh calendar month

module.exports = { DAY, Refused, refuse, addPeriod, couponDiscount, live, unusedCredit, quotePlan, quoteProduct, entitlement, access, limitsNow, month, isPrice };
