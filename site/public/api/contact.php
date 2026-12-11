<?php
header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');
function out($code, $ok, $msg = '') { http_response_code($code); echo json_encode(['ok' => $ok, 'error' => $msg]); exit; }
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') out(405, false, 'Method not allowed');
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin && parse_url($origin, PHP_URL_HOST) !== ($_SERVER['HTTP_HOST'] ?? '')) out(403, false, 'Forbidden');
$cfg = require __DIR__ . '/config.php';
$in = json_decode(file_get_contents('php://input'), true);
if (!is_array($in)) out(400, false, 'Invalid request');
if (!empty($in['website'])) out(200, true); // honeypot: bots fill this hidden field
$name = trim((string)($in['name'] ?? '')); $email = trim((string)($in['email'] ?? ''));
$subject = trim((string)($in['subject'] ?? '')); $message = trim((string)($in['message'] ?? ''));
if ($name === '' || strlen($name) > 100 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($message) < 10 || strlen($message) > 2000) out(422, false, 'Invalid fields');
// Simple rate limit: 5 messages per hour per visitor
$f = sys_get_temp_dir() . '/pn_rl_' . md5($_SERVER['REMOTE_ADDR'] ?? 'x');
$hits = is_file($f) ? array_values(array_filter(array_map('intval', explode(',', (string)file_get_contents($f))), fn($t) => $t > time() - 3600)) : [];
if (count($hits) >= 5) out(429, false, 'Too many messages');
$hits[] = time(); @file_put_contents($f, implode(',', $hits));
$payload = json_encode(['name' => $name, 'email' => $email, 'subject' => substr($subject, 0, 100), 'message' => $message,
  'page' => substr((string)($in['page'] ?? ''), 0, 300), 'submittedAt' => gmdate('c')], JSON_UNESCAPED_UNICODE);
$ch = curl_init($cfg['endpoint']);
curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_HTTPHEADER => ['Content-Type: application/json'], CURLOPT_POSTFIELDS => $payload, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 15]);
curl_exec($ch); $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
($code >= 200 && $code < 300) ? out(200, true) : out(502, false, 'Could not deliver message');
