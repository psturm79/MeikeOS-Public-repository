# Security and child-safety model

## Current preview limitations

MeikeOS is an early development preview, not a finished child-safe operating system.

- The images are intended for development and evaluation only.
- A complete parent administrator / standard child account flow is not yet implemented.
- Application allowlisting, screen-time enforcement and effective browser-policy enforcement are not yet implemented.
- Installing a firewall package does not prove that an effective firewall policy is enabled.
- Web filtering and SafeSearch are defence-in-depth only and can be bypassed.

## Required before a family-ready release

1. Create a separate parent administrator during installation.
2. Create a standard, non-sudo child account.
3. Define supported parental controls with a threat model and bypass documentation.
4. Test updates, account permissions, browser restrictions, firewall defaults and recovery.
5. Collect no child telemetry or personal information by default.
6. Publish a security contact and vulnerability disclosure process.

Do not use development preview images as an unsupervised child's daily operating system. Adult supervision remains necessary.
