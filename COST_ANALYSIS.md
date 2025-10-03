# Labor Policy Monitor - Cost Analysis

## 💰 Optimized Token Usage & Cost Estimates

### Optimizations Implemented

1. ✅ **Reduced HTML chunk size**: 50,000 → 25,000 characters (~50% reduction)
2. ✅ **Lowered max output tokens**: 4,000 → 2,000 tokens (~50% reduction)
3. ✅ **Smart caching**: Skip AI analysis if HTML content hasn't changed (uses MD5 hash)

---

## Cost Breakdown

### Claude Sonnet 4 Pricing
- **Input tokens**: $3 per million tokens
- **Output tokens**: $15 per million tokens

### Per API Call (Before Optimization)

**Input:**
- System prompt: ~300 tokens
- User message: ~100 tokens
- HTML content (50k chars): ~12,500 tokens
- **Total input: ~13,000 tokens**

**Output:**
- Max tokens: 4,000
- **Typical output: 500-2,000 tokens**

**Cost per call:**
- Input: 13,000 × $0.000003 = **$0.039**
- Output: 1,000 × $0.000015 = **$0.015**
- **Total: ~$0.054 per call**

### Per API Call (After Optimization)

**Input:**
- System prompt: ~300 tokens
- User message: ~100 tokens
- HTML content (25k chars): ~6,250 tokens
- **Total input: ~6,650 tokens**

**Output:**
- Max tokens: 2,000
- **Typical output: 500-1,000 tokens**

**Cost per call:**
- Input: 6,650 × $0.000003 = **$0.020**
- Output: 750 × $0.000015 = **$0.011**
- **Total: ~$0.031 per call**

---

## Cost Per Scan

### Before Optimization
- **4 sources × $0.054 = $0.216 per scan**
- No caching (always analyzes all sources)

### After Optimization
- **First run: 4 sources × $0.031 = $0.124**
- **Subsequent runs: 0-4 sources (only changed pages)**
- **Average: ~$0.05-$0.10 per scan** (assuming 1-2 sources change)

---

## Daily/Monthly/Yearly Costs

| Period | Before Optimization | After Optimization | Savings |
|--------|--------------------|--------------------|---------|
| **Per scan** | $0.22 | $0.05-$0.10 | 55-77% |
| **Daily** (9 AM cron) | $0.22 | $0.05-$0.10 | 55-77% |
| **Weekly** (7 scans) | $1.51 | $0.35-$0.70 | 54-77% |
| **Monthly** (30 scans) | $6.48 | $1.50-$3.00 | 54-77% |
| **Yearly** (365 scans) | $78.84 | $18.25-$36.50 | 54-77% |

---

## Expected Results Per Scan

### Items Returned
- **Filters:** Only policies from last 30 days
- **Typical results:** 0-5 policies per source
- **Total per scan:** 0-20 policies (realistic: 2-8)
- **Empty scans:** Common (many days have no new updates)

### Performance
- **Time per call:** 3-8 seconds (reduced from 5-10 sec)
- **Total scan time:** 12-32 seconds for 4 sources
- **Cached sources:** <1 second (skip AI analysis)

---

## Further Cost Reduction Options

### 1. Run Less Frequently
- **Weekly instead of daily:** Save ~77% ($6.48 → $1.50/month)
- **Bi-weekly:** Save ~88% ($6.48 → $0.75/month)

### 2. Target Specific Pages
- Only scrape `/newsroom/releases` instead of homepage
- Could reduce input tokens by another 30-50%

### 3. Use Haiku for Initial Screening
- Use Claude Haiku ($0.25 input, $1.25 output per million) for first pass
- Only use Sonnet for detailed extraction
- Could save 75-85% on most scans

### 4. Implement Webhook Subscriptions
- Some agencies offer RSS feeds or email alerts
- Could eliminate need for regular scraping
- Near-zero cost (only analyze when notified)

---

## Recommendations

### Current Setup (Optimized)
✅ **$1.50-$3.00/month** - Good balance of cost and freshness
✅ Daily automated scans
✅ Smart caching reduces redundant analysis
✅ 50% reduction in token usage

### Cost-Conscious Option
💡 **$0.50-$1.00/month** - Weekly scans with same optimizations
💡 Still catches all updates (most policies don't change daily)
💡 Can manually trigger scan anytime

### Premium Option
🚀 **$5-$10/month** - Multiple daily scans with Sonnet 4
🚀 Near real-time monitoring
🚀 Could add more sources (state-specific agencies)

---

## Summary

**Optimizations reduced costs by 55-77%:**
- From: **~$79/year** (daily, unoptimized)
- To: **~$18-$37/year** (daily, optimized)
- To: **~$6-$12/year** (weekly, optimized)

The current optimized setup provides excellent value - fresh daily monitoring of employment law changes across 3 jurisdictions for roughly **$2-3/month**.
