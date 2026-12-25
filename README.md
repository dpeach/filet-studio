# Filet Studio

A small web app for designing filet crochet charts and following them row by row. You can see it running at https://www.mythoughtspot.com/filet/.

## Made with Claude Code

Filet Studio is a collaboration with [Claude Code](https://claude.com/claude-code), Anthropic's AI coding assistant. I don't claim it as my own hand-coded project. Claude wrote the code and the documentation.

My part was project manager. I decided what the app should do and made the design choices. I also crocheted the test piece and supplied its real measurements, which the size and thread estimates are based on. Then I tested the results and asked for changes until it worked the way I wanted.

— David Peach (dpeach)

## What it does

- **Chart editor:** draw squares, stamp motifs, mirror, select / copy / move / flip, resize, add borders, undo.
- **Name runner builder:** one or two lines of text in four lettering styles, end motifs, 10 border styles and a target length.
- **Picture to chart:** done in the browser; pictures are never uploaded.
- **Written instructions for each design:**
  - the foundation chain and how to start Row 1;
  - how to turn;
  - every row as counts of filled and open squares;
  - an optional finishing edge.
  - US or UK terms, right- or left-handed.
- **Planning:** finished size and thread estimates from standard gauge for your yarn weight and hook size, nudged by finished pieces that people share (yarn, hook, blocked size, thread used by weight), a buy list, and a drawing of the finished piece.
- **Following along:** crochet mode (one row at a time, made for a phone), and your place in the pattern synced through the design's link.
- **Saving without accounts:**
  - each design gets a private edit link and a view-only share link;
  - the last 20 saves of each design are kept;
  - daily database backups.
- **Output:** PDF pattern, print, and download/open a design file.
- **Owner page:** usage counts and storage, never design contents.

It's a hobby project, offered as is under the MIT license. There's no support, but issues and pull requests are welcome.

## What you need

- A web server running **PHP 8.0 or newer** with the **pdo_sqlite** extension. Almost all shared hosting has this.
- Nothing else: no database server, no build step, no Composer, no Node. The PDF maker (jsPDF) loads from a public CDN the first time someone downloads a PDF.

## Install

1. **Download the files.** Use the green **Code** button on GitHub, then **Download ZIP**, or run:
   ```
   git clone https://github.com/dpeach/filet-studio.git
   ```
2. **Upload them** to a folder on your web server, for example `public_html/filet/`. Include the hidden `.htaccess` file.
3. **Visit the folder** in your browser, e.g. `https://example.com/filet/`. That's it: the app works with no setup.

The first time someone saves a design, the app creates its data folder. By default that's a folder called `data` inside the app folder.

### Strongly recommended: keep the data outside your web root

The `data` folder holds the database, the backups and the owner key. The included `.htaccess` files block it on **Apache** (most shared hosting, including cPanel hosts). It's still better to keep it somewhere the web server can't serve at all:

1. Copy `config.sample.php` to `config.php`.
2. Set `data_dir` to a folder outside your web root, for example:
   ```php
   'data_dir' => '/home/yourname/filet-data',
   ```
   or, relative to the app folder:
   ```php
   'data_dir' => dirname(__DIR__, 2) . '/filet-data',
   ```

**On nginx,** `.htaccess` files are ignored. Either use `data_dir` as above, or add this to your server block (adjust the path):

```nginx
location ~ ^/filet/(data/|config\.php|config\.sample\.php|lib\.php) { deny all; }
```

**Check it:** after your first save, open `https://example.com/filet/data/filet.sqlite` in a browser. You should get an error (403 or 404), not a download.

## Settings

Everything is optional. Copy `config.sample.php` to `config.php` and change what you need:

| Setting | What it does |
|---|---|
| `site_name` | Shown in the browser tab after each page title. |
| `home_url`, `home_label` | Adds a link back to your main site in the header. |
| `extra_css` | A stylesheet of your own (a file in the app folder) for fonts or colors. Example: set `--serif` and `--mono` in `:root`, or add `@font-face` rules. |
| `notice_html`, `footer_html`, `about_html` | The notice under the main title, the footer, and the "About" section of the help page. HTML is allowed. |
| `data_dir` | Where designs, backups and the owner key are kept (see above). |
| `max_bytes` | Total storage for all designs. When it's full, new saves stop; existing links keep working. Default 50 MB. |
| `saves_per_hour`, `saves_per_day` | Save limits per visitor. Defaults: 120 per hour, 600 per day. |
| `keep_backups` | How many daily database snapshots to keep. Default 14. |
| `keep_versions` | How many earlier saves to keep per design. Default 20. |
| `trust_cloudflare` | Behind Cloudflare, use Cloudflare's visitor address for the save limits. It's only trusted for requests that really come from Cloudflare's network, so it's safe to leave on. |
| `owner_key` | Password for the owner page, at least 12 characters. Leave empty to have one generated. |

`config.php` and any `custom.css` are listed in `.gitignore`, so your settings stay private if you keep your copy in Git.

## Owner page

`owner.php` shows the number of designs, recent activity, storage used and the list of backups. It never shows design contents or links.

- To open it, go to `https://example.com/filet/owner.php#YOURKEY`. Bookmark that address.
- **Your key** is the `owner_key` from your config. If you didn't set one, it's generated on first use: visit the owner page once, then read the `owner-key` file in your data folder.
- After 10 wrong tries in an hour, it stops answering for that visitor.

## Backups

The app makes a compressed copy of the database (`backups/filet-YYYYMMDD.sqlite.gz` in the data folder) on the first save of each day, and keeps the last `keep_backups`.

These backups live on the same server as the data. Copy them elsewhere now and then. For example, from your own computer with SSH access:

```
rsync -a yourserver:/home/yourname/filet-data/backups/ ~/filet-backups/
```

To restore, unzip a backup and put it in place of `filet.sqlite`:

```
gunzip -c filet-20261217.sqlite.gz > filet.sqlite
```

## Updating

Upload the new files over the old ones. Your `config.php`, `custom.css` and data folder aren't part of the download, so they aren't touched. The database updates itself as needed.

## How saving works (privacy)

- There are no accounts.
- A design is stored on the server under two random 22-character ids:
  - the **edit link** can view, change and delete it, and also syncs the owner's row place;
  - the **share link** can only view it.
- Visitor addresses are stored only as salted hashes, for the save limits, and are cleared after about a day.
- Pictures used for "picture to chart" never leave the browser.
- The "My designs" list is kept in the visitor's browser.

## Files

| File | Purpose |
|---|---|
| `index.php` | The app page. |
| `help.php` | How-to guide. |
| `owner.php` | Owner summary page. |
| `app.js`, `app.css` | All of the app's behavior and styles. |
| `api.php` | Saving, loading, versions, row place, owner stats (SQLite). |
| `lib.php` | Settings and shared page parts. |
| `config.sample.php` | Settings template. |
| `.htaccess` | Apache rules that keep the data and settings private. |

## License

MIT. See [LICENSE](LICENSE). jsPDF, loaded from cdnjs for PDF downloads, is also MIT licensed.

## Third-party code

`qrcode.js` is QR Code Generator for JavaScript 1.4.4 by Kazuhiko Arase (MIT license, https://github.com/kazuhikoarase/qrcode-generator), unchanged. It draws the QR codes for the edit and share links in the browser.
