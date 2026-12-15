/* Shared site interactions. No analytics calls are sent until configured. */
(function () {
  "use strict";
  const menu = document.querySelector(".mobile-menu");
  if (menu) {
    menu.addEventListener("click", function(e) {
      if (e.target.closest("a[href]")) menu.open = false;
    });
    document.addEventListener("click", function(e) {
      if (menu.open && !menu.contains(e.target)) menu.open = false;
    });
    document.addEventListener("keydown", function(e) {
      if (e.key === "Escape" && menu.open) {
        menu.open = false;
        menu.querySelector("summary").focus();
      }
    });
    const wide = window.matchMedia("(min-width:1101px)");
    wide.addEventListener?.("change", function(e) { if(e.matches) menu.open = false; });
  }
  const GA_ID = ""; // Add your real GA4 measurement ID, e.g. G-XXXXXXXXXX.
  const SITE_URL = ""; // Add the confirmed live website origin, if different from location.origin.
  const validGA = /^G-[A-Z0-9]+$/.test(GA_ID);
  let tracking = false;
  function track(name, params) {
    if (tracking && typeof window.gtag === "function") window.gtag("event", name, params || {});
  }
  function enableAnalytics() {
    if (!validGA || tracking) return;
    tracking = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){window.dataLayer.push(arguments);};
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, {allow_google_signals:false, allow_ad_personalization_signals:false, page_location:location.origin + location.pathname});
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID);
    document.head.appendChild(script);
  }
  if (validGA) {
    const storageKey = "fls_analytics_choice";
    let choice = null;
    try { choice = localStorage.getItem(storageKey); } catch (_) {}
    if (choice === "yes") enableAnalytics();
    const panel = document.createElement("div");
    panel.setAttribute("role","region");
    panel.setAttribute("aria-label","Analytics preferences");
    panel.style.cssText = "position:fixed;bottom:90px;left:12px;right:12px;max-width:440px;padding:16px;background:#171717;color:white;border:1px solid #555;border-radius:14px;z-index:30;box-shadow:0 4px 24px #0008";
    const label = document.createElement("p");
    label.textContent = "Optional analytics help us understand how our website is used. Accept or decline.";
    panel.appendChild(label);
    function setChoice(value) {
      try { localStorage.setItem(storageKey,value); } catch (_) {}
      panel.hidden = true;
      if (value === "yes") enableAnalytics();
      else if (tracking) { window["ga-disable-"+GA_ID]=true; location.reload(); }
    }
    for (const [label,value] of [["Accept analytics","yes"],["Decline","no"]]) {
      const btn=document.createElement("button");btn.type="button";btn.className="btn secondary";btn.style.margin="4px";btn.textContent=label;btn.addEventListener("click",()=>setChoice(value));panel.appendChild(btn);
    }
    panel.hidden = choice !== null;
    document.body.appendChild(panel);
    const preferences=document.createElement("button");preferences.type="button";preferences.className="btn secondary";preferences.textContent="Analytics preferences";preferences.addEventListener("click",()=>{panel.hidden=false;});document.querySelector("footer")?.appendChild(preferences);
  }
  document.addEventListener("click", function(e) {
    const a = e.target.closest && e.target.closest("a[href]");if(!a)return;
    const href=a.getAttribute("href") || "";
    if(href.startsWith("tel:")) track("phone_click");
    else if(href.startsWith("sms:")) track("text_click");
    else if(href.startsWith("mailto:")) track("email_click");
    else if(href.includes("#quote")) track("quote_click");
    else if(href.includes("customer-center.html")) track("customer_center_click");
    else if(href.includes("g.page/") || href.includes("google.com/maps")) track("google_reviews_click");
  });
  document.addEventListener("submit",function(e) {
    if(e.target.id==="quote-form") track("quote_form_submit_attempt");
    if(e.target.id==="customer-form") track("customer_request_submit_attempt");
    // These events represent browser submission attempts, not confirmed delivery.
    // Never send form values, names, emails, phone numbers or addresses to analytics.
  });

  // Keep visitors on our site and never report success on a timeout or rejected submission.
  for (const form of document.querySelectorAll("#quote-form, #customer-form")) {
    const button = form.querySelector('button[type="submit"]');
    if (!button || !window.fetch || !window.AbortController) continue;
    const originalLabel = button.textContent;
    const status = document.createElement("p");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.style.cssText = "margin:12px 0;font-weight:650;overflow-wrap:anywhere";
    const fallback = document.createElement("p");
    fallback.hidden = true;
    fallback.style.cssText = "margin:10px 0";
    fallback.append("Need help? ");
    const call = document.createElement("a");
    call.href = "tel:+19132637529"; call.className = "text-link"; call.textContent = "Call";
    const sms = document.createElement("a");
    sms.href = "sms:+19132637529"; sms.className = "text-link"; sms.textContent = "Text 913-263-7529";
    const email = document.createElement("a");
    email.className = "text-link"; email.textContent = "Email your request";
    email.href = "mailto:favreau.lawn.snow@gmail.com";
    fallback.append(call, " or ", sms, " · ", email, ".");
    form.append(status, fallback);
    let busy = false;
    form.addEventListener("submit", async function sendServiceRequest(event) {
      event.preventDefault();
      if (busy || !form.reportValidity()) return;
      busy = true; button.disabled = true; button.textContent = "Sending…";
      form.setAttribute("aria-busy", "true");
      status.style.color = "inherit"; status.textContent = "Sending your request now. No page reload needed."
      fallback.hidden = false;
      const controller = new AbortController();
      let timeout, slowNotice;
      const deadline = new Promise((_, reject) => {
        timeout = setTimeout(() => {
          reject(new Error("Submission deadline exceeded"));
          controller.abort();
        }, 8000);
      });
      try {
        const action = new URL(form.action);
        const isFormspree = action.origin === "https://formspree.io" && /^\/f\/[a-zA-Z0-9]+\/?$/.test(action.pathname);
        const isFormSubmit = action.origin === "https://formsubmit.co";
        if (!isFormspree && !isFormSubmit) throw new Error("Unexpected endpoint");
        const endpoint = isFormspree ? action.href : action.origin + "/ajax" + action.pathname;
        const data = Object.fromEntries(new FormData(form).entries());
        if (isFormspree) { delete data._template; data._gotcha = data._honey || ""; delete data._honey; data.form_type = form.id === "quote-form" ? "Quote request" : "Customer center request"; }
        const body = Object.entries(data).filter(([key, value]) => !key.startsWith("_") && value).map(([key, value]) => key + ": " + value).join("\n");
        const subject = form.id === "quote-form" ? "Website quote request" : "Customer center request";
        email.href = "mailto:favreau.lawn.snow@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        sms.href = "sms:+19132637529" + (/iPhone|iPad|iPod/i.test(navigator.userAgent) ? "&body=" : "?body=") + encodeURIComponent(subject + "\n" + body);
        // FormSubmit uses its AJAX endpoint without a separate CAPTCHA page.
        // Keep the existing honeypot; do not add automatic retries.
        slowNotice = setTimeout(() => {
          status.textContent = "Still sending. You can text or call us if you need immediate help.";
        }, 1200);
        const request = (async () => {
        const response = await fetch(endpoint, {
          method: "POST",
          // URL-encoded form data avoids the cross-origin JSON preflight.
          headers: { "Accept": "application/json" },
          body: new URLSearchParams(data),
          keepalive: true,
          signal: controller.signal,
          credentials: "omit"
        });
        const result = await response.json();
        return {response, result};
        })();
        const {response, result} = await Promise.race([request, deadline]);
        const message = typeof result?.message === "string" ? result.message : "";
        const accepted = isFormspree ? result?.ok === true : (result?.success === true || result?.success === "true");
        if (!response.ok || !accepted ||
            /activat|confirm your email|verify your email|captcha|not sent|fail|error|invalid|spam|limit|blocked|not found/i.test(message)) {
          throw new Error("Submission not confirmed");
        }
        status.style.color = "#a3e5af";
        status.textContent = "Thank you! Your request was accepted. Our team will contact you soon.";
        track(form.id === "quote-form" ? "quote_form_accepted" : "customer_request_accepted");
        fallback.hidden = true;
        form.reset();
      } catch (error) {
        status.style.color = "#ffaaa9";
        status.textContent = "We couldn’t confirm delivery. Your details are still here. Text or email your request using the links below, or call us to confirm. Please avoid submitting twice.";
        fallback.hidden = false;
      } finally {
        clearTimeout(timeout); clearTimeout(slowNotice); busy = false; button.disabled = false;
        button.textContent = originalLabel; form.removeAttribute("aria-busy");
      }
    });
  }

  document.querySelectorAll("#our-work .comparison").forEach(function(original,index){
    const imgs=original.querySelectorAll("img"); if(imgs.length!==2)return;
    const slider=document.createElement("div");slider.className="compare-slider";
    const before=imgs[0].cloneNode();const after=imgs[1].cloneNode();after.classList.add("after");
    slider.append(before,after);
    for(const [name,cl] of [["Before","before-label"],["After","after-label"]]){const span=document.createElement("span");span.className=cl;span.textContent=name;slider.appendChild(span);}
    const line=document.createElement("span");line.className="compare-line";line.setAttribute("aria-hidden","true");slider.appendChild(line);
    const control=document.createElement("div");control.className="compare-control";
    const label=document.createElement("label");label.htmlFor="compare-"+index;label.textContent="Slide to compare before and after";
    const range=document.createElement("input");range.type="range";range.min="0";range.max="100";range.value="50";range.id=label.htmlFor;
    range.addEventListener("input",()=>{slider.style.setProperty("--split",range.value+"%");});
    control.append(label,range);
    const wrapper=document.createElement("div");wrapper.append(slider,control);original.replaceWith(wrapper);
  });
  const req=document.getElementById("request");
  if(req){const initial=new URLSearchParams(location.search).get("request");if(Array.from(req.options).some(o=>o.value===initial))req.value=initial;}
  const share=document.getElementById("share-referral");
  if(share)share.addEventListener("click",async function(){
    const url=SITE_URL||location.origin;
    const status=document.getElementById("share-status");
    try {
      if(navigator.share){await navigator.share({title:"Favreau Lawn & Snow",text:"Local lawn care and snow removal in Johnson County",url});}
      else if(navigator.clipboard){await navigator.clipboard.writeText(url);status.textContent="Website link copied.";}
      else{status.textContent="Share this link: "+url;}
    }catch(e){if(e.name!=="AbortError")status.textContent="Share this link: "+url;}
  });
})();