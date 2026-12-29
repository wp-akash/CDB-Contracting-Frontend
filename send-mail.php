<?php
/**
 * Contact form handler for CDB Contracting LLC.
 *
 * Receives the form on /contact and the shorter one on the home page (the one
 * with a Subject field), and emails them, with any drawings or
 * photos attached, by logging in to the mailbox over SMTP. Uploaded files go
 * into the email only; nothing is kept on the server.
 *
 * Mailbox settings live in mail-config.php. Both files need a host that runs
 * PHP. .user.ini next to this file raises PHP's own upload limits.
 */

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function respond($ok, $message, $code = 200)
{
    http_response_code($code);
    echo json_encode(array('ok' => $ok, 'message' => $message));
    exit;
}

// Only the home page form has a Subject field.
$is_home_form = isset($_POST['subject']);

$fail_message = 'Your message was not sent. Please try again, or WhatsApp us on +971 58 996 9219.';
$sent_message = 'Thank you. We have your details and will contact you by phone or email. To add photos, WhatsApp us on +971 58 996 9219.';
if ($is_home_form) {
    $fail_message = 'Sorry, your enquiry could not be sent. Please email info@cdbcontracting.ae directly.';
    $sent_message = 'Thank you. Your enquiry has been sent. We will contact you soon.';
}

// The form on /contact lists the same services, limits and file types.
$services = array(
    'Villa and residential construction',
    'Commercial and industrial buildings',
    'Civil and external works',
    'Interlock paving',
    'Concrete flooring and epoxy',
    'Steel and shuttering',
    'Renovation and fit-out',
    'Turnkey construction',
    'Not sure yet',
);
$max_files  = 5;
$max_bytes  = 10 * 1024 * 1024; // all files together
$file_types = array(
    'pdf'  => 'application/pdf',
    'jpg'  => 'image/jpeg',
    'jpeg' => 'image/jpeg',
    'png'  => 'image/png',
    'webp' => 'image/webp',
    'heic' => 'image/heic',
    'dwg'  => 'application/octet-stream',
    'dxf'  => 'application/octet-stream',
);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Method not allowed.', 405);
}
// PHP empties the whole form when the upload is over post_max_size.
if (!$_POST && !empty($_SERVER['CONTENT_LENGTH'])) {
    respond(false, 'These files are too large. Send fewer here, or WhatsApp them to us on +971 58 996 9219.', 413);
}

$config_file = __DIR__ . '/mail-config.php';
if (!is_file($config_file)) {
    error_log('send-mail.php: mail-config.php is missing.');
    respond(false, $fail_message, 500);
}
$config = require $config_file;

// ----------------------------------------------------------------------
// Spam traps
// ----------------------------------------------------------------------
// A hidden field that real visitors never see or fill in.
if (!empty($_POST['website'])) {
    respond(true, $sent_message);
}
// Forms submitted faster than 3 seconds after the page loaded.
$started = isset($_POST['started']) ? (int) $_POST['started'] : 0;
if ($started > 0 && (round(microtime(true) * 1000) - $started) < 3000) {
    respond(true, $sent_message);
}

// ----------------------------------------------------------------------
// Read and check the form
// ----------------------------------------------------------------------
function field($key, $max)
{
    $value = isset($_POST[$key]) && is_string($_POST[$key]) ? trim($_POST[$key]) : '';
    if (function_exists('mb_substr')) {
        return mb_substr($value, 0, $max, 'UTF-8');
    }
    return substr($value, 0, $max);
}

// Removes line breaks so nobody can inject extra mail headers.
function one_line($value)
{
    return trim(preg_replace('/[\r\n\t]+/', ' ', $value));
}

$name     = one_line(field('name', 100));
$subject  = one_line(field('subject', 140));
$phone    = one_line(field('phone', 40));
$service  = one_line(field('service', 60));
$location = one_line(field('location', 200));
$email    = one_line(field('email', 254));
$message  = field('message', 2000);

if ($is_home_form) {
    if ($name === '' || $subject === '' || $email === '' || $phone === '' || $message === '') {
        respond(false, 'Please complete every field.', 422);
    }
} else {
    if ($name === '' || $phone === '' || $service === '' || $location === '') {
        respond(false, 'Please fill in your name, phone or WhatsApp, type of work and site location.', 422);
    }
    if (!in_array($service, $services, true)) {
        respond(false, 'Please choose the type of work.', 422);
    }
}
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(false, 'Please use a valid email address.', 422);
}

