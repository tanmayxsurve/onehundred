# THE REAL ISSUE

## What's happening:

1. User completes payment on Dodo
2. Dodo redirects to: `https://onehundred.dev/api/checkout/success?session_id=...&payment_id=...`
3. This endpoint tries to redirect to home page
4. BUT the redirect isn't working properly
5. So Dodo shows the status page instead

## Why redirect isn't working:

The `/api/checkout/success` route is running in NEXT.JS EDGE RUNTIME but trying to do a 302 redirect.
In edge runtime, redirects don't always work properly.

## The REAL fix:

Dodo expects the success_url endpoint to:
1. Accept the query parameters
2. Store them somewhere (database or session)
3. Return a 200 OK response
4. THEN client-side code fetches those params and redirects

OR: Don't use success_url at all. Use `return_url` instead, which works differently.

## Solution:

Make success_url endpoint store the session info and return JSON, not redirect.
Then the client will check and redirect.
