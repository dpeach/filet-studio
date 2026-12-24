<?php
/* Filet Studio save service. Designs live in SQLite outside the web root.
   Each design has two random 22-character ids:
     id  = edit link: load, update, delete
     vid = share link: view only */
declare(strict_types=1);
require __DIR__ . '/lib.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');

const MAX_BODY = 120000;
define('MAX_BYTES', (int)cfg('max_bytes'));          // total storage cap
define('SAVES_PER_HOUR', (int)cfg('saves_per_hour'));
define('SAVES_PER_DAY', (int)cfg('saves_per_day'));
define('KEEP_BACKUPS', max(1, (int)cfg('keep_backups')));   // daily compressed snapshots
define('KEEP_VERSIONS', max(0, (int)cfg('keep_versions'))); // earlier saves kept per design
const EDGES = ['none', 'sc', 'crab', 'picot', 'shell'];

function out(int $code, array $a): void { http_response_code($code); echo json_encode($a); exit; }
function fail(int $code, string $msg): void { out($code, ['error' => $msg]); }

$dataDir = rtrim((string)cfg('data_dir'), '/');
$dbFile = "$dataDir/filet.sqlite";
if (!is_dir($dataDir) && !@mkdir($dataDir, 0700, true)) {
    error_log("filet api: can't create data folder $dataDir");
    fail(500, 'storage unavailable');
}
if (!is_file("$dataDir/.htaccess")) @file_put_contents("$dataDir/.htaccess", "Require all denied\n");
if (!is_file("$dataDir/index.html")) @file_put_contents("$dataDir/index.html", '');
$saltFile = "$dataDir/salt";
if (!is_file($saltFile)) { file_put_contents($saltFile, bin2hex(random_bytes(16))); chmod($saltFile, 0600); }

function newId(): string { return rtrim(strtr(base64_encode(random_bytes(16)), '+/', '-_'), '='); }
function validId($id): bool { return is_string($id) && preg_match('/^[A-Za-z0-9_-]{22}$/', $id) === 1; }