// ----------------------------------------------------------------------
// Drawings and photos (optional)
// ----------------------------------------------------------------------
$attachments = array();
$total_bytes = 0;
$uploads     = isset($_FILES['files']) && is_array($_FILES['files']['name']) ? $_FILES['files'] : null;

foreach ($uploads ? array_keys($uploads['name']) : array() as $i) {
    $error = $uploads['error'][$i];
    if ($error === UPLOAD_ERR_NO_FILE) {
        continue;
    }
    if ($error === UPLOAD_ERR_INI_SIZE || $error === UPLOAD_ERR_FORM_SIZE) {
        respond(false, 'These files are too large. Send fewer here, or WhatsApp them to us on +971 58 996 9219.', 413);
    }
    if ($error !== UPLOAD_ERR_OK || !is_uploaded_file($uploads['tmp_name'][$i])) {
        error_log('send-mail.php: upload error ' . $error);
        respond(false, $fail_message, 500);
    }

    $extension = strtolower(pathinfo($uploads['name'][$i], PATHINFO_EXTENSION));
    if (!isset($file_types[$extension])) {
        respond(false, 'Please use PDF, JPG, PNG, WebP, HEIC, DWG or DXF files.', 422);
    }
    $total_bytes += (int) $uploads['size'][$i];
    if (count($attachments) >= $max_files || $total_bytes > $max_bytes) {
        respond(false, 'Please send up to 5 files, 10 MB in total.', 413);
    }
    $content = file_get_contents($uploads['tmp_name'][$i]);
    if ($content === false) {
        error_log('send-mail.php: could not read an uploaded file.');
        respond(false, $fail_message, 500);
    }

    // Plain letters, digits, dots and dashes only, so the name is safe in a mail header.
    $base = preg_replace('/[^A-Za-z0-9._-]+/', '-', pathinfo($uploads['name'][$i], PATHINFO_FILENAME));
    $base = trim(substr($base, 0, 80), '.-');
    $attachments[] = array(
        'name'    => ($base === '' ? 'file-' . (count($attachments) + 1) : $base) . '.' . $extension,
        'type'    => $file_types[$extension],
        'content' => $content,
    );
}

// ----------------------------------------------------------------------
// Build the email
// ----------------------------------------------------------------------
$ip   = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : 'unknown';
$date = date('d M Y, H:i');

$body  = "New project details from the website\r\n";
$body .= "====================================\r\n\r\n";
$body .= "Name:              {$name}\r\n";
$body .= "Phone or WhatsApp: {$phone}\r\n";
if ($is_home_form) {
    $body .= "Subject:           {$subject}\r\n";
} else {
    $body .= "Type of work:      {$service}\r\n";
    $body .= "Site location:     {$location}\r\n";
}
$body .= "Email:             " . ($email === '' ? 'not given' : $email) . "\r\n";
$body .= "Files:             " . ($attachments ? implode(', ', array_column($attachments, 'name')) : 'none') . "\r\n\r\n";
$body .= "About the job:\r\n" . ($message === '' ? 'not given' : preg_replace('/\r\n|\r|\n/', "\r\n", $message)) . "\r\n\r\n";
$body .= "-------------------------------------\r\n";
$body .= "Sent: {$date} | IP: {$ip}\r\n";

function encode_header($text)
{
    return '=?UTF-8?B?' . base64_encode($text) . '?=';
}

$from_email = $config['username'];
$to_emails  = array_values(array_filter((array) $config['to_email']));
$domain     = substr(strrchr($from_email, '@'), 1);

$boundary   = 'cdb-' . bin2hex(random_bytes(16));

$headers = array(
    'Date: ' . date('r'),
    'From: ' . encode_header($config['from_name']) . " <{$from_email}>",
    'To: ' . implode(', ', array_map(function ($a) { return "<{$a}>"; }, $to_emails)),
);
if ($email !== '') {
    $headers[] = 'Reply-To: ' . encode_header($name) . " <{$email}>";
}
$headers[] = 'Subject: ' . encode_header($is_home_form ? 'Website enquiry: ' . $subject : 'Website: ' . $service);
$headers[] = 'Message-ID: <' . bin2hex(random_bytes(12)) . "@{$domain}>";
$headers[] = 'MIME-Version: 1.0';
$headers[] = 'Content-Type: multipart/mixed; boundary="' . $boundary . '"';

