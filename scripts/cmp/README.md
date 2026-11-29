# Google CMP candidate — not a live integration

Panel evidence 29 Nov 2026: European regulations message published for almanyapusulasi.de; 0 impressions. Site rejected for low-value content; Policy Center no active violation. ads.txt reported not found in panel (last update 11 Sep); direct HTTP checks on root, www and HTTP redirect yielded 200 and same publisher, including Mediapartners-Google user agent. Homepage source has analytics consent but lacks AdSense and Funding Choices tags.

Google docs:
- https://support.google.com/adsense/answer/14660912 — same-account current AdSense tag, top-level window, cross-origin referrer.
- https://support.google.com/adsense/answer/10924669 — test with ?fc=alwaysshow&fctype=gdpr.
- https://support.google.com/adsense/answer/16053245 — advertising and analytics Consent Mode settings.
- https://support.google.com/adsense/answer/7679060 — ads.txt crawler requirements.

Existing privacy text section 8 explicitly states ad technology not yet active. Do not activate the tag before owner approves updated privacy/consent text, confirms exact publisher ID and confirms Auto ads OFF. No legal text or production code changed. Test fixture uses template, so script is inert; tests do not prove Google's CMP is serving.

Release acceptance: use official AdSense tag, ensure no auto/manual ads, test actual published message with official test URL in fresh TR/EN/DE desktop/mobile sessions; rejection, acceptance, partial choice, withdrawal, reload, direct landing, CMP failure, no analytics before separate analytics opt-in, no ad storage/requests inconsistent with choice; check TCF state through real Google CMP; avoid competing consent mode writers, verify actual cookies/network, CSP violations and no URL leakage. Preserve local analytics choice and its withdrawal; do not treat it as advertising consent. Do not activate ads prior to site approval. Require legal review of actual data flows and updated disclosures.
