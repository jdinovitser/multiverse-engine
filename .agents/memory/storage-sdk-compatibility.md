---
name: App Storage SDK compatibility
description: SDK compatibility constraint for the supplied Replit object-storage client.
---

Keep the supplied App Storage client on the compatible Google Cloud Storage 7.x / google-auth-library 9.x family unless the authentication adapter is deliberately upgraded.

**Why:** Installing Storage 9.x with auth 11.x made the unmodified sidecar-backed client fail uploads with “Unable to detect a Project Id”. The compatible family successfully uploaded and served the same assets without changing its authentication constructor.

**How to apply:** When upgrading storage dependencies, verify a real small write/read against App Storage before accepting the upgrade. Do not replace the sidecar authentication constructor with inferred credentials or service-account settings.
