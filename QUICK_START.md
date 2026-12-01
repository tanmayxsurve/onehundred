# 🚀 Quick Start Guide - Deploy in 5 Minutes

Your onehundred platform is **ready to deploy**. Here's the fastest path to live.

## ⚡ The 5-Minute Deploy

### 1️⃣ Install & Login (1 min)
```bash
npm install -g wrangler
wrangler login
```

### 2️⃣ Create Database (1 min)
```bash
wrangler d1 create onehundred_spaces
```
**Copy the `database_id` from output!**

### 3️⃣ Update Config (30 sec)
```bash
# Edit wrangler.toml and paste your database_id
# [[d1_databases]]
# database_id = "YOUR_ID_HERE"
```

### 4️⃣ Initialize Schema (1 min)
```bash
wrangler d1 execute onehundred_spaces --file=./schema.sql
```

### 5️⃣ Deploy (1.5 min)
```bash
npm run build
wrangler pages deploy
```

**✅ Done!** Your site is live. 🎉

---

## 📋 What You Get

- ✅ 100 spaces with sequential pricing
- ✅ Full claim flow
- ✅ Real-time grid updates
- ✅ Cloudflare D1 database
- ✅ Global CDN distribution
- ✅ HTTPS everywhere
- ✅ Zero-cost hosting

---

## 🔗 Important Links

- **GitHub**: https://github.com/tanmayxsurve/onehundred
- **Full Deployment Guide**: See `DEPLOYMENT_CHECKLIST.md`
- **Technical Details**: See `CLOUDFLARE_DEPLOYMENT.md`
- **Complete Summary**: See `COMPLETION_SUMMARY.md`

---

## 🧪 Quick Test After Deploy

1. Visit your live URL
2. Click "How it works" - should scroll smoothly ✨
3. Click "Claim space 001"
4. Enter `github.com` as website
5. Click through checkout
6. **New claimed space appears on grid with GitHub logo!** 🚀

---

## 💬 Need Help?

- **Spaces not showing?** → Check if D1 has data
  ```bash
  wrangler d1 execute onehundred_spaces --command="SELECT COUNT(*) FROM spaces;"
  ```
  Should show: `100`

- **API returning errors?** → Verify D1 binding in Cloudflare Dashboard

- **Build fails?** → Run `npm run build` locally to debug

---

## 📊 Key Stats

| Item | Value |
|------|-------|
| Spaces | 100 |
| Grid | 10×10 |
| Starting Price | $5 |
| Max Price | $500 |
| Total Revenue (100%) | $25,250 |
| Deployment Time | 5 min |
| Monthly Cost | $0 (free tier) |

---

**You're ready. Deploy now!** 🚀
