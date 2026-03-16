# Remita Webhook Service 🔐

A production-ready Node.js service that:
- **Receives** Remita webhook events via HTTP POST
- **Verifies** the `x-remita-signature` using HMAC-SHA512
- **Stores** every event (verified or rejected) in PostgreSQL
- **Exposes** query endpoints with full Swagger documentation

---

## Tech Stack
| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | PostgreSQL (via Sequelize ORM) |
| Docs | Swagger UI (OpenAPI 3.0) |
| Crypto | Node.js built-in `crypto` (HMAC-SHA512) |

---

## Project Structure
```
remita-webhook/
├── src/
│   ├── config/
│   │   ├── database.js          # Sequelize + PostgreSQL config
│   │   ├── migrate.js           # Run DB migrations
│   │   └── swagger.js           # OpenAPI spec builder
│   ├── controllers/
│   │   └── webhookController.js # Business logic
│   ├── middleware/
│   │   └── signatureVerification.js  # HMAC-SHA512 verify
│   ├── models/
│   │   ├── index.js
│   │   └── WebhookEvent.js      # PostgreSQL table definition
│   ├── routes/
│   │   └── webhookRoutes.js
│   └── index.js                 # App entry point
├── .env.example
├── package.json
└── README.md
```

---

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env with your PostgreSQL credentials and Remita shared secret
```

**.env:**
```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=remita_webhooks
DB_USER=postgres
DB_PASSWORD=yourpassword

REMITA_WEBHOOK_SECRET=your_shared_secret_here
```

### 3. Create the database
```sql
CREATE DATABASE remita_webhooks;
```

### 4. Run migrations
```bash
npm run migrate
```

### 5. Start the server
```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/webhooks/remita` | Receive a Remita webhook |
| `GET` | `/api/webhooks` | List all stored events (paginated) |
| `GET` | `/api/webhooks/stats` | Summary statistics |
| `GET` | `/api/webhooks/:id` | Get single event by ID |
| `GET` | `/api-docs` | Swagger UI |
| `GET` | `/health` | Health check |

---

## Signature Verification Flow

```
Remita Server
     │
     │  POST /api/webhooks/remita
     │  Header: x-remita-signature: <HMAC-SHA512 HEX UPPERCASE>
     │  Body: { raw JSON payload }
     ▼
rawBodyCapture middleware
  → captures exact bytes into req.rawBody
     │
     ▼
verifyRemitaSignature middleware
  → HMAC-SHA512(req.rawBody, REMITA_WEBHOOK_SECRET).toUpperCase()
  → timingSafeEqual(computed, received)
  → sets req.signatureValid = true/false
     │
     ▼
webhookController.receiveWebhook
  → saves event to PostgreSQL (always, even if invalid)
  → if invalid → HTTP 401, status = REJECTED
  → if valid   → HTTP 200, status = PROCESSED
```

---

## Filtering Events (Query Params)

```
GET /api/webhooks?page=1&limit=20&status=VERIFIED&eventType=transaction.update&rrr=250222806555
```

Available statuses: `RECEIVED`, `VERIFIED`, `REJECTED`, `PROCESSED`, `FAILED`

---

## Testing with cURL

```bash
# Generate a test signature (replace SECRET with your actual secret)
SECRET="your_shared_secret_here"
PAYLOAD='{"id":338925,"eventType":"transaction.update","retryCount":0,"dateCreated":1752857021,"lastUpdated":null,"eventData":{"rrr":"250222806555","externalTransRef":"1753279019","transRef":"250723145658","responseCode":"51","productId":"1088","platform":"RPSL","transactionType":"BILLS_PAYMENT","distributorId":"RPSL","settlementAccountNumber":"9110001829","settlementBankCode":"070","dateCreated":"2025-07-23T13:56:59.151163Z","processCode":"51","processMessage":"Not sufficient funds","description":"","terminalId":"RPSL005A","merchantId":"C0000198935","dateTime":"2025-07-23","cardNumber":"555940****3633D**************","cardHolderName":"","rrn":"250723145658","amount":0.95,"transactionReference":"1753279019","feeAmount":3,"stan":"135658","authCode":"000001"}}'

SIG=$(echo -n "$PAYLOAD" | openssl dgst -sha512 -hmac "$SECRET" | awk '{print toupper($2)}')

curl -X POST http://localhost:3000/api/webhooks/remita \
  -H "Content-Type: application/json" \
  -H "x-remita-signature: $SIG" \
  -d "$PAYLOAD"
```

---

## Security Notes

- Raw body is captured **before** JSON parsing to ensure HMAC is computed on the original bytes.
- `crypto.timingSafeEqual` is used to prevent timing-based attacks.
- Every request is stored, regardless of signature validity, for full audit trail.
- The shared secret is loaded from environment variables — never hardcoded.
# Remita_webook
# Remita_webook
