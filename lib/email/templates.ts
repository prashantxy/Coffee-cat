import { STORE } from "../store-config.ts";
import type { Order } from "../types.ts";

export type Email = { subject: string; html: string };

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const escapeHtml = (value: unknown) => String(value ?? "").replace(/[&<>"']/g, (char) => ENTITIES[char]);

const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

function layout(heading: string, body: string) {
  return `<!DOCTYPE html>
<html lang="en"><body style="margin:0;padding:0;background:#F5EDE1;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5EDE1;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#24160E;">
<tr><td style="padding:20px 24px;background:#24160E;color:#F5EDE1;font-weight:bold;">${escapeHtml(STORE.name)}</td></tr>
<tr><td style="padding:24px;"><h1 style="margin:0 0 16px;font-size:22px;">${escapeHtml(heading)}</h1>${body}</td></tr>
<tr><td style="padding:16px 24px;border-top:1px solid #E9D9C3;font-size:12px;color:#6b5a4d;">
Need help? Email ${STORE.supportEmail} or call ${STORE.supportPhone}.<br>FSSAI Reg. No. ${STORE.fssai}
</td></tr></table></td></tr></table></body></html>`;
}

const row = (label: string, value: string, bold = false) =>
  `<tr${bold ? ' style="font-weight:bold;"' : ""}><td style="padding:6px 0;">${label}</td><td align="right" style="padding:6px 0;">${value}</td></tr>`;

function orderDetails(order: Order) {
  const a = order.shipping_address;
  const items = order.items
    .map((item) => row(`${escapeHtml(item.product_name)} × ${item.quantity}`, rupees(item.price * item.quantity)))
    .join("");
  const discountLabel = order.coupon_code ? `Discount (${escapeHtml(order.coupon_code)})` : "Discount";
  const address = [a.full_name, a.address_line1, a.address_line2, `${a.city}, ${a.state} ${a.pincode}`, `Phone: ${a.phone}`]
    .filter(Boolean)
    .map(escapeHtml)
    .join("<br>");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${items}
<tr><td colspan="2" style="border-top:1px solid #E9D9C3;font-size:0;">&nbsp;</td></tr>
${row("Subtotal", rupees(order.subtotal))}
${order.discount > 0 ? row(discountLabel, `−${rupees(order.discount)}`) : ""}
${row("Shipping", order.shipping > 0 ? rupees(order.shipping) : "Free")}
${row("Total", rupees(order.total), true)}</table>
<p style="margin:20px 0 4px;font-weight:bold;">Delivery address</p><p style="margin:0;">${address}</p>`;
}

export function orderConfirmationEmail(order: Order): Email {
  return {
    subject: `Order ${order.order_number} confirmed`,
    html: layout(
      "Thank you for your order",
      `<p>Hi ${escapeHtml(order.shipping_address.full_name)}, we have received your payment for order <strong>${escapeHtml(order.order_number)}</strong>. We will email you the tracking details when it ships.</p>${orderDetails(order)}`,
    ),
  };
}

export function adminOrderEmail(order: Order, customerEmail: string | null): Email {
  const placed = new Date(order.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
  const note = order.notes
    ? `<p style="padding:12px;background:#fde8e8;"><strong>Needs attention:</strong> ${escapeHtml(order.notes)}</p>`
    : "";
  return {
    subject: `${order.notes ? "[Check] " : ""}New order ${order.order_number}: ${rupees(order.total)}`,
    html: layout(
      `New order ${order.order_number}`,
      `${note}<p>Customer: ${escapeHtml(order.shipping_address.full_name)}<br>Email: ${escapeHtml(customerEmail ?? "not available")}<br>Payment ID: ${escapeHtml(order.payment_id)}<br>Razorpay order: ${escapeHtml(order.razorpay_order_id)}<br>Placed: ${escapeHtml(placed)} IST</p>${orderDetails(order)}`,
    ),
  };
}

export function shippingEmail(order: Order): Email {
  const link = order.tracking_url
    ? `<p><a href="${escapeHtml(order.tracking_url)}" style="color:#8A5632;font-weight:bold;">Track your parcel</a></p>`
    : "";
  return {
    subject: `Order ${order.order_number} has shipped`,
    html: layout(
      "Your order is on its way",
      `<p>Hi ${escapeHtml(order.shipping_address.full_name)}, order <strong>${escapeHtml(order.order_number)}</strong> has shipped.</p><p>Courier: ${escapeHtml(order.courier)}<br>Tracking number: <strong>${escapeHtml(order.tracking_number)}</strong></p>${link}`,
    ),
  };
}

export function contactEmail(input: { name: string; email: string; message: string }): Email {
  return {
    subject: `Contact form: ${input.name}`,
    html: layout(
      "New contact message",
      `<p>From: ${escapeHtml(input.name)} (${escapeHtml(input.email)})</p><p>${escapeHtml(input.message).replace(/\n/g, "<br>")}</p>`,
    ),
  };
}
