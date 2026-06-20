#!/usr/bin/env node
/**
 * setup-skill-profile.mjs
 * Interactive CLI helper to configure the config.json profile.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import readline from 'node:readline';

// ─── Resolve config.json next to this script (going one level up since we are in scripts/) ──────────────────────────────────
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const configPath = path.join(__dirname, '..', 'config.json');

// Read existing config or set defaults
let config = {
  user: {
    name: "Hervey Mapano",
    title: "Digital Experience Specialist",
    email: "hervey@example.com"
  },
  paths: {
    prospectListDir: "C:\\Users\\hmapa\\Documents\\Prospect list",
    gwsExe: "C:\\Users\\hmapa\\.gemini\\config\\plugins\\google-workspace-cli\\npm\\bin\\gws.exe"
  },
  email: {
    greeting: "Kia ora",
    signoff: "Ngā mihi",
    subjectTemplate: "Bespoke Web Design Proposal - {businessName}",
    bodyTemplate: "<div style=\"font-family: Arial, sans-serif; color: #333;\"><p>{greeting} {businessName} Team,</p><p>My name is {userName}, and I'm a digital experience builder. I recently profiled your business and was inspired to create a customized website design proposal for you.</p><p>To help you stand out and drive growth, I have generated a modern, high-converting website layout using Stitch. I've saved the proposal materials locally in your prospect directory:</p><ul><li><strong>Profile:</strong> profile.json</li><li><strong>Interactive Web Designs:</strong> /screens directory (saved under your prospect list directory)</li></ul><p>Here is a quick preview of the tailored responsive screens we generated for you:</p><table style=\"width: 100%; border-collapse: collapse; margin-top: 15px;\"><tr><th style=\"text-align: left; padding-bottom: 10px;\">Desktop Views</th><th style=\"text-align: left; padding-bottom: 10px;\">Mobile Previews</th></tr><tr><td style=\"padding-right: 10px; vertical-align: top;\"><div style=\"border: 1px dashed #ccc; padding: 20px; text-align: center; background: #f9f9f9; margin-bottom: 10px;\">[ Desktop Landing Page Screenshot ]</div><div style=\"border: 1px dashed #ccc; padding: 20px; text-align: center; background: #f9f9f9; margin-bottom: 10px;\">[ Desktop Careers Page Screenshot ]</div><div style=\"border: 1px dashed #ccc; padding: 20px; text-align: center; background: #f9f9f9; margin-bottom: 10px;\">[ Desktop About Page Screenshot ]</div><div style=\"border: 1px dashed #ccc; padding: 20px; text-align: center; background: #f9f9f9;\">[ Desktop Sample Page Screenshot ]</div></td><td style=\"vertical-align: top;\"><div style=\"border: 1px dashed #ccc; padding: 20px; text-align: center; background: #f9f9f9; margin-bottom: 10px; width: 60%; margin-left: auto; margin-right: auto;\">[ Mobile Landing Page Screenshot ]</div><div style=\"border: 1px dashed #ccc; padding: 20px; text-align: center; background: #f9f9f9; margin-bottom: 10px; width: 60%; margin-left: auto; margin-right: auto;\">[ Mobile Careers Page Screenshot ]</div><div style=\"border: 1px dashed #ccc; padding: 20px; text-align: center; background: #f9f9f9; margin-bottom: 10px; width: 60%; margin-left: auto; margin-right: auto;\">[ Mobile About Page Screenshot ]</div><div style=\"border: 1px dashed #ccc; padding: 20px; text-align: center; background: #f9f9f9; width: 60%; margin-left: auto; margin-right: auto;\">[ Mobile Sample Page Screenshot ]</div></td></tr></table><p style=\"margin-top: 20px;\">Our proposed design features a sleek, premium, and highly responsive user interface with curated typography, a harmonious color palette, and conversion-optimized call-to-actions.</p><p>I would love to walk you through this interactive layout and discuss how we can customize it further to achieve your business goals. Are you open to a brief 10-minute chat this week?</p><p>{signoff},<br><br><strong>{userName}</strong><br>{userTitle}<br>Email: <a href=\"mailto:{userEmail}\">{userEmail}</a></p></div>"
  }
};

if (fs.existsSync(configPath)) {
  try {
    config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
  } catch (err) {
    console.warn("Could not read existing config.json, resetting to defaults.");
  }
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const askQuestion = (query, defaultVal) => {
  return new Promise((resolve) => {
    rl.question(`${query} [${defaultVal}]: `, (answer) => {
      resolve(answer.trim() || defaultVal);
    });
  });
};

async function main() {
  console.log("=== Setup create-proposal-web Skill Profile ===\n");
  
  config.user.name = await askQuestion("User Name", config.user.name);
  config.user.title = await askQuestion("User Title", config.user.title);
  config.user.email = await askQuestion("User Email", config.user.email);
  config.paths.prospectListDir = await askQuestion("Prospect List Directory", config.paths.prospectListDir);
  config.paths.gwsExe = await askQuestion("Google Workspace CLI Path (gws.exe)", config.paths.gwsExe);
  config.email.greeting = await askQuestion("Email Greeting", config.email.greeting);
  config.email.signoff = await askQuestion("Email Signoff", config.email.signoff);

  fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8');
  console.log(`\n✅ Profile updated in: ${configPath}`);
  rl.close();
}

main().catch(err => {
  console.error("An error occurred during configuration:", err);
  rl.close();
});
