# Security and child-safety model

## Current prototype limitations

- Installing a firewall package does not prove that an effective firewall policy is enabled.
- The current live-session configuration is a prototype and must not be treated as a finished family account model.
- A complete parent-control center, robust application allowlist, screen-time enforcement and browser-policy enforcement are not yet implemented.

## Required before a family-ready release

1. Create a separate parent administrator during installation.
2. Create a standard, non-sudo child account.
3. Define supported parental controls with a threat model and bypass documentation.
4. Test updates, account permissions, browser restrictions, firewall defaults and recovery.
5. Collect no child telemetry or personal information by default.
6. Publish a security contact and vulnerability disclosure process.

DNS filtering and SafeSearch are defence-in-depth only. They are not guaranteed content filters and do not replace adult supervision.
