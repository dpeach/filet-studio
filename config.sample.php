<?php
/* Copy this file to config.php and change what you need. Anything left out uses the default. */
return [
    // Shown in the browser tab after each page title. Leave as is or use your site's name.
    'site_name'  => 'Filet Studio',

    // Optional link back to your main site in the page header, e.g. '/' and 'My Site'.
    'home_url'   => '',
    'home_label' => '',

    // Optional extra stylesheet (a file in this folder) for your own fonts or colors.
    'extra_css'  => '',

    // Text on the main page under the title, in the footer, and in "About" on the help page. HTML is allowed.
    // 'notice_html' => 'A free site run by ... There is no support ...',
    // 'footer_html' => '...',
    // 'about_html'  => '<p>...</p>',

    // Where designs, backups and the owner key are kept. IMPORTANT: put this OUTSIDE your web root
    // if you can, e.g. '/home/you/filet-data'. The default is a "data" folder here, which is
    // protected by .htaccess on Apache; on nginx you must block it yourself (see README).
    // 'data_dir' => '/home/you/filet-data',

    // Limits.
    'max_bytes'      => 50 * 1024 * 1024,  // total storage for all designs
    'saves_per_hour' => 120,               // per visitor
    'saves_per_day'  => 600,               // per visitor
    'keep_backups'   => 14,                // daily database snapshots
    'keep_versions'  => 20,                // earlier saves kept per design

    // Behind Cloudflare: use Cloudflare's visitor address header, only for requests that really
    // come from Cloudflare's network. Harmless if you don't use Cloudflare.
    'trust_cloudflare' => true,

    // Password for owner.php (the usage summary page), at least 12 characters. Leave empty to have one made for you
    // in the data folder, in a file called owner-key.
    'owner_key' => '',
];
