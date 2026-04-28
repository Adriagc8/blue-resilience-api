#!/usr/bin/env sh
set -euo pipefail

echo "[localstack] init: creating SQS queues and S3 bucket (if configured)"

# SQS queues (names must match env defaults/values used by API in localstack mode)
awslocal sqs create-queue --queue-name "ops-events" >/dev/null
awslocal sqs create-queue --queue-name "report-jobs" >/dev/null

# S3 bucket (optional). If S3_BUCKET is not set, keep a default.
BUCKET="${S3_BUCKET:-blue-resilience-local}"
awslocal s3 mb "s3://${BUCKET}" >/dev/null 2>&1 || true

echo "[localstack] init: done"

