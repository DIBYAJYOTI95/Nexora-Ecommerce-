function priceCart(items, coupon) {
  const subtotal = items.reduce((t, i) => t + i.price * i.quantity, 0);
  let discount = 0;
  if (coupon && coupon.code) {
    if (coupon.discountPercent) discount = Math.round((subtotal * coupon.discountPercent) / 100);
    else if (coupon.discountAmount) discount = Math.min(coupon.discountAmount, subtotal);
  }
  const tax = Math.round((subtotal - discount) * 0.18);
  const shippingFee = subtotal > 1999 || subtotal === 0 ? 0 : 150;
  return { subtotal, discount, tax, shippingFee, totalAmount: subtotal - discount + tax + shippingFee };
}
module.exports = { priceCart };
