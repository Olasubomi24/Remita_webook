// 'use strict';

// const crypto = require('crypto');

// /**
//  * verifyRemitaSignature
//  *
//  * Middleware that:
//  *  1. Reads the raw body buffer captured upstream.
//  *  2. Extracts x-remita-signature from headers.
//  *  3. Computes HMAC-SHA512(rawBody, sharedSecret) → hex uppercase.
//  *  4. Uses timing-safe compare to prevent timing attacks.
//  *  5. Attaches `req.signatureValid` (boolean) and `req.rawBodyStr` for downstream use.
//  *
//  * NOTE: Does NOT reject on mismatch by itself — the controller decides what to
//  * store / respond.  This keeps the middleware reusable and lets us always log.
//  */
// function verifyRemitaSignature(req, res, next) {
//   const receivedSignature = req.headers['x-remita-signature'] || '';
//   const secret = process.env.REMITA_WEBHOOK_SECRET || '';

//   // raw body is captured as Buffer by the rawBodyCapture middleware
//   const rawBody = req.rawBody || Buffer.alloc(0);
//   const rawBodyStr = rawBody.toString('utf8');

//   let signatureValid = false;
//   let computedSignature = '';

//   if (secret && receivedSignature) {
//     computedSignature = crypto
//       .createHmac('sha512', secret)
//       .update(rawBody)
//       .digest('hex')
//       .toUpperCase();

//     try {
//       signatureValid = crypto.timingSafeEqual(
//         Buffer.from(computedSignature, 'utf8'),
//         Buffer.from(receivedSignature.toUpperCase(), 'utf8')
//       );
//     } catch {
//       // Buffer lengths differ → signatures definitely don't match
//       signatureValid = false;
//     }
//   }

//   req.signatureValid = signatureValid;
//   req.receivedSignature = receivedSignature;
//   req.computedSignature = computedSignature;
//   req.rawBodyStr = rawBodyStr;

//   next();
// }

// /**
//  * rawBodyCapture
//  *
//  * Must be registered BEFORE express.json() so we get the untouched bytes.
//  */
// function rawBodyCapture(req, res, next) {
//   const chunks = [];
//   req.on('data', (chunk) => chunks.push(chunk));
//   req.on('end', () => {
//     req.rawBody = Buffer.concat(chunks);
//     next();
//   });
//   req.on('error', next);
// }

// module.exports = { verifyRemitaSignature, rawBodyCapture };

'use strict';

const crypto = require('crypto');

function verifyRemitaSignature(req, res, next) {
  const receivedSignature = req.headers['x-remita-signature'] || '';
  const secret = process.env.REMITA_WEBHOOK_SECRET || '';
  const rawBody = req.rawBody || Buffer.alloc(0);
  const rawBodyStr = rawBody.toString('utf8');

  console.log('\n─── Signature Debug ───────────────────────────');
  console.log('SECRET       :', secret);
  console.log('BODY LENGTH  :', rawBody.length);
  console.log('RECEIVED SIG :', receivedSignature);

  let signatureValid = false;
  let computedSignature = '';

  if (secret && receivedSignature) {
    computedSignature = crypto
      .createHmac('sha512', secret)
      .update(rawBody)
      .digest('hex')
      .toUpperCase();

    console.log('COMPUTED SIG :', computedSignature);
    console.log('MATCH        :', computedSignature === receivedSignature.toUpperCase());
    console.log('───────────────────────────────────────────────\n');

    try {
      signatureValid = crypto.timingSafeEqual(
        Buffer.from(computedSignature, 'utf8'),
        Buffer.from(receivedSignature.toUpperCase(), 'utf8')
      );
    } catch {
      signatureValid = false;
    }
  }

  req.signatureValid = signatureValid;
  req.receivedSignature = receivedSignature;
  req.computedSignature = computedSignature;
  req.rawBodyStr = rawBodyStr;

  next();
}

module.exports = { verifyRemitaSignature };
