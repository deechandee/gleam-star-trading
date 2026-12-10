<?php
/**
 * Gleam Star Trading LLC — enquiry form mailer.
 * Sends form submissions through the site's own SMTP mailbox.
 * SMTP settings (incl. password) live OUTSIDE public_html in ../gleam-smtp-config.php
 */
header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');

function out($code, $arr) { http_response_code($code); echo json_encode($arr); exit; }
function clean($s, $max = 200) { $s = trim(str_replace(["\r", "\n"], ' ', (string)$s)); return mb_substr($s, 0, $max); }

// Find the settings file: home folder first, then public_html (also tolerates "gleam-smtp-config (1).php")
$cfgFile = null;
foreach ([dirname(__DIR__), __DIR__] as $dir) {
  $hits = glob($dir . '/gleam-smtp-config*.php') ?: [];
  if ($hits) { $cfgFile = $hits[0]; break; }
}
$cfg = $cfgFile ? (require $cfgFile) : null;
$pwSet = is_array($cfg) && !empty($cfg['pass']) && $cfg['pass'] !== 'PASTE_MAILBOX_PASSWORD_HERE';

// Status check (no secrets): /send.php?check=1
if (isset($_GET['check'])) out(200, ['config_found' => (bool)$cfgFile, 'in_home_folder' => $cfgFile ? dirname($cfgFile) === dirname(__DIR__) : false, 'password_set' => $pwSet]);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(405, ['ok' => false, 'error' => 'Method not allowed']);
if (!$cfgFile) out(500, ['ok' => false, 'error' => 'Mail not configured']);
if (!$pwSet) out(500, ['ok' => false, 'error' => 'Mail password not set']);
$logFile = dirname(__DIR__) . '/gleam-mail.log';
function logit($msg) { global $logFile; @file_put_contents($logFile, date('c') . ' ' . $msg . "\n", FILE_APPEND); }

// Same-site check
$origin = $_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? '');
$host = parse_url($origin, PHP_URL_HOST);
if ($host && !preg_match('/(^|\.)gleamstartrading\.com$/i', $host)) out(403, ['ok' => false, 'error' => 'Forbidden']);

// Honeypot: real visitors never fill this
if (!empty($_POST['website'])) out(200, ['ok' => true]);

// Simple rate limit: 5 submissions / 10 min per IP
$ip = $_SERVER['REMOTE_ADDR'] ?? '0';
$rlFile = sys_get_temp_dir() . '/gleam_rl_' . md5($ip);
$hits = array_filter(array_map('intval', @file($rlFile, FILE_IGNORE_NEW_LINES) ?: []), fn($t) => $t > time() - 600);
if (count($hits) >= 5) out(429, ['ok' => false, 'error' => 'Too many requests. Please try again later.']);
$hits[] = time(); @file_put_contents($rlFile, implode("\n", $hits));

$name     = clean($_POST['name'] ?? '', 120);
$email    = clean($_POST['email'] ?? '', 160);
$company  = clean($_POST['company'] ?? '', 160);
$phone    = clean($_POST['phone'] ?? '', 60);
$product  = clean($_POST['product'] ?? '', 120) ?: 'General inquiry';
$quantity = clean($_POST['quantity'] ?? '', 80);
$message  = trim(mb_substr((string)($_POST['message'] ?? ''), 0, 5000));
$page     = clean($_POST['page'] ?? '', 300);

if ($name === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL))
  out(422, ['ok' => false, 'error' => 'Please fill in the required fields.']);

$subject = 'Website inquiry: ' . $product . ($company ? ' — ' . $company : '');
$lines = [
  'New inquiry from gleamstartrading.com', '',
  'Product:  ' . $product,
  'Name:     ' . $name,
  'Email:    ' . $email,
];
if ($company)  $lines[] = 'Company:  ' . $company;
if ($phone)    $lines[] = 'Phone:    ' . $phone;
if ($quantity) $lines[] = 'Quantity: ' . $quantity;
$lines[] = ''; $lines[] = 'Message:'; $lines[] = $message; $lines[] = '';
if ($page) $lines[] = 'Sent from: ' . $page;
$lines[] = 'IP: ' . $ip;
$body = implode("\r\n", $lines);

