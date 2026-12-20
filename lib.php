<?php
/* Filet Studio: settings and shared page parts. Settings come from config.php if it exists
   (copy config.sample.php to config.php and edit), otherwise the defaults below. */
declare(strict_types=1);

function filet_config(): array {
    static $c = null;
    if ($c !== null) return $c;
    $defaults = [
        'site_name'       => 'Filet Studio',
        'home_url'        => '',
        'home_label'      => '',
        'extra_css'       => '',
        'notice_html'     => 'Designs are saved on this server. Use <b>Download file</b> to keep your own copy of anything that matters to you.',
        'footer_html'     => 'Made with <a href="https://github.com/dpeach/filet-studio">Filet Studio</a>, free open-source software.',
        'about_html'      => '<p>Filet Studio is free, open-source software (MIT license) for designing filet crochet charts. Other filet chart makers exist; this one began as one person\'s hobby project and was built with Claude Code, Anthropic\'s AI coding assistant. The code is on <a href="https://github.com/dpeach/filet-studio">GitHub</a>.</p>',
        'data_dir'        => __DIR__ . '/data',
        'max_bytes'       => 50 * 1024 * 1024,
        'saves_per_hour'  => 120,
        'saves_per_day'   => 600,
        'keep_backups'    => 14,
        'keep_versions'   => 20,
        'trust_cloudflare'=> true,
        'owner_key'       => '',
    ];
    $file = __DIR__ . '/config.php';
    $mine = is_file($file) ? (include $file) : [];
    $c = array_merge($defaults, is_array($mine) ? $mine : []);
    return $c;
}
function cfg(string $k) { return filet_config()[$k] ?? null; }
function h($s): string { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }

/* File link with a version stamp, so browsers and caches pick up changes. */
function asset(string $f): string {
    $p = __DIR__ . '/' . $f;
    return h($f) . (is_file($p) ? '?v=' . filemtime($p) : '');
}
function page_head(string $title, string $extraHead = ''): void {
    $site = cfg('site_name');
    $full = $site === '' || str_contains($title, $site) ? $title : "$title · $site";
    echo "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n",
        "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n",
        '<title>', h($full), "</title>\n", $extraHead, $extraHead !== '' ? "\n" : '',
        '<link rel="stylesheet" href="', asset('app.css'), "\">\n";
    if (cfg('extra_css')) echo '<link rel="stylesheet" href="', asset(cfg('extra_css')), "\">\n";
    echo "</head>\n<body>\n";
}
function page_header(string $sub = ''): void {
    echo '<header class="site"><div class="in">';
    if (cfg('home_url')) echo '<a class="home" href="', h(cfg('home_url')), '">', h(cfg('home_label') ?: cfg('site_name')), '</a> ',
        '<span class="crumb">/ <a href="./" style="color:inherit">filet studio</a>', $sub !== '' ? ' / ' . h($sub) : '', '</span>';
    else echo '<a class="home" href="./">Filet Studio</a>', $sub !== '' ? ' <span class="crumb">/ ' . h($sub) . '</span>' : '';
    echo "</div></header>\n";
}
function page_footer(string $links): void {
    echo '<footer class="site-foot"><div class="in">', $links, ' ', cfg('footer_html'), "</div></footer>\n";
}
