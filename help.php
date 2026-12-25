<?php require __DIR__ . '/lib.php'; page_head('How to use Filet Studio', <<<'HEAD'
<meta name="description" content="A guide to Filet Studio: drawing filet crochet charts, name runners, saving and sharing, and following a pattern row by row.">
<style>
  .guide{max-width:760px}
  .guide h2{margin-top:6px}
  .guide section{scroll-margin-top:16px}
  .guide p,.guide li{max-width:66ch}
  .guide ul,.guide ol{padding-left:1.3em;display:grid;gap:6px}
  .guide dl{display:grid;grid-template-columns:max-content 1fr;gap:6px 14px;margin:0}
  .guide dt{font:600 13px var(--mono)}
  .guide dd{margin:0}
  .toc{columns:2;column-gap:24px;font:14px var(--mono);padding-left:1.2em}
  @media (max-width:560px){.toc{columns:1}.guide dl{grid-template-columns:1fr}.guide dd{margin-bottom:6px}}
</style>
HEAD
); ?>
<?php page_header('how to use it'); ?>

<main class="wrap guide">
  <section class="intro">
    <h1>How to use Filet Studio</h1>
    <p>Filet Studio turns a grid of squares into a filet crochet pattern: the chart, the starting chain, row-by-row counts and a printable PDF. <a href="./">Open Filet Studio</a>.</p>
    <p class="notice"><?= cfg('notice_html') ?></p>
  </section>

  <nav class="card" aria-label="Contents">
    <ol class="toc">
      <li><a href="#basics">Filet crochet in one minute</a></li>
      <li><a href="#start">Starting a design</a></li>
      <li><a href="#runner">Name runners</a></li>
      <li><a href="#edit">Drawing and editing</a></li>
      <li><a href="#picture">From a picture</a></li>
      <li><a href="#save">Saving, links and sharing</a></li>
      <li><a href="#versions">Earlier versions</a></li>
      <li><a href="#gauge">Gauge, size and thread</a></li>
      <li><a href="#follow">Following the pattern</a></li>
      <li><a href="#crochet">Crochet mode</a></li>
      <li><a href="#edge">Finishing edge</a></li>
      <li><a href="#paper">Printing, PDF and files</a></li>
      <li><a href="#about">About this project</a></li>
      <li><a href="#limits">Privacy and limits</a></li>
    </ol>
  </nav>

  <section class="card" id="basics">
    <h2>Filet crochet in one minute</h2>
    <p>Filet crochet is a mesh of little squares. Each square on the chart is either:</p>
    <ul>
      <li><b>Filled</b> (dark on the chart): 3 double crochet (dc).</li>
      <li><b>Open</b> (light on the chart): ch 2, skip 2, then 1 dc.</li>
    </ul>
    <p>Every row is the same number of squares. Row 1 is at the bottom of the chart, and you work back and forth, so rows alternate direction. Filet Studio writes all of this out for you, including the starting chain and how to turn.</p>
  </section>

  <section class="card" id="start">
    <h2>Starting a design</h2>
    <p>Under <b>Start something</b>, pick one:</p>
    <dl>
      <dt>Name runner</dt><dd>Builds a table runner with a name in the middle, motifs at the ends and a border.</dd>
      <dt>From a picture</dt><dd>Turns a simple picture or logo into a chart.</dd>
      <dt>Blank chart</dt><dd>An empty grid of the size you choose, ready to draw on.</dd>
      <dt>Coffee and Crochet</dt><dd>A sample design to look around with.</dd>
    </dl>
    <p>A new design isn't saved until you click <b>Save</b>, though this browser keeps an unsaved draft in case you close the page.</p>
  </section>

  <section class="card" id="runner">
    <h2>Name runners</h2>
    <ol>
      <li>Type the main line (for example a family name) and an optional second line, such as a year.</li>
      <li>Add a symbol (heart, cross, star, flower) where the cursor is, if you like.</li>
      <li>Choose the <b>lettering</b> (Classic, Bold, Tall or Outline) and the <b>letter size</b>. Tick ALL CAPITALS for capital letters only.</li>
      <li>Pick <b>end motifs</b> and a <b>border</b>. "Long sides only" puts the border pattern along the top and bottom with a plain line at the ends.</li>
      <li>To fit a table, enter a <b>runner length</b> in inches. Filet Studio stretches the runner using your gauge.</li>
      <li>Click <b>Build runner</b>. The result is an ordinary chart: you can edit any square afterwards.</li>
    </ol>
  </section>

  <section class="card" id="edit">
    <h2>Drawing and editing</h2>
    <p>The chart is <b>locked</b> so you can't change it by accident while you crochet. Click <b>Edit design</b> to unlock it and <b>Done editing</b> to lock it again. <b>Undo</b> takes back any change. Ctrl+Z works too.</p>
    <dl>
      <dt>Draw squares</dt><dd>Click a square to switch it between filled and open, or press and drag to paint several.</dd>
      <dt>Stamp a motif</dt><dd>Pick a motif and size, then click where its middle should go.</dd>
      <dt>Select, copy and move</dt><dd>Drag a box over part of the design. Then <b>Copy</b>, <b>Cut</b>, <b>Flip ↔</b>, <b>Flip ↕</b> or <b>Clear</b> it. <b>Paste</b> places the copied piece where you tap next, centered on that square. To move something: select, Cut, Paste, tap the new spot. What you copy stays available when you open another design, so you can copy between designs.</dd>
      <dt>Mirror</dt><dd>Repeats what you draw or stamp <i>from now on</i> across the dashed lines: left and right, top and bottom, or all four corners. Squares already on the chart, such as a name, are left alone.</dd>
      <dt>Resize</dt><dd>Adds or removes squares evenly around the edges, so the design stays centered.</dd>
      <dt>Add border</dt><dd>Wraps a border around the whole design, making the chart bigger.</dd>
    </dl>
    <p>When pasting, only filled squares are normally copied over, so anything under the open squares stays. Tick <b>Paste open squares too</b> to paste the whole box. Keyboard shortcuts in Select mode: Ctrl+C, Ctrl+X, Ctrl+V, Ctrl+A, Delete and Esc.</p>
  </section>

  <section class="card" id="picture">
    <h2>From a picture</h2>
    <p>Choose a picture and set the width in squares. Slide the <b>darkness cutoff</b> until the shape reads well: dark parts become filled squares. <b>Swap filled and open</b> reverses it. <b>Clean up</b> removes single stray squares. Simple, high-contrast pictures (silhouettes, logos, monograms, clip art) work best; photos of people usually turn into blobs. The picture never leaves your device.</p>
    <p><b>Use as new design</b> starts a fresh chart. <b>Add to the middle</b> drops it onto the design you already have.</p>
  </section>

  <section class="card" id="save">
    <h2>Saving, links and sharing</h2>
    <p>There are no accounts. When you click <b>Save</b>, the design gets two links:</p>
    <dl>
      <dt>Edit link</dt><dd>Private. Opens the design on any device and lets you change or delete it. <b>Keep it somewhere safe</b>: bookmark it or use "email the link to yourself". If you lose it, nobody can find the design for you.</dd>
      <dt>Share link</dt><dd>View only. Send it to others. They see the chart and instructions and can make their own copy to change. Your design stays as it is.</dd>
    </dl>
    <p><b>My designs</b> lists what you've saved or opened in this browser. Clearing your browser data empties that list, but the designs are still saved: open them again with their links. Paste any Filet Studio link into <b>Open a design link</b> to open it.</p>
    <p><b>QR</b>, next to each link, shows a QR code for it. Point a phone camera at it to open the design on the phone, or use <b>Download image</b> to print it, for example on a card that goes with a gift. The code is made in your browser; the link isn't sent anywhere. A QR code of the edit link is as private as the link itself.</p>
    <p><b>Make a copy</b> saves a separate design with its own new links.</p>
  </section>

  <section class="card" id="versions">
    <h2>Earlier versions</h2>
    <p>Each time you save changes, the version before is kept. The last 20 are kept for each design. Click <b>Earlier versions</b> (under your links), pick one to see a preview, then <b>Use this version</b>. It goes onto the page without changing anything on the server. Click Save to keep it, or Undo to go back to the chart you had. Deleting a design deletes its earlier versions too.</p>
  </section>

  <section class="card" id="gauge">
    <h2>Gauge, size and thread</h2>
    <p><b>Gauge</b> is how many squares (across) and rows (up) fit in an inch. It sets the finished size, the thread estimate and the runner length.</p>
    <ul>
      <li>Pick your yarn or thread and type your hook size. The gauge is estimated from standard numbers for that yarn weight (the Craft Yarn Council's, adjusted for filet mesh, which comes out denser than solid stitches), scaled for your hook: a smaller hook makes a smaller piece.</li>
      <li>For accurate numbers, crochet a swatch of 10 squares by 10 rows, block it, measure it, and type your own numbers. "Use the estimate" switches back.</li>
      <li>The <b>thread estimate</b> gives a likely range. It uses a standard length for each stitch at your gauge.</li>
      <li><b>Finished a piece?</b> Open "Finished this piece? Share how it came out" and enter the yarn, hook, blocked size and, if you know it, the thread used. To find the thread used, weigh the dry piece in grams and multiply by the label's length ÷ the label's weight (87 g × 273 yd ÷ 100 g ≈ 237 yd); "Work it out" does the math. Only those numbers are sent, with no name or design. You can update or remove them later from the same device.</li>
      <li>Shared pieces nudge the estimates for everyone. The standard math counts as much as three pieces, so a few pieces adjust it gently and many pieces matter more. One unusual piece can only move it so far.</li>
      <li>Under <b>Buying thread</b>, copy the length (and weight) from the yarn label to see how many balls to buy and about how much the piece will weigh.</li>
    </ul>
    <p>The <b>Finished look</b> is a drawing of the stitches at your gauge, so you can preview thread colors.</p>
  </section>

  <section class="card" id="follow">
    <h2>Following the pattern</h2>
    <ul>
      <li><b>Getting started</b> gives the foundation chain for this design and how to begin Row 1 and turn.</li>
      <li><b>Working each square</b> shows what to do for each combination of square below and square on top.</li>
      <li><b>Row by row</b> lists every row as counts of filled and open squares in working order, for example "1 filled · 52 open". There's no need to count stitches: on the last group, keep going until the row runs out.</li>
      <li>Tap a row to mark your place. It's highlighted on the chart. For a saved design you opened with its edit link, your place follows you to other devices.</li>
      <li>Choose <b>US or UK terms</b> and <b>right- or left-handed</b>. Every instruction, the chart numbering and the PDF change to match. These settings are remembered on this device.</li>
    </ul>
  </section>

  <section class="card" id="crochet">
    <h2>Crochet mode</h2>
    <p>Made for a phone or tablet beside you while you work. It shows one row at a time in big print:</p>
    <ul>
      <li>The row number and which way to work it.</li>
      <li>A strip of this row, with the row you're working into and the next row faded around it.</li>
      <li>The groups of squares as big buttons. Tap each one as you finish it, so you keep your place partway through a long row.</li>
      <li><b>Row done</b> moves to the next row and saves your place. <b>Back</b> goes back one.</li>
    </ul>
    <p>On most phones the screen stays on while crochet mode is open. With a keyboard, use the arrow keys, and Esc to close.</p>
  </section>

  <section class="card" id="edge">
    <h2>Finishing edge</h2>
    <p>Under Getting started, pick an edging to work around the piece after the last row: plain single crochet, crab stitch, picots or shells. The instructions give stitch counts for this design's size, and the thread estimate includes the edge. Like everything else, the terms follow your US/UK choice (UK terms call single crochet "double crochet").</p>
  </section>

  <section class="card" id="paper">
    <h2>Printing, PDF and files</h2>
    <dl>
      <dt>Download PDF</dt><dd>The chart, start-up steps, a strip picture of every row with a box to tick, the finishing edge and the finished look.</dd>
      <dt>Print</dt><dd>Prints the chart and instructions straight from the page.</dd>
      <dt>Download file</dt><dd>Saves a small <code>.filet.json</code> file of the design. <b>Open file</b> brings it back, even if this site is gone.</dd>
    </dl>
  </section>

  <section class="card" id="about">
    <h2>About this project</h2>
    <?= cfg('about_html') ?>
  </section>

  <section class="card" id="limits">
    <h2>Privacy and limits</h2>
    <ul>
      <li>No accounts and no ads. Designs are stored on this site so the links work. Pictures you turn into charts are never uploaded.</li>
      <li>If you share a finished piece, only its numbers are stored (yarn weight, hook, size, squares and rows, thread used), with no name and no link to your design.</li>
      <li>Anyone with an edit link can change or delete that design, so only share the view-only link.</li>
      <li>Charts can be up to 200 squares wide and 150 rows tall.</li>
      <li>Keep your own copy of anything important with Download file or Download PDF.</li>
    </ul>
  </section>
</main>

<?php page_footer('<a href="./">Filet Studio</a> ·'); ?>
</body>
</html>
