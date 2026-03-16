'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * WebhookEvent — stores every inbound Remita webhook.
 */
const WebhookEvent = sequelize.define(
  'WebhookEvent',
  {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
    },

    // ── Remita top-level fields ──────────────────────────────────────────
    remita_id: {
      type: DataTypes.BIGINT,
      allowNull: true,
      comment: 'id field from Remita payload',
    },
    event_type: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: 'e.g. transaction.update',
    },
    retry_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    remita_date_created: {
      type: DataTypes.BIGINT,
      allowNull: true,
      comment: 'Unix timestamp from Remita payload',
    },
    remita_last_updated: {
      type: DataTypes.BIGINT,
      allowNull: true,
    },

    // ── eventData fields ─────────────────────────────────────────────────
    rrr: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    external_trans_ref: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    trans_ref: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    response_code: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    product_id: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    platform: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    transaction_type: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    distributor_id: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    settlement_account_number: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    settlement_bank_code: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    event_date_created: {
      type: DataTypes.STRING(50),
      allowNull: true,
      comment: 'ISO date string inside eventData',
    },
    process_code: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    process_message: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    terminal_id: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    merchant_id: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    date_time: {
      type: DataTypes.STRING(30),
      allowNull: true,
    },
    card_number: {
      type: DataTypes.STRING(50),
      allowNull: true,
      comment: 'Masked card number',
    },
    card_holder_name: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    rrn: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    amount: {
      type: DataTypes.DECIMAL(18, 4),
      allowNull: true,
    },
    transaction_reference: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    fee_amount: {
      type: DataTypes.DECIMAL(18, 4),
      allowNull: true,
    },
    stan: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    auth_code: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },

    // ── Verification metadata ────────────────────────────────────────────
    received_signature: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'x-remita-signature header value',
    },
    signature_valid: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    raw_payload: {
      type: DataTypes.JSONB,
      allowNull: true,
      comment: 'Full original JSON payload',
    },
    raw_body: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Exact raw string body used for HMAC verification',
    },
    ip_address: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    processing_status: {
      type: DataTypes.ENUM('RECEIVED', 'VERIFIED', 'REJECTED', 'PROCESSED', 'FAILED'),
      defaultValue: 'RECEIVED',
    },
    rejection_reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: 'webhook_events',
    indexes: [
      { fields: ['event_type'] },
      { fields: ['rrr'] },
      { fields: ['trans_ref'] },
      { fields: ['transaction_reference'] },
      { fields: ['processing_status'] },
      { fields: ['signature_valid'] },
      { fields: ['remita_id'] },
    ],
  }
);

module.exports = WebhookEvent;