$err = smtp_send($cfg, $cfg['to'], $subject, $body, $email, $name);
if ($err) { logit('SMTP error: ' . $err); out(502, ['ok' => false, 'error' => 'Could not send right now.']); }
logit('sent: ' . $product . ' from ' . $email);
out(200, ['ok' => true]);

/* ---------- minimal SMTP client (SSL 465 or STARTTLS 587) ---------- */
function smtp_send($c, $to, $subject, $body, $replyTo, $replyName) {
  $secure = $c['secure'] ?? 'ssl';
  $ctx = stream_context_create(['ssl' => [
    'verify_peer' => $c['verify_ssl'] ?? true, 'verify_peer_name' => $c['verify_ssl'] ?? true,
    'allow_self_signed' => !($c['verify_ssl'] ?? true), 'peer_name' => $c['host']]]);
  $remote = ($secure === 'ssl' ? 'ssl://' : 'tcp://') . $c['host'] . ':' . $c['port'];
  $fp = @stream_socket_client($remote, $errno, $errstr, 20, STREAM_CLIENT_CONNECT, $ctx);
  if (!$fp) return "connect $remote failed: $errstr ($errno)";
  stream_set_timeout($fp, 20);
  $read = function () use ($fp) { $d = ''; while (($l = fgets($fp, 515)) !== false) { $d .= $l; if (strlen($l) < 4 || $l[3] === ' ') break; } return $d; };
  $cmd = function ($line, $expect) use ($fp, $read) { if ($line !== null) fwrite($fp, $line . "\r\n"); $r = $read(); return (strpos($r, (string)$expect) === 0) ? null : trim($r); };
  $ehlo = 'EHLO ' . ($_SERVER['SERVER_NAME'] ?? 'localhost');
  if ($e = $cmd(null, 220)) return "greeting: $e";
  if ($e = $cmd($ehlo, 250)) return "ehlo: $e";
  if ($secure === 'tls') {
    if ($e = $cmd('STARTTLS', 220)) return "starttls: $e";
    if (!stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) return 'tls handshake failed';
    if ($e = $cmd($ehlo, 250)) return "ehlo2: $e";
  }
  if ($e = $cmd('AUTH LOGIN', 334)) return "auth: $e";
  if ($e = $cmd(base64_encode($c['user']), 334)) return "auth user: $e";
  if ($e = $cmd(base64_encode($c['pass']), 235)) return "auth pass rejected: $e";
  if ($e = $cmd('MAIL FROM:<' . $c['from'] . '>', 250)) return "mail from: $e";
  foreach ((array)$to as $rcpt) if ($e = $cmd('RCPT TO:<' . $rcpt . '>', 25)) return "rcpt $rcpt: $e";
  if ($e = $cmd('DATA', 354)) return "data: $e";
  $enc = fn($s) => '=?UTF-8?B?' . base64_encode($s) . '?=';
  $headers = [
    'Date: ' . date('r'),
    'From: ' . $enc($c['from_name']) . ' <' . $c['from'] . '>',
    'To: ' . implode(', ', (array)$to),
    'Reply-To: ' . $enc($replyName) . ' <' . $replyTo . '>',
    'Subject: ' . $enc($subject),
    'Message-ID: <' . bin2hex(random_bytes(12)) . '@' . substr(strrchr($c['from'], '@'), 1) . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
  ];
  $data = implode("\r\n", $headers) . "\r\n\r\n" . rtrim(chunk_split(base64_encode($body), 76, "\r\n")) . "\r\n.";
  if ($e = $cmd($data, 250)) return "send: $e";
  $cmd('QUIT', 221); fclose($fp);
  return null;
}
