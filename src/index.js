// 'use strict';

// require('dotenv').config();

// const express = require('express');
// const helmet = require('helmet');
// const cors = require('cors');
// const morgan = require('morgan');
// const swaggerUi = require('swagger-ui-express');

// const sequelize = require('./config/database');
// const swaggerSpec = require('./config/swagger');
// const { rawBodyCapture } = require('./middleware/signatureVerification');
// const webhookRoutes = require('./routes/webhookRoutes');

// // Load models so Sequelize knows about them
// require('./models');

// const app = express();
// const PORT = process.env.PORT || 3000;

// // ── Security & logging ──────────────────────────────────────────────────────
// app.use(helmet());
// app.use(cors());
// app.use(morgan('dev'));

// // ── CRITICAL: capture raw body BEFORE json parsing ──────────────────────────
// // rawBodyCapture streams the body into req.rawBody (Buffer).
// // Then express.json() parses req.rawBody into req.body.
// app.use(rawBodyCapture);
// app.use((req, _res, next) => {
//   express.json()(req, _res, (err) => {
//     if (err) {
//       // attempt manual parse from rawBody
//       try {
//         req.body = JSON.parse(req.rawBody.toString('utf8'));
//       } catch {
//         req.body = {};
//       }
//     }
//     next();
//   });
// });

// // ── Swagger UI ──────────────────────────────────────────────────────────────
// app.use(
//   '/api-docs',
//   swaggerUi.serve,
//   swaggerUi.setup(swaggerSpec, {
//     customSiteTitle: 'Remita Webhook API Docs',
//     swaggerOptions: { persistAuthorization: true },
//   })
// );

// // JSON spec endpoint
// app.get('/api-docs.json', (_req, res) => res.json(swaggerSpec));

// // ── Health check ────────────────────────────────────────────────────────────
// app.get('/health', (_req, res) =>
//   res.json({ status: 'ok', timestamp: new Date().toISOString() })
// );

// // ── Routes ──────────────────────────────────────────────────────────────────
// app.use('/api/webhooks', webhookRoutes);

// // ── 404 handler ─────────────────────────────────────────────────────────────
// app.use((_req, res) => res.status(404).json({ success: false, message: 'Route not found.' }));

// // ── Global error handler ─────────────────────────────────────────────────────
// app.use((err, _req, res, _next) => {
//   console.error('[ERROR]', err);
//   res.status(500).json({ success: false, message: 'Unexpected server error.' });
// });

// // ── Boot ─────────────────────────────────────────────────────────────────────
// (async () => {
//   try {
//     await sequelize.authenticate();
//     console.log('✅ PostgreSQL connected.');

//     // auto-sync tables in development; use `npm run migrate` in production
//     if (process.env.NODE_ENV !== 'production') {
//       await sequelize.sync({ alter: true });
//       console.log('✅ Tables synced.');
//     }

//     app.listen(PORT, () => {
//       console.log(`🚀 Server running on http://localhost:${PORT}`);
//       console.log(`📖 Swagger docs  → http://localhost:${PORT}/api-docs`);
//       console.log(`❤️  Health check → http://localhost:${PORT}/health`);
//     });
//   } catch (err) {
//     console.error('❌ Startup failed:', err);
//     process.exit(1);
//   }
// })();


'use strict';

require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');

const sequelize = require('./config/database');
const swaggerSpec = require('./config/swagger');
const webhookRoutes = require('./routes/webhookRoutes');

require('./models');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));

// ── CRITICAL: capture raw body via express verify callback ──────────────────
app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf; // exact Buffer — used for HMAC-SHA512 verification
    },
  })
);

// ── Swagger UI ──────────────────────────────────────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'Remita Webhook API Docs',
}));
app.get('/api-docs.json', (_req, res) => res.json(swaggerSpec));

// ── Health check ────────────────────────────────────────────────────────────
app.get('/health', (_req, res) =>
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
);

// ── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/webhooks', webhookRoutes);

// ── 404 ─────────────────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ success: false, message: 'Route not found.' }));

// ── Global error handler ─────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('[ERROR]', err);
  res.status(500).json({ success: false, message: 'Unexpected server error.' });
});

// ── Boot ─────────────────────────────────────────────────────────────────────
(async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ PostgreSQL connected.');
    if (process.env.NODE_ENV !== 'production') {
      await sequelize.sync({ alter: true });
      console.log('✅ Tables synced.');
    }
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📖 Swagger docs  → http://localhost:${PORT}/api-docs`);
      console.log(`❤️  Health check → http://localhost:${PORT}/health`);
    });
  } catch (err) {
    console.error('❌ Startup failed:', err);
    process.exit(1);
  }
})();
