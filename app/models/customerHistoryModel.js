export function summarizeKasbonPeriod(orders, period) {
  const rows = orders.filter(o => String(o.order_date || '').slice(0, 7) === period && String(o.payment_method || '').toLowerCase() === 'kasbon');
  const paid = rows.filter(o => o.kasbon_is_paid === true);
  return {
    isKasbonPaid: rows.length > 0 && paid.length === rows.length,
    isKasbonPartiallyPaid: paid.length > 0 && paid.length < rows.length,
    kasbonPaidAt: paid.map(o => o.kasbon_paid_at).filter(Boolean).sort().at(-1) || null,
    unpaidKasbon: rows.filter(o => o.kasbon_is_paid !== true).reduce((sum, o) => sum + Number(o.total_price || 0), 0)
  };
}
