# Favreau Lawn & Snow website setup

## What is ready
- Homepage crew photographs, starting mowing price ($40 per visit; final quote varies), local city pages, before/after sliders, Google review links and customer request center.
- The referral feature shares the website; it does not promise a reward or track referral credits.
- Estimate dates and service changes are requests, not confirmed appointments. The customer center is not a login, live schedule, invoice or payment portal.

## Turn on Google Analytics 4
1. Go to https://analytics.google.com/ and create or select a GA4 property and web stream for the deployed website.
2. Copy the real G- measurement ID into GA_ID in site-features.js.
3. Publish and accept analytics in the site preference panel. Confirm page views and test phone_click, text_click, quote_click, quote_form_submit_attempt, customer_request_submit_attempt, and google_reviews_click in Realtime/DebugView. Form events count submission attempts, not delivered leads.
4. Keep personal form values out of analytics. Use appropriate privacy notices and review the consent settings for your audience.

## Search Console and sitemap
1. Confirm the public production URL serving this repository (do not assume that a prior Base44 or GoDaddy URL serves it).
2. Open https://search.google.com/search-console/ and add the production property. Verify via DNS or the supplied Google verification method.
3. Create sitemap.xml with absolute HTTPS URLs for the homepage, team.html, lawn-care.html, landscaping.html, leaf-removal.html, hedge-trimming.html, debris-haul-off.html, snow-removal.html, olathe-lawn-care.html, lenexa-lawn-care.html, shawnee-lawn-care.html, overland-park-lawn-care.html and gardner-lawn-care.html. Exclude the noindex customer center.
4. Add the absolute sitemap URL to robots.txt, publish, and submit the sitemap in Search Console. Check indexing and crawl status. Only add canonical and Open Graph URL tags using the confirmed production domain.

## Real customer reviews
The homepage links to Google Maps and the supplied Google review-request URL. No customer testimonials, stars or review counts were verified. To show reviews on the site, use approved customer quotes with attribution or a compliant Google reviews integration. Do not copy reviews from other businesses or add self-serving LocalBusiness aggregate rating markup.

## Secure customer accounts and payments
Connect a real client portal (e.g. your existing service CRM's authenticated client hub) when its public login URL is available. Use the payment provider's hosted payment page rather than collecting card details in the website form. Test an invoice, a reschedule request and a payment with a test account before advertising live self-service. If implementing rewards, confirm eligibility and exact credit terms first.

## Deployment checklist
- Verify the actual live website shows the latest main branch.
- Open each new page on phone and desktop. Check images, comparison sliders, and link navigation.
- Submit a test quote and customer request with permission; verify FormSubmit activation and email receipt.
- Verify Google review links and analytics after configuration.
