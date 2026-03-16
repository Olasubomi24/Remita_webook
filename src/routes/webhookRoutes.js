// 'use strict';

// const express = require('express');
// const router = express.Router();

// const {
//   receiveWebhook,
//   listWebhooks,
//   getWebhook,
//   getStats,
// } = require('../controllers/webhookController');

// const { verifyRemitaSignature } = require('../middleware/signatureVerification');

// /**
//  * @swagger
//  * tags:
//  *   name: Webhooks
//  *   description: Remita webhook ingestion and query endpoints
//  */

// // Inbound webhook from Remita
// router.post('/remita', verifyRemitaSignature, receiveWebhook);

// // Query endpoints
// router.get('/stats', getStats);
// router.get('/', listWebhooks);
// router.get('/:id', getWebhook);

// module.exports = router;

'use strict';

const express = require('express');
const router = express.Router();
const { receiveWebhook, listWebhooks, getWebhook, getStats } = require('../controllers/webhookController');
const { verifyRemitaSignature } = require('../middleware/signatureVerification');

router.post('/remita', verifyRemitaSignature, receiveWebhook);
router.get('/stats', getStats);
router.get('/', listWebhooks);
router.get('/:id', getWebhook);

module.exports = router;