$raw_message  = implode("\r\n", $headers) . "\r\n\r\n";
$raw_message .= "--{$boundary}\r\n";
$raw_message .= "Content-Type: text/plain; charset=UTF-8\r\n";
$raw_message .= "Content-Transfer-Encoding: base64\r\n\r\n";
$raw_message .= chunk_split(base64_encode($body), 76, "\r\n");
foreach ($attachments as $file) {
    $raw_message .= "--{$boundary}\r\n";
    $raw_message .= "Content-Type: {$file['type']}; name=\"{$file['name']}\"\r\n";
    $raw_message .= "Content-Transfer-Encoding: base64\r\n";
    $raw_message .= "Content-Disposition: attachment; filename=\"{$file['name']}\"\r\n\r\n";
    $raw_message .= chunk_split(base64_encode($file['content']), 76, "\r\n");
}
$raw_message .= "--{$boundary}--\r\n";

// ----------------------------------------------------------------------
// Minimal SMTP client (SSL on 465, or STARTTLS on 587)
// ----------------------------------------------------------------------
class SmtpError extends Exception
{
}

function smtp_read($socket)
{
    $response = '';
    while (($line = fgets($socket, 515)) !== false) {
        $response .= $line;
        // A space after the 3-digit code marks the last line of the reply.
        if (strlen($line) < 4 || $line[3] === ' ') {
            break;
        }
    }
    if ($response === '') {
        throw new SmtpError('No response from SMTP server.');
    }
    return $response;
}

function smtp_cmd($socket, $command, $expect, $log_command = null)
{
    if ($command !== null) {
        // Attachments make this long, and fwrite may send only part of it at a time.
        $data = $command . "\r\n";
        for ($sent = 0, $length = strlen($data); $sent < $length; $sent += $written) {
            $written = fwrite($socket, substr($data, $sent, 65536));
            if (!$written) {
                throw new SmtpError('The connection closed while sending.');
            }
        }
    }
    $response = smtp_read($socket);
    $code = (int) substr($response, 0, 3);
    if (!in_array($code, (array) $expect, true)) {
        $shown = $log_command !== null ? $log_command : $command;
        throw new SmtpError("SMTP error after \"{$shown}\": " . trim($response));
    }
    return $response;
}

function smtp_send($config, $from, $to, $raw_message)
{
    $host     = $config['host'];
    $port     = (int) $config['port'];
    $secure   = strtolower($config['secure']);
    $prefix   = $secure === 'ssl' ? 'ssl://' : 'tcp://';
    $context  = stream_context_create(array('ssl' => array(
        'verify_peer'      => true,
        'verify_peer_name' => true,
        'peer_name'        => $host,
    )));

    $socket = @stream_socket_client(
        $prefix . $host . ':' . $port,
        $errno,
        $errstr,
        20,
        STREAM_CLIENT_CONNECT,
        $context
    );
    if (!$socket) {
        throw new SmtpError("Could not connect to {$host}:{$port} ({$errstr}).");
    }
    stream_set_timeout($socket, 60);

    try {
        $helo = isset($_SERVER['SERVER_NAME']) ? $_SERVER['SERVER_NAME'] : 'localhost';
        smtp_cmd($socket, null, 220);
        smtp_cmd($socket, "EHLO {$helo}", 250);

        if ($secure === 'tls') {
            smtp_cmd($socket, 'STARTTLS', 220);
            if (!stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
                throw new SmtpError('Could not start TLS encryption.');
            }
            smtp_cmd($socket, "EHLO {$helo}", 250);
        }

        smtp_cmd($socket, 'AUTH LOGIN', 334);
        smtp_cmd($socket, base64_encode($config['username']), 334, '[username]');
        smtp_cmd($socket, base64_encode($config['password']), 235, '[password]');

        smtp_cmd($socket, "MAIL FROM:<{$from}>", 250);
        foreach ((array) $to as $recipient) {
            smtp_cmd($socket, "RCPT TO:<{$recipient}>", array(250, 251));
        }
        smtp_cmd($socket, 'DATA', 354);

        // Dot-stuffing: lines starting with "." get an extra "."
        $data = preg_replace('/^\./m', '..', $raw_message);
        smtp_cmd($socket, $data . "\r\n.", 250, '[message body]');
        smtp_cmd($socket, 'QUIT', 221);
    } finally {
        fclose($socket);
    }
}

try {
    smtp_send($config, $from_email, $to_emails, $raw_message);
} catch (Exception $e) {
    // The details go to the server's PHP error log, never to the visitor.
    error_log('send-mail.php: ' . $e->getMessage());
    respond(false, $fail_message, 500);
}

respond(true, $sent_message);
