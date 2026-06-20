#!/usr/bin/env node
/**
 * create-proposal.mjs
 * CLI helper for the create-proposal-web skill.
 *
 * Usage (direct):
 *   node scripts/create-proposal.mjs profile  <name> <address> <email> <phone> [extra]
 *   node scripts/create-proposal.mjs download <url> <dest_path>
 *   node scripts/create-proposal.mjs draft    <name> <to_email> <html_path>
 *
 * Usage (npx from the skill directory):
 *   npx . profile  "Acme Corp" "123 Main St" "contact@acme.com" "+64 9 000 0000"
 *   npx . download "https://..." "C:\Users\hmapa\Documents\Prospect list\Acme Corp\proposal.html"
 *   npx . draft    "Acme Corp"  "contact@acme.com" "C:\Users\hmapa\Documents\Prospect list\Acme Corp\proposal.html"
 */

import fs   from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync }     from 'node:child_process';
import https from 'node:https';
import http  from 'node:http';

// ─── Resolve config.json next to this script (going one level up since we are in scripts/) ──────────────────────────────────
const __dirname  = path.dirname(fileURLToPath(import.meta.url));
const configPath = path.join(__dirname, '..', 'config.json');

if (!fs.existsSync(configPath)) {
  console.error(`[ERROR] config.json not found at: ${configPath}`);
  process.exit(1);
}

const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
const { user, paths, email: emailCfg } = config;

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Interpolate {tokens} in a template string */
function interpolate(template, vars) {
  return template.replace(/\{(\w+)\}/g, (_, key) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? vars[key] : `{${key}}`
  );
}

/** Ensure a directory exists */
function mkdirp(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

/** Download a URL to a file (supports http & https) */
function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    const proto  = url.startsWith('https') ? https : http;
    const tmpBuf = [];

    const request = proto.get(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
    }, res => {
      // Follow redirects (up to 5)
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
        resolve(downloadFile(res.headers.location, destPath));
        return;
      }
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode} from ${url}`));
        return;
      }
      res.on('data', chunk => tmpBuf.push(chunk));
      res.on('end',  () => {
        mkdirp(path.dirname(destPath));
        fs.writeFileSync(destPath, Buffer.concat(tmpBuf), 'utf-8');
        resolve();
      });
    });

    request.on('error', reject);
  });
}

// ─── Actions ──────────────────────────────────────────────────────────────────

/**
 * profile <name> <address> <email> <phone> [extra]
 * Saves a profile.json for the prospect.
 */
function saveProfile(name, address, email, phone, extra) {
  const destDir = path.join(paths.prospectListDir, name);
  mkdirp(destDir);

  const profile = { businessName: name, address, email, contactNumber: phone };
  if (extra) profile.extraDetails = extra;

  const destFile = path.join(destDir, 'profile.json');
  fs.writeFileSync(destFile, JSON.stringify(profile, null, 2), 'utf-8');
  console.log(`✅ Profile saved to: ${destFile}`);
}

/**
 * download <url> <dest_path>
 * Downloads the generated HTML file to the given destination path.
 */
async function downloadHtml(url, destPath) {
  console.log(`⬇️  Downloading HTML from: ${url}`);
  try {
    await downloadFile(url, destPath);
    console.log(`✅ HTML saved to: ${destPath}`);
  } catch (err) {
    console.error(`❌ Download failed: ${err.message}`);
    process.exit(1);
  }
}

/** Recursively list all files in a directory */
function getFilesRecursively(dir) {
  if (!fs.existsSync(dir)) return [];
  const stat = fs.statSync(dir);
  if (!stat.isDirectory()) return [dir];

  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const filePath = path.join(dir, file);
    const statFile = fs.statSync(filePath);
    if (statFile.isDirectory()) {
      results = results.concat(getFilesRecursively(filePath));
    } else {
      results.push(filePath);
    }
  }
  return results;
}

/**
 * Helper to build a styled HTML body, embedding screenshots inline.
 */
function buildHtmlBody(name, destDir) {
  const greeting = emailCfg.greeting || 'Kia ora';
  const signoff = emailCfg.signoff || 'Ngā mihi';
  const screensJsonPath = path.join(destDir, 'screens.json');
  
  let screensHtml = '';
  if (fs.existsSync(screensJsonPath)) {
    try {
      const screens = JSON.parse(fs.readFileSync(screensJsonPath, 'utf-8'));
      // Filter desktop screens for inline mockup preview
      const desktopScreens = screens.filter(s => s.type === 'DESKTOP');
      if (desktopScreens.length > 0) {
        screensHtml += '<div style="margin-top: 32px; border-top: 1px solid #dee6ca; padding-top: 24px;">';
        screensHtml += `<h2 style="color: #272e1b; font-family: Georgia, serif; font-size: 22px; margin-top: 0; margin-bottom: 16px;">Interactive Mockup Previews</h2>`;
        for (const screen of desktopScreens) {
          screensHtml += `
            <div style="margin-bottom: 28px;">
              <h3 style="color: #272e1b; font-family: Georgia, serif; font-size: 18px; margin-bottom: 6px;">${screen.title}</h3>
              <p style="color: #464840; font-size: 14px; margin-top: 0; margin-bottom: 12px;">Cozy mountain-style preview layout.</p>
              <img src="${screen.screenshotUrl}" alt="${screen.title}" style="width: 100%; border: 1px solid #c6c7bd; border-radius: 8px; display: block;"/>
            </div>
          `;
        }
        screensHtml += '</div>';
      }
    } catch (e) {
      console.warn('⚠️ Could not parse screens.json for inline images:', e.message);
    }
  }

  const html = `
