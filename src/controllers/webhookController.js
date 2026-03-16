'use strict';

const { WebhookEvent } = require('../models');
const { Op } = require('sequelize');

// ─── Helper ────────────────────────────────────────────────────────────────
function flattenPayload(body) {
  const e = body.eventData || {};
  return {
    remita_id: body.id ?? null,
    event_type: body.eventType || 'unknown',
    retry_count: body.retryCount ?? 0,
    remita_date_created: body.dateCreated ?? null,
    remita_last_updated: body.lastUpdated ?? null,

    rrr: e.rrr ?? null,
    external_trans_ref: e.externalTransRef ?? null,
    trans_ref: e.transRef ?? null,
    response_code: e.responseCode ?? null,
    product_id: e.productId ?? null,
    platform: e.platform ?? null,
    transaction_type: e.transactionType ?? null,
    distributor_id: e.distributorId ?? null,
    settlement_account_number: e.settlementAccountNumber ?? null,
    settlement_bank_code: e.settlementBankCode ?? null,
    event_date_created: e.dateCreated ?? null,
    process_code: e.processCode ?? null,
    process_message: e.processMessage ?? null,
    description: e.description ?? null,
    terminal_id: e.terminalId ?? null,
    merchant_id: e.merchantId ?? null,
    date_time: e.dateTime ?? null,
    card_number: e.cardNumber ?? null,
    card_holder_name: e.cardHolderName ?? null,
    rrn: e.rrn ?? null,
    amount: e.amount ?? null,
    transaction_reference: e.transactionReference ?? null,
    fee_amount: e.feeAmount ?? null,
    stan: e.stan ?? null,
    auth_code: e.authCode ?? null,
  };
}

// ─── POST /api/webhooks/remita ──────────────────────────────────────────────
/**
 * @swagger
 * /api/webhooks/remita:
 *   post:
 *     summary: Receive a Remita webhook event
 *     tags: [Webhooks]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RemitaWebhookPayload'
 *     parameters:
 *       - in: header
 *         name: x-remita-signature
 *         required: true
 *         schema:
 *           type: string
 *         description: HMAC-SHA512 hex (uppercase) of the raw request body
 *     responses:
 *       200:
 *         description: Webhook received and verified
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/WebhookResponse'
 *       401:
 *         description: Invalid signature
 *       500:
 *         description: Server error
 */
async function receiveWebhook(req, res) {
  const { signatureValid, receivedSignature, rawBodyStr } = req;
  const body = req.body || {};
  const ipAddress =
    req.headers['x-forwarded-for']?.split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    null;

  try {
    const fields = flattenPayload(body);

    const event = await WebhookEvent.create({
      ...fields,
      received_signature: receivedSignature || null,
      signature_valid: signatureValid,
      raw_payload: body,
      raw_body: rawBodyStr,
      ip_address: ipAddress,
      processing_status: signatureValid ? 'VERIFIED' : 'REJECTED',
      rejection_reason: signatureValid
        ? null
        : 'Signature mismatch — webhook not trusted',
    });

    if (!signatureValid) {
      console.warn(
        `[WEBHOOK] ❌ Invalid signature | id=${event.id} | ip=${ipAddress}`
      );
      return res.status(401).json({
        success: false,
        status_code: 401,
        message: 'Invalid webhook signature. Request rejected.',
        eventId: event.id,
      });
    }

    console.log(
      `[WEBHOOK] ✅ Verified | id=${event.id} | type=${fields.event_type} | rrr=${fields.rrr}`
    );

    // ── Place your business logic here (e.g. update order status) ──
    await event.update({ processing_status: 'PROCESSED' });

    return res.status(200).json({
      success: true,
      status_code : 200,
      message: 'Webhook received and processed.',
      eventId: event.id,
    });
  } catch (err) {
    console.error('[WEBHOOK] Server error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
}

// ─── GET /api/webhooks ──────────────────────────────────────────────────────
/**
 * @swagger
 * /api/webhooks:
 *   get:
 *     summary: List all stored webhook events
 *     tags: [Webhooks]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [RECEIVED, VERIFIED, REJECTED, PROCESSED, FAILED]
 *       - in: query
 *         name: eventType
 *         schema:
 *           type: string
 *       - in: query
 *         name: rrr
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Paginated list of webhook events
 */
async function listWebhooks(req, res) {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 20, 100);
  const offset = (page - 1) * limit;

  const where = {};
  if (req.query.status) where.processing_status = req.query.status;
  if (req.query.eventType) where.event_type = req.query.eventType;
  if (req.query.rrr) where.rrr = req.query.rrr;

  try {
    const { count, rows } = await WebhookEvent.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit,
      offset,
      attributes: { exclude: ['raw_body'] }, // omit large text in list view
    });

    return res.json({
      success: true,
      data: rows,
      meta: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (err) {
    console.error('[LIST]', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
}

// ─── GET /api/webhooks/:id ──────────────────────────────────────────────────
/**
 * @swagger
 * /api/webhooks/{id}:
 *   get:
 *     summary: Get a single webhook event by ID
 *     tags: [Webhooks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Webhook event detail
 *       404:
 *         description: Not found
 */
async function getWebhook(req, res) {
  try {
    const event = await WebhookEvent.findByPk(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Not found.' });
    return res.json({ success: true, data: event });
  } catch (err) {
    console.error('[GET]', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
}

// ─── GET /api/webhooks/stats ────────────────────────────────────────────────
/**
 * @swagger
 * /api/webhooks/stats:
 *   get:
 *     summary: Summary statistics for all webhook events
 *     tags: [Webhooks]
 *     responses:
 *       200:
 *         description: Stats object
 */
async function getStats(req, res) {
  try {
    const sequelize = require('../config/database');
    const [results] = await sequelize.query(`
      SELECT
        processing_status,
        COUNT(*)::int AS count,
        SUM(CASE WHEN signature_valid THEN 1 ELSE 0 END)::int AS valid_signatures,
        SUM(amount)::numeric AS total_amount
      FROM webhook_events
      GROUP BY processing_status
      ORDER BY processing_status
    `);

    return res.json({ success: true, data: results });
  } catch (err) {
    console.error('[STATS]', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
}

module.exports = { receiveWebhook, listWebhooks, getWebhook, getStats };
