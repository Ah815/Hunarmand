import client from './client';
export const createPayment = (payload, idempotencyKey) => client.post('/payments/create', payload, { headers: { 'Idempotency-Key': idempotencyKey } }).then((r) => r.data.data);
export const getPayment = (id) => client.get(`/payments/${id}`).then((r) => r.data.data.payment);