<div style="font-family: sans-serif; color: #272e1b; background-color: #fbf9f4; padding: 32px; max-width: 650px; margin: 0 auto; border: 1px solid #dee6ca; border-radius: 12px;">
  <div style="text-align: center; margin-bottom: 24px;">
    <h1 style="color: #272e1b; font-family: Georgia, serif; font-size: 28px; margin: 0;">Bespoke Web Design Proposal</h1>
    <p style="color: #765749; font-style: italic; margin: 4px 0 0 0;">${name}</p>
  </div>
  
  <p style="font-size: 16px; line-height: 1.6;">${greeting} ${name} Team,</p>
  
  <p style="font-size: 16px; line-height: 1.6;">My name is <strong>${user.name}</strong>, and I'm a digital experience builder. I recently profiled your business and was inspired to create a customized website design proposal for you.</p>
  
  <p style="font-size: 16px; line-height: 1.6;">To help you stand out and drive growth, I have generated a modern, high-converting website design layout using Stitch. I have saved all raw files and designs locally in your prospect directory.</p>

  ${screensHtml}

  <div style="border-top: 1px solid #dee6ca; padding-top: 24px; margin-top: 24px; font-size: 16px; line-height: 1.6;">
    <p>Our proposed designs feature a sleek, premium, and highly responsive user interface with curated typography, a harmonious color palette, and conversion-optimized call-to-actions.</p>
    <p>I would love to walk you through this interactive layout and discuss how we can customize it further to achieve your business goals. Are you open to a brief 10-minute chat this week?</p>
  </div>
  
  <div style="margin-top: 32px; border-top: 1px solid #dee6ca; padding-top: 24px;">
    <p style="margin: 0; font-size: 16px; line-height: 1.6;">${signoff},</p>
    <p style="margin: 8px 0 0 0; font-size: 18px; font-weight: bold;">${user.name}</p>
    <p style="margin: 4px 0; color: #765749; font-size: 14px;">${user.title}</p>
    <p style="margin: 0; font-size: 14px;">Email: ${user.email}</p>
  </div>
