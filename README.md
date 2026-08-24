# RT — Portfolio Site

Static portfolio built with plain HTML/CSS/JS (no build step, no framework) —
so it deploys directly to an S3 static website bucket with zero tooling.

## Files
```
index.html        Main page (all sections: hero, work, stack, experience, contact)
css/styles.css     Design tokens + dark/light themes + responsive layout
js/script.js       Theme toggle, scroll reveal, stat counters, hero animation
```

## Deploy to S3 (console)

1. **Create a bucket**
   S3 → Create bucket → name it (e.g. `rt-portfolio`) → uncheck
   "Block all public access" → acknowledge the warning → Create.

2. **Upload the files**
   Open the bucket → Upload → drag in `index.html`, the `css/` folder, and
   the `js/` folder, keeping the same folder structure → Upload.

3. **Enable static website hosting**
   Bucket → Properties tab → scroll to "Static website hosting" → Edit →
   Enable → Index document: `index.html` → Save changes.
   Copy the **Bucket website endpoint** shown here — that's your live URL.

4. **Make the objects public**
   Bucket → Permissions tab → Bucket policy → Edit → paste (replace
   `YOUR-BUCKET-NAME`):
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Sid": "PublicReadGetObject",
         "Effect": "Allow",
         "Principal": "*",
         "Action": "s3:GetObject",
         "Resource": "arn:aws:s3:::YOUR-BUCKET-NAME/*"
       }
     ]
   }
   ```
   Save changes.

5. **Visit the site**
   Open the bucket website endpoint from step 3 — your portfolio is live.

## Deploy via AWS CLI (faster if you already use it)

```bash
aws s3 mb s3://rt-portfolio
aws s3 sync . s3://rt-portfolio \
  --exclude "README.md" \
  --exclude ".git/*"
aws s3 website s3://rt-portfolio --index-document index.html
aws s3api put-bucket-policy --bucket rt-portfolio --policy '{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "PublicReadGetObject",
    "Effect": "Allow",
    "Principal": "*",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::rt-portfolio/*"
  }]
}'
```
Your URL: `http://rt-portfolio.s3-website-<region>.amazonaws.com`

## Optional: put CloudFront + HTTPS + a custom domain in front

S3 static website endpoints are HTTP-only. For `https://` on your own
domain:
1. Request/verify a certificate in **ACM** (must be in `us-east-1` for
   CloudFront) for your domain.
2. Create a **CloudFront** distribution with the S3 website endpoint (not
   the S3 REST endpoint) as the origin, attach the certificate, add your
   domain as an alternate domain name (CNAME).
3. In **Route 53** (or your DNS provider), point the domain at the
   CloudFront distribution (an ALIAS/A record if using Route 53).

## Editing content later

- Project cards, stats, and contact info live directly in `index.html` —
  no build/compile step, just edit and re-upload the changed files.
- Colors and spacing are CSS variables at the top of `css/styles.css`
  (`:root`, `[data-theme="dark"]`, `[data-theme="light"]`) if you want to
  retheme without touching layout code.
