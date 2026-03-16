'use strict';

const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Remita Webhook Service API',
      version: '1.0.0',
      description: 'Receive, verify (HMAC-SHA512), store, and query Remita webhook events.',
      contact: { name: 'Integration Team' },
    },
    servers: [{ url: 'http://localhost:3000', description: 'Local dev' }],
    components: {
      schemas: {
        RemitaEventData: {
          type: 'object',
          properties: {
            rrr: { type: 'string', example: '250222806555' },
            externalTransRef: { type: 'string', example: '1753279019' },
            transRef: { type: 'string', example: '250723145658' },
            responseCode: { type: 'string', example: '51' },
            productId: { type: 'string', example: '1088' },
            platform: { type: 'string', example: 'RPSL' },
            transactionType: { type: 'string', example: 'BILLS_PAYMENT' },
            distributorId: { type: 'string', example: 'RPSL' },
            settlementAccountNumber: { type: 'string', example: '9110001829' },
            settlementBankCode: { type: 'string', example: '070' },
            dateCreated: { type: 'string', format: 'date-time' },
            processCode: { type: 'string', example: '51' },
            processMessage: { type: 'string', example: 'Not sufficient funds' },
            description: { type: 'string' },
            terminalId: { type: 'string', example: 'RPSL005A' },
            merchantId: { type: 'string', example: 'C0000198935' },
            dateTime: { type: 'string', example: '2025-07-23' },
            cardNumber: { type: 'string', example: '555940****3633D**************' },
            cardHolderName: { type: 'string' },
            rrn: { type: 'string', example: '250723145658' },
            amount: { type: 'number', example: 0.95 },
            transactionReference: { type: 'string', example: '1753279019' },
            feeAmount: { type: 'number', example: 3 },
            stan: { type: 'string', example: '135658' },
            authCode: { type: 'string', example: '000001' },
          },
        },
        RemitaWebhookPayload: {
          type: 'object',
          required: ['eventType', 'eventData'],
          properties: {
            id: { type: 'integer', example: 338925 },
            eventType: { type: 'string', example: 'transaction.update' },
            retryCount: { type: 'integer', example: 0 },
            dateCreated: { type: 'integer', example: 1752857021 },
            lastUpdated: { type: 'integer', nullable: true },
            eventData: { $ref: '#/components/schemas/RemitaEventData' },
          },
        },
        WebhookResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            eventId: { type: 'integer' },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.js', './src/controllers/*.js'],
};

module.exports = swaggerJsdoc(options);