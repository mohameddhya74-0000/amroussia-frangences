import supabase from './_supabase.js';

const stripeApi = 'https://api.stripe.com/v1/checkout/sessions';

function encodeForm(data, prefix) {
  const pairs = [];
  Object.entries(data).forEach(([key, value]) => {
    const formKey = prefix ? `${prefix}[${key}]` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      pairs.push(...encodeForm(value, formKey));
    } else {
      pairs.push([formKey, String(value)]);
    }
  });
  return pairs;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: 'Invalid token' });

    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    if (!items.length) return res.status(400).json({ error: 'Cart is empty' });

    const productIds = items.map((item) => item.productId);
    const { data: products, error: productError } = await supabase.from('products').select('*').in('id', productIds);
    if (productError) throw productError;

    const hydrated = items.map((item) => {
      const product = products.find((entry) => entry.id === item.productId);
      if (!product) throw new Error('A product in your cart no longer exists.');
      const quantity = Math.max(1, Math.min(Number(item.quantity) || 1, product.stock));
      if (product.stock < quantity) throw new Error(`${product.fragrance_name} has insufficient stock.`);
      return { product, quantity };
    });

    const total = hydrated.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({ user_id: user.id, customer_email: user.email, customer_name: user.user_metadata?.full_name || user.email, status: 'pending', total })
      .select()
      .single();
    if (orderError) throw orderError;

    const orderItems = hydrated.map((item) => ({
      order_id: order.id,
      product_id: item.product.id,
      fragrance_name: item.product.fragrance_name,
      quantity: item.quantity,
      unit_price: item.product.price,
      line_total: Number(item.product.price) * item.quantity,
    }));
    const { error: itemError } = await supabase.from('order_items').insert(orderItems).select();
    if (itemError) throw itemError;

    await Promise.all(hydrated.map((item) => supabase.from('products').update({ stock: item.product.stock - item.quantity }).eq('id', item.product.id)));

    const secret = process.env.STRIPE_SECRET_KEY;
    if (!secret) {
      const { data: updatedOrder, error: updateError } = await supabase.from('orders').update({ status: 'created_without_stripe' }).eq('id', order.id).select().single();
      if (updateError) throw updateError;
      return res.status(201).json({ order: updatedOrder, url: null, message: 'Order created. Configure STRIPE_SECRET_KEY for hosted checkout.' });
    }

    const origin = req.headers.origin || `https://${req.headers.host}`;
    const pairs = [
      ['mode', 'payment'],
      ['success_url', `${origin}/?checkout=success&order=${order.id}`],
      ['cancel_url', `${origin}/?checkout=cancelled&order=${order.id}`],
      ['customer_email', user.email || 'client@amroussia.com'],
      ['metadata[order_id]', String(order.id)],
    ];

    hydrated.forEach((item, index) => {
      pairs.push(...encodeForm({
        price_data: {
          currency: 'usd',
          unit_amount: Math.round(Number(item.product.price) * 100),
          product_data: {
            name: item.product.fragrance_name,
            description: `${item.product.concentration} · ${item.product.size}`,
            images: item.product.images?.[0] ? [item.product.images[0]] : [],
          },
        },
        quantity: item.quantity,
      }, `line_items[${index}]`));
    });

    const body = new URLSearchParams(pairs).toString();
    const stripeResponse = await fetch(stripeApi, {
      method: 'POST',
      headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    const session = await stripeResponse.json();
    if (!stripeResponse.ok) throw new Error(session.error?.message || 'Stripe checkout failed');

    const { data: updatedOrder, error: updateError } = await supabase.from('orders').update({ stripe_session_id: session.id, status: 'checkout_started' }).eq('id', order.id).select().single();
    if (updateError) throw updateError;

    return res.status(201).json({ order: updatedOrder, url: session.url });
  } catch (err) {
    console.error('Checkout API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
