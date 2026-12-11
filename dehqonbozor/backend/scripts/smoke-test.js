/**
 * End-to-end API smoke test (server must be running with demo data).
 * API'ni to'liq tekshirish: server demo ma'lumot bilan ishlab turgan bo'lishi kerak.
 *   npm run dev   (boshqa terminalda)
 *   npm run test:api
 */
const BASE = process.env.API_URL || 'http://localhost:5050/api/v1';
let passed = 0;

async function call(method, path, { token, body, form } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';
  const res = await fetch(BASE + path, { method, headers, body: form || (body && JSON.stringify(body)) });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

function check(name, cond, extra = '') {
  if (!cond) {
    console.error(`❌ ${name} ${extra}`);
    process.exit(1);
  }
  passed++;
  console.log(`✅ ${name}`);
}

const login = async (phone, password = 'demo12345') => (await call('POST', '/auth/login', { body: { phone, password } })).data.token;

const health = await call('GET', '/health');
check('health', health.status === 200);

const bad = await call('POST', '/auth/login', { body: { phone: '+998901111111', password: 'wrong' } });
check('wrong password → 401', bad.status === 401);

const invalid = await call('POST', '/auth/register', { body: { name: 'A', phone: '123', password: '1', role: 'admin', region: 'x' } });
check('register validation → 422', invalid.status === 422, JSON.stringify(invalid.data));

const phone = `+99899${String(Date.now()).slice(-7)}`;
const reg = await call('POST', '/auth/register', { body: { name: 'Test Xaridor', phone, password: 'secret123', role: 'buyer', region: 'andijon' } });
check('register buyer', reg.status === 201 && reg.data.token && !reg.data.user.password);

const farmerToken = await login('+998901111111');
const buyerToken = await login('+998906666666');
const adminToken = await login('+998900000000', 'admin12345');
check('demo logins', farmerToken && buyerToken && adminToken);

const list = await call('GET', '/products?category=sabzavot&sort=price_asc&limit=5');
check('list + filter + sort', list.status === 200 && list.data.items.length > 0 &&
  list.data.items.every((p) => p.category === 'sabzavot') &&
  list.data.items[0].price <= list.data.items.at(-1).price);

const search = await call('GET', '/products?q=pomid');
check('search "pomid"', search.data.items.length >= 2);

const range = await call('GET', '/products?minPrice=5000&maxPrice=9000&region=samarqand');
check('price + region filter', range.data.items.every((p) => p.price >= 5000 && p.price <= 9000 && p.region === 'samarqand'));

// Farmer creates a product with a photo (multipart) / Rasm bilan e'lon
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const form = new FormData();
for (const [k, v] of Object.entries({ title: 'Test Shaftoli', category: 'meva', price: '15000', quantity: '100', unit: 'kg', region: 'samarqand', delivery: 'true' })) form.append(k, v);
form.append('photos', new Blob([png], { type: 'image/png' }), 'peach.png');
const created = await call('POST', '/products', { token: farmerToken, form });
check('farmer creates product with photo', created.status === 201 && created.data.product.photos.length === 1, JSON.stringify(created.data));
const productId = created.data.product._id;

const img = await fetch(BASE.replace('/api/v1', '') + created.data.product.photos[0]);
check('uploaded photo is served', img.status === 200);

const buyerCreate = await call('POST', '/products', { token: buyerToken, form });
check('buyer cannot create product → 403', buyerCreate.status === 403);

const unapproved = await login('+998904444444');
const unapprovedCreate = await call('POST', '/products', { token: unapproved, body: { title: 'x' } });
check('unapproved farmer → 403', unapprovedCreate.status === 403);

const detail = await call('GET', `/products/${productId}`);
check('product detail', detail.status === 200 && detail.data.product.farmer.name && !detail.data.product.farmer.phone);

// Request flow / So'rov oqimi
const reqRes = await call('POST', '/requests', { token: buyerToken, body: { product: productId, quantity: 20, message: 'Salom!' } });
check('buyer sends request', reqRes.status === 201);
const dup = await call('POST', '/requests', { token: buyerToken, body: { product: productId, quantity: 20 } });
check('duplicate pending request → 409', dup.status === 409);

const notif = await call('GET', '/notifications', { token: farmerToken });
check('farmer got notification', notif.data.unread > 0 && notif.data.items.some((n) => n.type === 'request_new'));

const incoming = await call('GET', '/requests?status=pending', { token: farmerToken });
const myReq = incoming.data.items.find((r) => r._id === reqRes.data.request._id);
check('farmer sees request, buyer phone hidden', myReq && !myReq.buyer.phone && !myReq.contactPhone);

const earlyReview = await call('POST', '/reviews', { token: buyerToken, body: { product: productId, rating: 5 } });
check('review before deal → 403', earlyReview.status === 403);

const accept = await call('PATCH', `/requests/${myReq._id}/status`, { token: farmerToken, body: { status: 'accepted', farmerReply: 'Kelishdik' } });
check('farmer accepts', accept.status === 200 && accept.data.request.status === 'accepted');

const buyerReqs = await call('GET', '/requests', { token: buyerToken });
check('buyer sees farmer phone after accept', buyerReqs.data.items.find((r) => r._id === myReq._id)?.farmer.phone);

const review = await call('POST', '/reviews', { token: buyerToken, body: { product: productId, rating: 4, comment: 'Yaxshi' } });
check('buyer reviews after deal', review.status === 201);
const after = await call('GET', `/products/${productId}`);
check('rating recalculated', after.data.product.ratingAvg === 4 && after.data.product.ratingCount === 1);

const prices = await call('GET', '/prices/today');
const tomato = prices.data.items.find((i) => i.name === 'pomidor');
check("today's prices aggregate", tomato && tomato.offers >= 2 && tomato.min <= tomato.avg && tomato.avg <= tomato.max);

// Admin
const forbidden = await call('GET', '/admin/stats', { token: buyerToken });
check('non-admin → 403 on /admin', forbidden.status === 403);
const pending = await call('GET', '/admin/users?status=pending', { token: adminToken });
check('admin sees pending farmers', pending.data.items.some((u) => u.phone === '+998904444444'));
const del = await call('DELETE', `/admin/products/${productId}`, { token: adminToken });
check('admin deletes product', del.status === 200 && (await call('GET', `/products/${productId}`)).status === 404);

const nf = await call('GET', '/nope');
check('unknown route → 404 JSON', nf.status === 404 && nf.data.success === false);

console.log(`\n🎉 All ${passed} checks passed`);
