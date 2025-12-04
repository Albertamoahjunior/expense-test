# Emit Processing Request Script Usage

## Quick Start

```bash
# Using npm script (recommended)
pnpm emit:processing-request

# Or directly with ts-node
pnpm ts-node -r tsconfig-paths/register scripts/emit-processing-request.ts
```

## With Custom Arguments

```bash
pnpm emit:processing-request --receiptId=my-receipt-123 --documentId=doc-456 --storageType=s3 --storageBucket=my-bucket
```

## Available Arguments

- `--receiptId` - Receipt ID (default: auto-generated)
- `--documentId` - Document ID (default: auto-generated)
- `--storageKey` - Storage key/path (default: 'receipts/2024/01/sample-receipt.pdf')
- `--storageType` - Storage type: 'local' or 's3' (default: 'local')
- `--storageBucket` - Storage bucket name (default: 'receipt-bucket')
- `--fileName` - File name (default: 'sample-receipt.pdf')
- `--userId` - User ID (default: 'user-123')
- `--country` - Country code (default: 'US')
- `--icp` - ICP identifier (default: 'icp-123')
- `--documentReader` - Document reader (default: 'tesseract')

## Environment Variables

Set these before running the script:

```bash
RABBITMQ_URL=amqp://localhost:5672
RABBITMQ_QUEUE=receipt_events
```

## Example: Emit S3 Event

```bash
pnpm emit:processing-request \
  --receiptId=receipt-001 \
  --documentId=doc-001 \
  --storageType=s3 \
  --storageBucket=my-receipts-bucket \
  --storageKey=receipts/2024/01/receipt-001.pdf \
  --fileName=receipt-001.pdf \
  --userId=user-456 \
  --country=GH \
  --icp=icp-789
```

## Example: Emit Local Storage Event

```bash
pnpm emit:processing-request \
  --receiptId=receipt-002 \
  --storageType=local \
  --storageBucket=local-receipts \
  --storageKey=receipts/2024/01/receipt-002.pdf
```

