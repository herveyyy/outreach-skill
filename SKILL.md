---
name: create-proposal-web
description: Use when profiling a business prospect, generating a custom proposal landing page mockup in Stitch, saving resources locally, and drafting/sending a proposal email via Gmail.
---

# create-proposal-web

## Overview

This skill automates the workflow for prospect outreach: profiling a prospect business, generating a custom proposal landing page in Stitch, saving the profile and design to a local directory, and drafting an outreach email.

## Workflow Execution Steps

### 0. Setup Skill Profile (First Time Only)

Ensure the user configures their personal profile metadata (name, title, email, folder paths, etc.):

```bash
node <skill_dir>/scripts/setup-skill-profile.mjs
```

### 1. Collect Prospect Details

Ask the user or retrieve the following prospect details:

- Business Name (`{businessName}`)
- Address
- Email
- Contact Number
- (Optional) Industry / Design style preference / Business details

### 2. Profile the Business locally

Run the helper script to save the structured profile in the prospect directory:

```bash
node <skill_dir>/scripts/create-proposal.mjs profile "{businessName}" "{address}" "{email}" "{phone}" "[optional_extra_details]"
```

Target directory: `<prospectListDir>/{businessName}`
Target file: `profile.json`

### 3. Generate Stitch Design System and Mockup

1. Create a new Stitch project named `{businessName} - Web Proposal` using the `create_project` MCP tool:
   - Request argument: `title` = `"{businessName} - Web Proposal"`
   - Record the returned `projectId`.
2. You must generate **8 separate screens** within this project. For each screen, formulate a tailored text prompt based on the prospect's industry and style preferences, then invoke the `generate_screen_from_text` MCP tool. 

The 8 required screens are:
   - **Desktop version:** 
     1. Landing page
     2. Careers page
     3. About page
     4. Sample page (e.g., e-commerce, audit, coffee shop, print shop, POS, etc., tailored to the business)
   - **Mobile preview:** 
     5. Landing page
     6. Careers page
     7. About page
     8. Sample page

> [!IMPORTANT]
> **Stitch Tool Call Handling:**
>
> - If `generate_screen_from_text` times out or fails with a connection error, **do not retry**.
> - Instead, call the `get_screen` method every 30 seconds for up to 10 times to check if the generation completed in the background.

### 4. Download and Save the Designs

1. Retrieve the screen details using `get_screen`, extracting the `htmlCode.downloadUrl` and `screenshot.downloadUrl` for each of the 8 generated screens, and the `htmlCode.stitchJsonUrl` (or equivalent) for the project configuration.
2. Run the helper script to download and save each generated HTML screen and PNG screenshot into its respective folder locally:

   **Desktop Screens & Screenshots:**
   ```bash
   node <skill_dir>/scripts/create-proposal.mjs download "{desktopLandingHtmlUrl}" "<prospectListDir>/{businessName}/screens/desktop/landingpage.html"
   node <skill_dir>/scripts/create-proposal.mjs download "{desktopLandingPngUrl}" "<prospectListDir>/{businessName}/screens/desktop/landingpage.png"
   node <skill_dir>/scripts/create-proposal.mjs download "{desktopCareersHtmlUrl}" "<prospectListDir>/{businessName}/screens/desktop/careers_page.html"
   node <skill_dir>/scripts/create-proposal.mjs download "{desktopCareersPngUrl}" "<prospectListDir>/{businessName}/screens/desktop/careers_page.png"
   node <skill_dir>/scripts/create-proposal.mjs download "{desktopAboutHtmlUrl}" "<prospectListDir>/{businessName}/screens/desktop/about_page.html"
   node <skill_dir>/scripts/create-proposal.mjs download "{desktopAboutPngUrl}" "<prospectListDir>/{businessName}/screens/desktop/about_page.png"
   node <skill_dir>/scripts/create-proposal.mjs download "{desktopSampleHtmlUrl}" "<prospectListDir>/{businessName}/screens/desktop/sample_page.html"
   node <skill_dir>/scripts/create-proposal.mjs download "{desktopSamplePngUrl}" "<prospectListDir>/{businessName}/screens/desktop/sample_page.png"
   ```

   **Mobile Screens & Screenshots:**
   ```bash
   node <skill_dir>/scripts/create-proposal.mjs download "{mobileLandingHtmlUrl}" "<prospectListDir>/{businessName}/screens/mobile/landingpage.html"
   node <skill_dir>/scripts/create-proposal.mjs download "{mobileLandingPngUrl}" "<prospectListDir>/{businessName}/screens/mobile/landingpage.png"
   node <skill_dir>/scripts/create-proposal.mjs download "{mobileCareersHtmlUrl}" "<prospectListDir>/{businessName}/screens/mobile/careers_page.html"
   node <skill_dir>/scripts/create-proposal.mjs download "{mobileCareersPngUrl}" "<prospectListDir>/{businessName}/screens/mobile/careers_page.png"
   node <skill_dir>/scripts/create-proposal.mjs download "{mobileAboutHtmlUrl}" "<prospectListDir>/{businessName}/screens/mobile/about_page.html"
   node <skill_dir>/scripts/create-proposal.mjs download "{mobileAboutPngUrl}" "<prospectListDir>/{businessName}/screens/mobile/about_page.png"
   node <skill_dir>/scripts/create-proposal.mjs download "{mobileSampleHtmlUrl}" "<prospectListDir>/{businessName}/screens/mobile/sample_page.html"
   node <skill_dir>/scripts/create-proposal.mjs download "{mobileSamplePngUrl}" "<prospectListDir>/{businessName}/screens/mobile/sample_page.png"
   ```

3. Run the helper script to download and save the Stitch JSON configuration locally:
   ```bash
   node <skill_dir>/scripts/create-proposal.mjs download "{stitchJsonUrl}" "<prospectListDir>/{businessName}/stitch.json"
   ```

### 5. Draft or Send the Outreach Email

Run the helper script to draft the email (saved to drafts folder in Gmail, attaching all local screenshots found under the screens directory):
```bash
node <skill_dir>/scripts/create-proposal.mjs draft "{businessName}" "{prospect_email}" "<prospectListDir>/{businessName}/screens"
```

Or, send the email directly via Gmail (attaching all local screenshots found under the screens directory):
```bash
node <skill_dir>/scripts/create-proposal.mjs send "{businessName}" "{prospect_email}" "<prospectListDir>/{businessName}/screens"
```

> [!NOTE]
> **Gmail Permission Fallback:**
>
> - The script will attempt to create the draft/send email in Gmail using the `gws` CLI.
> - If the user's Gmail authorization lacks `gmail.compose` (drafting) scope, the `draft` action will fail and save the draft text locally to `<prospectListDir>/{businessName}/email_draft.txt`. If you have the `gmail.send` scope, you can run the `send` action directly to bypass draft compose scopes.

## Common Mistakes & Solutions

- **PowerShell Wrapper Syntax Error:** When invoking raw `gws` command directly, PowerShell might prepend the `agy.exe` wrapper incorrectly. Always execute `gws.exe` by using its absolute path: `& "<gwsExePath>"`.
- **Stitch Timeouts:** Never call `generate_screen_from_text` repeatedly. Check for screen completion with `get_screen` polling instead.
- **Dangling Drafts:** If you cannot compose drafts in Gmail due to redirect_uri_mismatch or missing compose scope, run the `send` command to send directly (which only requires `gmail.send` scope).