try {
    $db = new PDO('sqlite:' . $dbFile, null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    @chmod($dbFile, 0600);
    $db->exec('PRAGMA busy_timeout = 4000');
    $db->exec('CREATE TABLE IF NOT EXISTS designs (id TEXT PRIMARY KEY, data TEXT NOT NULL, created INTEGER NOT NULL, updated INTEGER NOT NULL, ipk TEXT)');
    $db->exec('CREATE TABLE IF NOT EXISTS hits (ipk TEXT NOT NULL, t INTEGER NOT NULL)');
    $db->exec('CREATE INDEX IF NOT EXISTS hits_ipk ON hits (ipk, t)');
    $db->exec('CREATE TABLE IF NOT EXISTS versions (id TEXT NOT NULL, data TEXT NOT NULL, t INTEGER NOT NULL)');
    $db->exec('CREATE INDEX IF NOT EXISTS versions_id ON versions (id, t)');
    $cols = array_column($db->query('PRAGMA table_info(designs)')->fetchAll(PDO::FETCH_ASSOC), 'name');
    if (!in_array('vid', $cols, true)) $db->exec('ALTER TABLE designs ADD COLUMN vid TEXT');
    if (!in_array('progress', $cols, true)) $db->exec('ALTER TABLE designs ADD COLUMN progress INTEGER');
    if (!in_array('progress_t', $cols, true)) $db->exec('ALTER TABLE designs ADD COLUMN progress_t INTEGER');
    $db->exec('CREATE UNIQUE INDEX IF NOT EXISTS designs_vid ON designs (vid)');
    /* Finished pieces people chose to share: numbers only, keyed by a random id that only their device knows. */
    $db->exec('CREATE TABLE IF NOT EXISTS pieces (rid TEXT PRIMARY KEY, yarn TEXT NOT NULL, hook REAL NOT NULL, w INTEGER NOT NULL, h INTEGER NOT NULL,
        win REAL NOT NULL, hin REAL NOT NULL, yd REAL, model REAL NOT NULL, lw REAL NOT NULL, lh REAL NOT NULL, lf REAL, t INTEGER NOT NULL, ipk TEXT)');
    $missing = $db->query('SELECT id FROM designs WHERE vid IS NULL')->fetchAll(PDO::FETCH_COLUMN);
    foreach ($missing as $m) $db->prepare('UPDATE designs SET vid = ? WHERE id = ?')->execute([newId(), $m]);
} catch (Throwable $e) { error_log('filet api: ' . $e->getMessage()); fail(500, 'storage unavailable'); }

/* Visitor address: trust Cloudflare's header only when the request really came through Cloudflare. */
function inCidr(string $ip, string $cidr): bool {
    [$net, $bits] = explode('/', $cidr);
    $a = @inet_pton($ip); $b = @inet_pton($net);
    if ($a === false || $b === false || strlen($a) !== strlen($b)) return false;
    $bits = (int)$bits; $bytes = intdiv($bits, 8); $rem = $bits % 8;
    if (strncmp($a, $b, $bytes) !== 0) return false;
    if ($rem === 0) return true;
    $mask = chr((0xFF << (8 - $rem)) & 0xFF);
    return (($a[$bytes] & $mask) === ($b[$bytes] & $mask));
}
const CF_RANGES = ['173.245.48.0/20', '103.21.244.0/22', '103.22.200.0/22', '103.31.4.0/22', '141.101.64.0/18',
    '108.162.192.0/18', '190.93.240.0/20', '188.114.96.0/20', '197.234.240.0/22', '198.41.128.0/17', '162.158.0.0/15',
    '104.16.0.0/13', '104.24.0.0/14', '172.64.0.0/13', '131.0.72.0/22', '2400:cb00::/32', '2606:4700::/32',
    '2803:f800::/32', '2405:b500::/32', '2405:8100::/32', '2a06:98c0::/29', '2c0f:f248::/32'];
$remote = $_SERVER['REMOTE_ADDR'] ?? '';
$ip = $remote;
$cf = $_SERVER['HTTP_CF_CONNECTING_IP'] ?? '';
if (cfg('trust_cloudflare') && $cf !== '' && filter_var($cf, FILTER_VALIDATE_IP)) {
    foreach (CF_RANGES as $r) if (inCidr($remote, $r)) { $ip = $cf; break; }
}
$ipk = substr(hash('sha256', $ip . trim((string)file_get_contents($saltFile))), 0, 24);
$now = time();
$a = $_GET['a'] ?? '';

function body(): array {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail(405, 'use POST');
    if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) fail(415, 'expected JSON');
    $raw = file_get_contents('php://input', false, null, 0, MAX_BODY + 1);
    if ($raw === false || strlen($raw) > MAX_BODY) fail(413, 'design too large');
    $j = json_decode($raw, true);
    if (!is_array($j)) fail(400, 'bad JSON');
    return $j;
}
function rateLimit(PDO $db, string $ipk, int $now): void {
    if (random_int(1, 50) === 1) $db->prepare('DELETE FROM hits WHERE t < ?')->execute([$now - 86400]);
    $q = $db->prepare('SELECT SUM(t > ?), COUNT(*) FROM hits WHERE ipk = ? AND t > ?');
    $q->execute([$now - 3600, $ipk, $now - 86400]);
    [$hour, $day] = array_map('intval', $q->fetch(PDO::FETCH_NUM));
    if ($hour >= SAVES_PER_HOUR || $day >= SAVES_PER_DAY) fail(429, 'too many saves, try again later');
    $db->prepare('INSERT INTO hits (ipk, t) VALUES (?, ?)')->execute([$ipk, $now]);
}
function storageFull(PDO $db, string $dbFile): bool {
    clearstatcache(true, $dbFile);
    $used = (int)$db->query('SELECT (SELECT COALESCE(SUM(LENGTH(data)), 0) FROM designs) + (SELECT COALESCE(SUM(LENGTH(data)), 0) FROM versions)')->fetchColumn();
    return $used >= MAX_BYTES || (is_file($dbFile) && filesize($dbFile) >= MAX_BYTES + 5 * 1024 * 1024);
}
/* Once a day, keep a compressed copy of the database (last KEEP_BACKUPS days). */
function dailyBackup(PDO $db, string $dataDir, int $now): void {
    $dir = "$dataDir/backups";
    if (!is_dir($dir)) @mkdir($dir, 0700);
    $file = "$dir/filet-" . gmdate('Ymd', $now) . '.sqlite.gz';
    if (is_file($file)) return;
    $tmp = "$dir/.tmp-" . bin2hex(random_bytes(4)) . '.sqlite';
    try {
        $db->exec('VACUUM INTO ' . $db->quote($tmp));
        file_put_contents($file, gzencode((string)file_get_contents($tmp), 6));
        @chmod($file, 0600);
    } catch (Throwable $e) { error_log('filet backup: ' . $e->getMessage()); }
    @unlink($tmp);
    $all = glob("$dir/filet-*.sqlite.gz") ?: [];
    sort($all);
    while (count($all) > KEEP_BACKUPS) @unlink(array_shift($all));
}
function gaugeFields(array $d): array {
    $yarns = ['t30', 't20', 't10', 't3', 'y1', 'y2', 'y3', 'y4', 'y5', 'y6'];
    $hook = $d['hook'] ?? null;
    if (!in_array($d['yarn'] ?? '', $yarns, true) || !(is_int($hook) || is_float($hook)) || $hook < 0.5 || $hook > 25) return [];
    return ['yarn' => $d['yarn'], 'hook' => (float)$hook, 'gsrc' => ($d['gsrc'] ?? '') === 'own' ? 'own' : 'est'];
}
function pieceSums(PDO $db): array {
    $r = $db->query('SELECT COUNT(*), COALESCE(SUM(lw), 0), COALESCE(SUM(lh), 0), COUNT(lf), COALESCE(SUM(lf), 0) FROM pieces')->fetch(PDO::FETCH_NUM);
    return ['n' => (int)$r[0], 'lw' => (float)$r[1], 'lh' => (float)$r[2], 'nf' => (int)$r[3], 'lf' => (float)$r[4]];
}
function clean($d): array {
    if (!is_array($d)) fail(400, 'missing design');
    $w = $d['w'] ?? 0; $h = $d['h'] ?? 0;
    if (!is_int($w) || !is_int($h) || $w < 3 || $w > 200 || $h < 3 || $h > 150) fail(400, 'bad size');
    $rows = $d['rows'] ?? null;
    if (!is_array($rows) || count($rows) !== $h) fail(400, 'bad rows');
    foreach ($rows as $r) if (!is_string($r) || strlen($r) !== $w || preg_match('/^[X.]+$/', $r) !== 1) fail(400, 'bad rows');
    $txt = function ($v, int $max): string {
        $v = is_string($v) ? $v : '';
        $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $v) ?? '';
        return mb_substr($v, 0, $max);
    };
    $num = fn($v, float $def): float => (is_int($v) || is_float($v)) && $v >= 0.5 && $v <= 20 ? (float)$v : $def;
    $threads = ['ecru', 'white', 'yellow', 'red', 'green', 'navy'];
    $bgs = ['wood', 'navy', 'black', 'linen'];
    return [
        'v' => 1, 'title' => $txt($d['title'] ?? '', 80) ?: 'Untitled', 'w' => $w, 'h' => $h, 'rows' => array_values($rows),
        'spi' => $num($d['spi'] ?? null, 2.08), 'rpi' => $num($d['rpi'] ?? null, 2.18),
        'thread' => in_array($d['thread'] ?? '', $threads, true) ? $d['thread'] : 'ecru',
        'bg' => in_array($d['bg'] ?? '', $bgs, true) ? $d['bg'] : 'wood',
        'notes' => $txt($d['notes'] ?? '', 5000),
        'edge' => in_array($d['edge'] ?? '', EDGES, true) ? $d['edge'] : 'none',
    ] + gaugeFields($d);
}