</div>
  `;
  return html.trim();
}

/**
 * draft <name> <to_email> <html_path>
 * Builds and saves an email draft; optionally pushes it to Gmail via gws.
 */
function draftEmail(name, toEmail, htmlPath) {
  const destDir = path.join(paths.prospectListDir, name);
  mkdirp(destDir);

  const subject = interpolate(emailCfg.subjectTemplate, { businessName: name });
  const htmlBody = buildHtmlBody(name, destDir);

  // Always save a local HTML backup
  const htmlPathBackup = path.join(destDir, 'email_draft.html');
  fs.writeFileSync(htmlPathBackup, htmlBody, 'utf-8');
  console.log(`💾 Local HTML email backup saved to: ${htmlPathBackup}`);

  // Attempt Gmail draft via gws CLI
  if (!fs.existsSync(paths.gwsExe)) {
    console.warn(`⚠️  gws.exe not found at ${paths.gwsExe}. Keeping local backup only.`);
    return;
  }

  // Find any images to attach (as secondary backup files)
  const files = getFilesRecursively(htmlPath);
  const attachments = [];
  for (const file of files) {
    if (file.endsWith('.png') || file.endsWith('.jpg') || file.endsWith('.jpeg')) {
      attachments.push('--attach', file);
    }
  }

  console.log('📧 Attempting to create Gmail draft via gws…');
  const argsList = ['gmail', '+send', '--to', toEmail, '--subject', subject, '--body', htmlBody, '--html'];
  if (attachments.length > 0) {
    console.log(`📎 Attaching ${attachments.length / 2} screenshot image(s)...`);
    argsList.push(...attachments);
  }
  argsList.push('--draft');

  const result = spawnSync(
    paths.gwsExe,
    argsList,
    { encoding: 'utf-8' }
  );

  if (result.status === 0) {
    console.log('✅ Gmail draft created successfully!');
  } else {
    console.warn(`⚠️  Gmail draft failed (exit ${result.status}).`);
    if (result.stdout) console.log('STDOUT:', result.stdout);
    if (result.stderr) console.error('STDERR:', result.stderr);
    console.log(`📋 Copy/preview the HTML draft at: ${htmlPathBackup}`);
  }
}

/**
 * send <name> <to_email> <html_path>
 * Builds and sends an email directly via gws; attaches any screenshots found.
 */
function sendEmailDirectly(name, toEmail, htmlPath) {
  const destDir = path.join(paths.prospectListDir, name);
  mkdirp(destDir);

  const subject = interpolate(emailCfg.subjectTemplate, { businessName: name });
  const htmlBody = buildHtmlBody(name, destDir);

  // Always save a local HTML backup
  const htmlPathBackup = path.join(destDir, 'email_draft.html');
  fs.writeFileSync(htmlPathBackup, htmlBody, 'utf-8');
  console.log(`💾 Local HTML email backup saved to: ${htmlPathBackup}`);

  // Attempt Gmail send via gws CLI
  if (!fs.existsSync(paths.gwsExe)) {
    console.warn(`⚠️  gws.exe not found at ${paths.gwsExe}. Keeping local backup only.`);
    return;
  }

  // Find any images to attach
  const files = getFilesRecursively(htmlPath);
  const attachments = [];
  for (const file of files) {
    if (file.endsWith('.png') || file.endsWith('.jpg') || file.endsWith('.jpeg')) {
      attachments.push('--attach', file);
    }
  }

  console.log('📧 Attempting to send Gmail directly via gws…');
  const argsList = ['gmail', '+send', '--to', toEmail, '--subject', subject, '--body', htmlBody, '--html'];
  if (attachments.length > 0) {
    console.log(`📎 Attaching ${attachments.length / 2} screenshot image(s)...`);
    argsList.push(...attachments);
  }

  const result = spawnSync(
    paths.gwsExe,
    argsList,
    { encoding: 'utf-8' }
  );

  if (result.status === 0) {
    console.log('✅ Email sent successfully!');
  } else {
    console.warn(`⚠️  Email send failed (exit ${result.status}).`);
    if (result.stdout) console.log('STDOUT:', result.stdout);
    if (result.stderr) console.error('STDERR:', result.stderr);
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────

const [,, action, ...args] = process.argv;

const HELP = `
Usage:
  create-proposal profile  <name> <address> <email> <phone> [extra_details]
  create-proposal download <url> <dest_path>
  create-proposal draft    <name> <to_email> <html_path>
  create-proposal send     <name> <to_email> <html_path>
`.trim();

switch (action) {
  case 'profile': {
    const [name, address, email, phone, extra] = args;
    if (!name || !address || !email || !phone) { console.error(HELP); process.exit(1); }
    saveProfile(name, address, email, phone, extra);
    break;
  }
  case 'download': {
    const [url, dest] = args;
    if (!url || !dest) { console.error(HELP); process.exit(1); }
    await downloadHtml(url, dest);
    break;
  }
  case 'draft': {
    const [name, toEmail, htmlPath] = args;
    if (!name || !toEmail || !htmlPath) { console.error(HELP); process.exit(1); }
    draftEmail(name, toEmail, htmlPath);
    break;
  }
  case 'send': {
    const [name, toEmail, htmlPath] = args;
    if (!name || !toEmail || !htmlPath) { console.error(HELP); process.exit(1); }
    sendEmailDirectly(name, toEmail, htmlPath);
    break;
  }
  default:
    console.error(`Unknown action: ${action ?? '(none)'}\n\n${HELP}`);
    process.exit(1);
}