try {
    if ($a === 'load' || $a === 'view') {
        $id = $_GET['id'] ?? '';
        if (!validId($id)) fail(400, 'bad link');
        $q = $db->prepare('SELECT id, vid, data, updated, progress, progress_t FROM designs WHERE ' . ($a === 'load' ? 'id' : 'vid') . ' = ?');
        $q->execute([$id]);
        $r = $q->fetch(PDO::FETCH_ASSOC);
        if (!$r) fail(404, 'no design at that link (it may have been deleted)');
        $res = ['vid' => $r['vid'], 'design' => json_decode($r['data'], true), 'updated' => (int)$r['updated']];
        if ($a === 'load') {   // a share link never reveals the edit id or the owner's place
            $res['id'] = $r['id'];
            if ($r['progress']) { $res['progress'] = (int)$r['progress']; $res['progress_t'] = (int)$r['progress_t']; }
        }
        out(200, $res);
    }
    if ($a === 'save') {
        $j = body();
        $design = clean($j['design'] ?? null);
        rateLimit($db, $ipk, $now);
        $data = json_encode($design, JSON_UNESCAPED_UNICODE);
        $id = $j['id'] ?? null;
        if (validId($id)) {
            $q = $db->prepare('SELECT vid, data, updated FROM designs WHERE id = ?'); $q->execute([$id]);
            $row = $q->fetch(PDO::FETCH_NUM);
            if ($row) {
                if ($row[1] === $data) out(200, ['id' => $id, 'vid' => $row[0], 'updated' => (int)$row[2]]);
                if (storageFull($db, $dbFile)) fail(507, 'storage is full');
                $db->beginTransaction();
                $db->prepare('INSERT INTO versions (id, data, t) VALUES (?, ?, ?)')->execute([$id, $row[1], (int)$row[2]]);
                $db->prepare('DELETE FROM versions WHERE id = ? AND rowid NOT IN (SELECT rowid FROM versions WHERE id = ? ORDER BY t DESC, rowid DESC LIMIT ' . KEEP_VERSIONS . ')')->execute([$id, $id]);
                $db->prepare('UPDATE designs SET data = ?, updated = ? WHERE id = ?')->execute([$data, $now, $id]);
                $db->commit();
                dailyBackup($db, $dataDir, $now);
                out(200, ['id' => $id, 'vid' => $row[0], 'updated' => $now]);
            }
        }
        if (storageFull($db, $dbFile)) fail(507, 'storage is full');
        $id = newId(); $vid = newId();
        $db->prepare('INSERT INTO designs (id, vid, data, created, updated, ipk) VALUES (?, ?, ?, ?, ?, ?)')->execute([$id, $vid, $data, $now, $now, $ipk]);
        dailyBackup($db, $dataDir, $now);
        out(200, ['id' => $id, 'vid' => $vid, 'updated' => $now]);
    }
    if ($a === 'progress') {   // remember which row the owner is on, so it follows them between devices
        $j = body();
        $row = $j['row'] ?? 0;
        if (!validId($j['id'] ?? null) || !is_int($row) || $row < 1 || $row > 150) fail(400, 'bad request');
        if (random_int(1, 50) === 1) $db->prepare('DELETE FROM hits WHERE t < ?')->execute([$now - 86400]);
        $q = $db->prepare('SELECT COUNT(*) FROM hits WHERE ipk = ? AND t > ?'); $q->execute(['p' . $ipk, $now - 3600]);
        if ((int)$q->fetchColumn() >= 600) fail(429, 'too many updates');
        $db->prepare('INSERT INTO hits (ipk, t) VALUES (?, ?)')->execute(['p' . $ipk, $now]);
        $db->prepare('UPDATE designs SET progress = ?, progress_t = ? WHERE id = ?')->execute([$row, $now, $j['id']]);
        out(200, ['ok' => true]);
    }
    if ($a === 'delete') {
        $j = body();
        if (!validId($j['id'] ?? null)) fail(400, 'bad link');
        rateLimit($db, $ipk, $now);
        $db->prepare('DELETE FROM designs WHERE id = ?')->execute([$j['id']]);
        $db->prepare('DELETE FROM versions WHERE id = ?')->execute([$j['id']]);
        out(200, ['ok' => true]);
    }
    if ($a === 'versions' || $a === 'version') {   // earlier saves, edit link only
        $j = body();
        $id = $j['id'] ?? null;
        if (!validId($id)) fail(400, 'bad link');
        $q = $db->prepare('SELECT 1 FROM designs WHERE id = ?'); $q->execute([$id]);
        if (!$q->fetchColumn()) fail(404, 'no design at that link');
        if ($a === 'version') {
            $n = $j['n'] ?? 0;
            if (!is_int($n)) fail(400, 'bad request');
            $q = $db->prepare('SELECT data, t FROM versions WHERE id = ? AND rowid = ?'); $q->execute([$id, $n]);
            $r = $q->fetch(PDO::FETCH_NUM);
            if (!$r) fail(404, 'that version is gone');
            out(200, ['design' => json_decode($r[0], true), 't' => (int)$r[1]]);
        }
        $q = $db->prepare('SELECT rowid, data, t FROM versions WHERE id = ? ORDER BY t DESC, rowid DESC'); $q->execute([$id]);
        $list = [];
        foreach ($q->fetchAll(PDO::FETCH_NUM) as [$n, $d, $t]) {
            $o = json_decode($d, true) ?: [];
            $list[] = ['n' => (int)$n, 't' => (int)$t, 'title' => $o['title'] ?? '', 'w' => $o['w'] ?? 0, 'h' => $o['h'] ?? 0, 'rows' => $o['rows'] ?? []];
        }
        out(200, ['versions' => $list]);
    }
    if ($a === 'owner') {   // site owner's summary: counts and storage only, never design contents
        $j = body();
        $keyFile = "$dataDir/owner-key";
        $ownerKey = (string)cfg('owner_key');
        if ($ownerKey === '') {
            if (!is_file($keyFile)) { file_put_contents($keyFile, newId()); chmod($keyFile, 0600); }
            $ownerKey = trim((string)file_get_contents($keyFile));
        }
        $q = $db->prepare('SELECT COUNT(*) FROM hits WHERE ipk = ? AND t > ?'); $q->execute(['k' . $ipk, $now - 3600]);
        if ((int)$q->fetchColumn() >= 10) fail(429, 'too many tries, wait an hour');
        if (!is_string($j['key'] ?? null) || strlen($ownerKey) < 12 || !hash_equals($ownerKey, $j['key'])) {
            $db->prepare('INSERT INTO hits (ipk, t) VALUES (?, ?)')->execute(['k' . $ipk, $now]);
            fail(403, 'wrong key');
        }
        $one = function (string $sql, array $p = []) use ($db) { $q = $db->prepare($sql); $q->execute($p); return $q->fetchColumn(); };
        $weeks = [];
        $q = $db->prepare('SELECT (? - created) / 604800 AS wk, COUNT(*) FROM designs WHERE created > ? GROUP BY wk');
        $q->execute([$now, $now - 12 * 604800]);
        foreach ($q->fetchAll(PDO::FETCH_NUM) as [$wk, $c]) $weeks[(int)$wk] = (int)$c;
        $backups = [];
        foreach (glob("$dataDir/backups/filet-*.sqlite.gz") ?: [] as $f) $backups[] = ['name' => basename($f), 'bytes' => filesize($f), 't' => filemtime($f)];
        clearstatcache(true, $dbFile);
        out(200, [
            'now' => $now,
            'designs' => (int)$one('SELECT COUNT(*) FROM designs'),
            'new7' => (int)$one('SELECT COUNT(*) FROM designs WHERE created > ?', [$now - 7 * 86400]),
            'new30' => (int)$one('SELECT COUNT(*) FROM designs WHERE created > ?', [$now - 30 * 86400]),
            'upd7' => (int)$one('SELECT COUNT(*) FROM designs WHERE updated > ?', [$now - 7 * 86400]),
            'upd30' => (int)$one('SELECT COUNT(*) FROM designs WHERE updated > ?', [$now - 30 * 86400]),
            'first' => (int)$one('SELECT MIN(created) FROM designs'),
            'last' => (int)$one('SELECT MAX(updated) FROM designs'),
            'designBytes' => (int)$one('SELECT COALESCE(SUM(LENGTH(data)), 0) FROM designs'),
            'biggest' => (int)$one('SELECT COALESCE(MAX(LENGTH(data)), 0) FROM designs'),
            'versions' => (int)$one('SELECT COUNT(*) FROM versions'),
            'versionBytes' => (int)$one('SELECT COALESCE(SUM(LENGTH(data)), 0) FROM versions'),
            'fileBytes' => is_file($dbFile) ? filesize($dbFile) : 0,
            'cap' => MAX_BYTES,
            'saves24' => (int)$one("SELECT COUNT(*) FROM hits WHERE t > ? AND substr(ipk, 1, 1) NOT IN ('p', 'k', 'r')", [$now - 86400]),
            'savers24' => (int)$one("SELECT COUNT(DISTINCT ipk) FROM hits WHERE t > ? AND substr(ipk, 1, 1) NOT IN ('p', 'k', 'r')", [$now - 86400]),
            'progress24' => (int)$one("SELECT COUNT(*) FROM hits WHERE t > ? AND substr(ipk, 1, 1) = 'p'", [$now - 86400]),
            'pieces' => pieceSums($db) + ['withThread' => (int)$one('SELECT COUNT(yd) FROM pieces')],
            'weeks' => $weeks,
            'backups' => $backups,
            'limits' => ['perHour' => SAVES_PER_HOUR, 'perDay' => SAVES_PER_DAY, 'keepBackups' => KEEP_BACKUPS, 'keepVersions' => KEEP_VERSIONS],
        ]);
    }
    if ($a === 'model') {   // the shared pieces, summed: all the page needs to nudge its estimates
        out(200, pieceSums($db));
    }
    if ($a === 'report') {   // add or update one finished piece
        $j = body();
        $rid = $j['rid'] ?? null;
        $isNum = fn($v) => is_int($v) || is_float($v);
        $in = fn($v, float $lo, float $hi) => $isNum($v) && $v >= $lo && $v <= $hi;
        $yarns = ['t30', 't20', 't10', 't3', 'y1', 'y2', 'y3', 'y4', 'y5', 'y6'];
        $yd = $j['yd'] ?? null;
        if (!validId($rid) || !in_array($j['yarn'] ?? '', $yarns, true) || !$in($j['hook'] ?? null, 0.5, 25)
            || !is_int($j['w'] ?? null) || !is_int($j['h'] ?? null) || $j['w'] < 3 || $j['w'] > 200 || $j['h'] < 3 || $j['h'] > 150
            || !$in($j['win'] ?? null, 0.5, 2000) || !$in($j['hin'] ?? null, 0.5, 2000) || !$in($j['model'] ?? null, 1, 1000000)
            || ($yd !== null && !$in($yd, 1, 1000000)) || !$in($j['lw'] ?? null, -5, 5) || !$in($j['lh'] ?? null, -5, 5)) fail(400, 'bad numbers');
        /* One piece can move the estimate only so far, whatever it claims. */
        $cl = fn(float $v, float $lo, float $hi): float => max($lo, min($hi, $v));
        $g = log(1.6);
        $lf = $yd === null ? null : $cl(log($yd / $j['model']), log(0.6), log(1.8));
        if (random_int(1, 50) === 1) $db->prepare('DELETE FROM hits WHERE t < ?')->execute([$now - 86400]);
        $q = $db->prepare('SELECT COUNT(*) FROM hits WHERE ipk = ? AND t > ?'); $q->execute(['r' . $ipk, $now - 86400]);
        if ((int)$q->fetchColumn() >= 20) fail(429, 'too many updates today, try again tomorrow');
        $q = $db->prepare('SELECT COUNT(*) FROM pieces WHERE rid <> ?'); $q->execute([$rid]);
        if ((int)$q->fetchColumn() >= 20000) fail(507, 'storage is full');
        $db->prepare('INSERT INTO hits (ipk, t) VALUES (?, ?)')->execute(['r' . $ipk, $now]);
        $db->prepare('INSERT OR REPLACE INTO pieces (rid, yarn, hook, w, h, win, hin, yd, model, lw, lh, lf, t, ipk) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
            ->execute([$rid, $j['yarn'], (float)$j['hook'], $j['w'], $j['h'], (float)$j['win'], (float)$j['hin'], $yd === null ? null : (float)$yd,
                (float)$j['model'], $cl((float)$j['lw'], -$g, $g), $cl((float)$j['lh'], -$g, $g), $lf, $now, $ipk]);
        dailyBackup($db, $dataDir, $now);
        out(200, pieceSums($db));
    }
    if ($a === 'unreport') {
        $j = body();
        if (!validId($j['rid'] ?? null)) fail(400, 'bad request');
        $db->prepare('DELETE FROM pieces WHERE rid = ?')->execute([$j['rid']]);
        out(200, pieceSums($db));
    }
    fail(404, 'unknown action');
} catch (Throwable $e) {
    error_log('filet api: ' . $e->getMessage());
    fail(500, 'server error');
}
