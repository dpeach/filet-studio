<?php require __DIR__ . '/lib.php'; page_head('Filet Studio', <<<'HEAD'
<meta name="description" content="Design filet crochet charts, build a name table runner, and get row-by-row instructions.">
HEAD
); ?>
<?php page_header(''); ?>

<main class="wrap">
  <section class="intro">
    <h1>Filet Studio</h1>
    <p>Draw a filet crochet chart or build a name runner, then save it and follow it row by row. New here? Read <a href="help.php">how to use Filet Studio</a>, or tap any <span class="tip-demo">?</span> for a quick tip.</p>
    <p class="notice"><?= cfg('notice_html') ?></p>
  </section>

  <!-- Design bar -->
  <section class="bar card" aria-label="Design">
    <div class="bar-row">
      <label class="title-field">
        <span class="lbl">Design name</span>
        <input id="title" type="text" maxlength="80" autocomplete="off">
      </label>
      <div class="status" id="status" aria-live="polite">Not saved yet</div>
    </div>
    <div class="bar-row btns">
      <button type="button" class="btn primary" id="saveBtn">Save</button>
      <button type="button" class="tip" data-tip="Save stores the design on this site and gives it a private edit link. Keep that link: it's the only way back to the design from another device. Saving again updates the same design, and the version before is kept under Earlier versions."></button>
      <button type="button" class="btn" id="copyBtn">Make a copy</button>
      <button type="button" class="btn" id="printBtn">Print</button>
      <button type="button" class="btn" id="pdfBtn">Download PDF</button>
      <button type="button" class="btn" id="downloadBtn">Download file</button>
      <label class="btn file-btn">Open file<input type="file" id="fileIn" accept=".json,.filet,application/json"></label>
      <button type="button" class="btn cm-open">Crochet mode</button>
      <button type="button" class="tip" data-tip="Make a copy saves a separate design with its own links. Print and Download PDF give you the chart and all the instructions on paper. Download file saves a small file you can open again with Open file, even if this site goes away. Crochet mode shows one row at a time in big print, handy on a phone."></button>
    </div>
    <div class="viewbar" id="viewBar" hidden>
      <p><b>Shared design, view only.</b> You can read the chart and instructions and keep your place. To change anything, make your own copy. The original stays as it is.</p>
      <button type="button" class="btn primary" id="ownCopyBtn">Make my own copy</button>
    </div>
    <div class="links" id="linkLine" hidden>
      <div class="linkrow">
        <span class="lbl">Your edit link (keep it private)</span>
        <div class="row"><input id="linkOut" type="text" readonly><button type="button" class="btn" id="linkBtn">Copy</button><button type="button" class="btn qr-btn" data-qr="edit" aria-expanded="false" aria-haspopup="dialog" title="Show a QR code for this link">QR</button></div>
      </div>
      <div class="linkrow">
        <span class="lbl">Share link (view only)</span>
        <div class="row"><input id="viewOut" type="text" readonly><button type="button" class="btn" id="viewBtn">Copy</button><button type="button" class="btn qr-btn" data-qr="view" aria-expanded="false" aria-haspopup="dialog" title="Show a QR code for this link">QR</button></div>
      </div>
      <p class="fine">Send the share link to others. They see the design and instructions but can't change yours; they can make their own copy to edit. Anyone with your edit link can change or delete this design.</p>
      <div class="verrow"><button type="button" class="btn" id="verBtn">Earlier versions</button><span class="fine">Each save keeps the version before it (the last 20).</span></div>
      <div class="versions" id="verPanel" hidden>
        <ul id="verList"></ul>
        <div class="verprev" id="verPrev" hidden>
          <div class="mini"><canvas id="verCanvas" width="10" height="10"></canvas></div>
          <p class="fine" id="verInfo"></p>
          <button type="button" class="btn primary" id="verUse">Use this version</button>
        </div>
      </div>
      <p class="keep" id="keepNote"><b>Keep your edit link.</b> It's the only way back to this design on another device or if this browser's data is cleared. Bookmark this page (Ctrl+D, or ⌘D on a Mac) or <a id="mailLink" href="#">email the link to yourself</a>.</p>
    </div>
  </section>

  <!-- Start / my designs -->
  <section class="grid2">
    <div class="card">
      <h2>Start something <button type="button" class="tip" data-tip="Each start makes a new, unsaved design. If you have unsaved changes, you'll be asked before they're replaced."></button></h2>
      <div class="starts">
        <button type="button" class="start" data-start="name"><b>Name runner</b><span>A family name with a border and motifs</span></button>
        <button type="button" class="start" data-start="pic"><b>From a picture</b><span>Turn a simple picture or logo into a chart</span></button>
        <button type="button" class="start" data-start="blank"><b>Blank chart</b><span>Pick a size and draw your own</span></button>
        <button type="button" class="start" data-start="coffee"><b>Coffee and Crochet</b><span>A sample: a mug of coffee and a ball of yarn, 56 × 26</span></button>
      </div>
      <div class="blank-form" id="blankForm" hidden>
        <label>Width <input type="number" id="blankW" min="3" max="200" value="40"> squares</label>
        <label>Height <input type="number" id="blankH" min="3" max="150" value="20"> rows</label>
        <button type="button" class="btn primary" id="blankGo">Make blank chart</button>
      </div>
    </div>
    <div class="card">
      <h2>My designs <button type="button" class="tip" data-tip="This list lives in this browser only. Clearing your browser data empties it, but the designs are still on the site: open them again with their edit links. 'remove' can take a design off this list or delete it from the site for good."></button></h2>
      <p class="fine">Designs you save on this device. Each one also has a private link that opens it anywhere.</p>
      <ul class="mine" id="mine"></ul>
      <form class="openlink" id="openLinkForm">
        <label for="openLinkIn" class="lbl">Open a design link</label>
        <div class="row"><input id="openLinkIn" type="text" placeholder="Paste a Filet Studio link"><button class="btn" type="submit">Open</button></div>
      </form>
    </div>
  </section>

  <!-- Picture import -->
  <section class="card" id="picPanel" hidden>
    <h2>Picture to chart <button type="button" class="tip" data-tip="Choose a picture, set the width in squares, then slide the darkness cutoff until the shape looks right. Dark parts become filled squares. Clean up removes single stray squares. Simple shapes with strong contrast work best."></button></h2>
    <p class="fine" style="margin:0 0 14px">Works best with a simple, high-contrast picture: a silhouette, logo, monogram, cross or clip art. Photos of people usually turn into blobs. The picture stays on your device; it is never uploaded.</p>
    <div class="pic-controls">
      <label class="btn file-btn">Choose picture<input type="file" id="picIn" accept="image/*"></label>
      <label>Width <input type="number" id="picW" min="10" max="200" value="60"> squares</label>
      <label class="range">Darkness cutoff <input type="range" id="picT" min="1" max="254" value="128"></label>
      <label><input type="checkbox" id="picInv"> Swap filled and open</label>
      <label><input type="checkbox" id="picClean" checked> Clean up stray squares</label>
    </div>
    <div class="pic-preview"><canvas id="picCanvas" width="10" height="10"></canvas></div>
    <p class="fine" id="picInfo">Choose a picture to see a preview.</p>
    <div class="row-btns">
      <button type="button" class="btn primary" id="picNew" disabled>Use as new design</button>
      <button type="button" class="btn" id="picAdd" disabled>Add to the middle of the current design</button>
    </div>
  </section>

  <!-- Name runner -->
  <section class="card" id="namePanel" hidden>
    <h2>Name runner <button type="button" class="tip" data-tip="Type a name, pick lettering, motifs and a border, then Build runner. Give a length in inches to stretch the runner to fit your table; it uses the gauge further down. The result is an ordinary chart you can edit by hand."></button></h2>
    <form id="nameForm" class="name-form">
      <label class="wide"><span class="lbl">Main line</span><input id="nLine1" type="text" maxlength="30" value="The Smiths" autocomplete="off"></label>
      <label class="wide"><span class="lbl">Second line (optional)</span><input id="nLine2" type="text" maxlength="30" value="" placeholder="e.g. Est. 1998" autocomplete="off"></label>
      <div class="symbols wide"><span class="lbl">Add a symbol to the text</span>
        <button type="button" class="btn sym" data-sym="♥">♥ heart</button><button type="button" class="btn sym" data-sym="✝">✝ cross</button>
        <button type="button" class="btn sym" data-sym="★">★ star</button><button type="button" class="btn sym" data-sym="✿">✿ flower</button></div>
      <label class="caps wide"><input type="checkbox" id="nCaps"> ALL CAPITALS</label>
      <label><span class="lbl">Lettering</span>
        <select id="nFont"><option value="classic">Classic</option><option value="bold">Bold</option><option value="tall">Tall</option><option value="outline">Outline (very large)</option></select></label>
      <label><span class="lbl">Letter size</span>
        <select id="nSize"><option value="1">Normal</option><option value="2">Double</option></select></label>
      <label><span class="lbl">End motifs</span>
        <select id="nMotif"></select></label>
      <label><span class="lbl">Border</span>
        <select id="nBorder" class="border-sel"></select></label>
      <label><span class="lbl">Border pattern on</span>
        <select id="nSides"><option value="all">All sides</option><option value="tb">Long sides only</option></select></label>
      <label><span class="lbl">Runner length (optional)</span>
        <span class="unit"><input id="nLength" type="number" min="0" max="200" step="0.5" placeholder="auto"> in</span></label>
      <div class="name-actions">
        <button type="submit" class="btn primary">Build runner</button>
        <span class="fine">Upper and lower case, numbers, &amp; . , ' - ! and the symbols above work. Length uses your gauge below. You can hand-edit the result afterwards.</span>
      </div>
    </form>
  </section>

  <!-- Chart -->
  <section class="card chart-card">
    <div class="head">
      <h2>Chart <button type="button" class="tip" data-tip="The chart is locked so you can't change it by accident. Click Edit design to draw. Each square is one filet square: dark is filled (3 dc), light is open (ch 2). Row 1 is at the bottom."></button></h2>
      <div class="tools">
        <span class="pill" id="lockPill">Locked</span>
        <button type="button" class="btn primary" id="editBtn">Edit design</button>
        <button type="button" class="btn" id="undoBtn" disabled>Undo</button>
      </div>
    </div>
    <div class="edit-tools" id="editTools" hidden>
      <p class="hint">Click a square to switch it between filled and open, or press and drag to paint several. Click <b>Done editing</b> to lock the design.</p>
      <div class="toolrow">
        <label>Tool <select id="toolSel"><option value="draw">Draw squares</option><option value="stamp">Stamp a motif</option><option value="select">Select, copy and move</option></select></label>
        <button type="button" class="tip" data-tip="Draw: click a square to switch it, or drag to paint. Stamp: click to place the chosen motif centered where you click. Select: drag a box over part of the design, then copy, cut, flip or clear it; Paste lets you place what you copied anywhere, even in another design."></button>
        <label id="stampWrap" hidden>Motif <select id="stampSel"></select></label>
        <label id="stampSizeWrap" hidden>Size <select id="stampSize"><option value="1">Normal</option><option value="2">Double</option></select></label>
        <label id="mirrorWrap">Mirror <select id="mirrorSel"><option value="off">Off</option><option value="lr">Left and right</option><option value="tb">Top and bottom</option><option value="both">Four corners</option></select>
          <button type="button" class="tip" data-tip="Mirror repeats what you draw or stamp from now on across the dashed lines: left and right, top and bottom, or into all four corners. What's already on the chart, like a name, is left alone."></button></label>
      </div>
      <div class="seltools" id="selTools" hidden>
        <p class="fine" id="selInfo" style="margin:0"></p>
        <div class="toolrow">
          <button type="button" class="btn" id="selAll">Select all</button>
          <button type="button" class="btn" id="selCopy">Copy</button>
          <button type="button" class="btn" id="selCut">Cut</button>
          <button type="button" class="btn" id="selPaste">Paste</button>
          <button type="button" class="btn" id="selFlipH">Flip ↔</button>
          <button type="button" class="btn" id="selFlipV">Flip ↕</button>
          <button type="button" class="btn" id="selClear">Clear</button>
          <label><input type="checkbox" id="pasteOpen"> Paste open squares too</label>
          <button type="button" class="tip" data-tip="To move part of a design: select it, Cut, Paste, then tap the new spot. Paste puts the middle of the copied piece where you tap. Normally only filled squares are pasted, so what's under the open ones stays. Tick 'Paste open squares too' to paste the whole box. Keyboard: Ctrl+C, Ctrl+X, Ctrl+V, Delete, Esc."></button>
        </div>
      </div>
      <p class="fine" id="mirrorHint" hidden style="margin:0">Mirroring copies only what you draw or stamp from now on, across the dashed lines. Squares already on the chart stay as they are.</p>
      <div class="resize">
        <label>Width <input type="number" id="rsW" min="3" max="200"></label>
        <label>Height <input type="number" id="rsH" min="3" max="150"></label>
        <button type="button" class="btn" id="rsGo">Resize (keeps the design centered)</button>
        <button type="button" class="btn" id="clearBtn">Clear all</button>
        <button type="button" class="tip" data-tip="Resize adds or removes squares evenly on all sides, so the design stays in the middle. Undo takes back any change, including a resize or Clear all."></button>
      </div>
      <div class="toolrow">
        <label>Border <select id="addBorderSel" class="border-sel"></select></label>
        <label>Pattern on <select id="addBorderSides"><option value="all">All sides</option><option value="tb">Top and bottom</option></select></label>
        <button type="button" class="btn" id="addBorderGo">Add border around the design</button>
        <button type="button" class="tip" data-tip="Adds a border outside the current design, making the chart bigger. Pattern on 'Top and bottom' puts the motifs only along the long edges with a plain line at the ends."></button>
      </div>
    </div>
    <p class="print-only" id="printMeta"></p>
    <div class="chart-scroll" id="chartScroll"><canvas id="chart"></canvas></div>
    <p class="fine" id="chartHelp"></p>
  </section>

  <!-- Gauge + size -->
  <section class="grid2">
    <div class="card">
      <h2>Gauge and finished size <button type="button" class="tip" data-tip="Gauge is how many squares and rows fit in an inch. It sets the finished size, the thread estimate and the runner length. Pick your yarn and hook for an estimate, or measure a swatch for the real numbers."></button></h2>
      <div class="gauge yarnrow">
        <label class="yarnpick"><span class="lbl">Yarn or thread</span><select id="yarnWeight"></select></label>
        <label><span class="lbl">Hook (mm)</span><input id="hook" type="number" min="0.5" max="25" step="0.05"></label>
      </div>
      <p class="fine" id="yarnHint" style="margin:4px 0 12px"></p>
      <div class="gauge">
        <label><span class="lbl">Squares per inch (across)</span><input id="spi" type="number" min="0.5" max="20" step="0.01"></label>
        <label><span class="lbl">Rows per inch (up)</span><input id="rpi" type="number" min="0.5" max="20" step="0.01"></label>
      </div>
      <p class="fine" id="gaugeSrc" style="margin-top:6px"></p>
      <p class="size" id="sizeOut"></p>
      <div class="yarn">
        <p id="yarnOut"></p>
        <div class="buyrow">
          <span class="lbl">Buying thread: one ball or skein holds <button type="button" class="tip" data-tip="Copy the length (and weight, if you like) from the yarn label. You'll see how many balls cover the high end of the estimate, and about how many grams the piece will weigh. It's remembered on this device."></button></span>
          <div class="row"><input type="number" id="ballLen" min="1" max="10000" step="1" placeholder="length"><select id="ballUnit"><option value="yd">yd</option><option value="m">m</option></select><input type="number" id="ballG" min="1" max="2000" step="1" placeholder="weight"><span class="unit">g</span></div>
          <p class="fine" id="buyOut" style="margin-top:6px"></p>
        </div>
        <details id="madeBox">
          <summary>Finished this piece? Share how it came out</summary>
          <p class="fine">Your real numbers improve the size and thread estimates for everyone. Only the numbers below are sent: no name, no design, no notes.</p>
          <div class="made">
            <label><span class="lbl">Yarn or thread</span><select id="mYarn"></select></label>
            <label><span class="lbl">Hook (mm)</span><input id="mHook" type="number" min="0.5" max="25" step="0.05"></label>
            <label><span class="lbl">Units</span><select id="mUnit"><option value="in">inches</option><option value="cm">cm</option></select></label>
            <label><span class="lbl">Width (across the squares)</span><input id="mW" type="number" min="0.5" max="2000" step="0.1" placeholder="e.g. 26"></label>
            <label><span class="lbl">Height (up the rows)</span><input id="mH" type="number" min="0.5" max="2000" step="0.1" placeholder="e.g. 11"></label>
            <label><span class="lbl">Thread used (if you know it)</span><span class="pair"><input id="mYd" type="number" min="1" max="100000" step="1"><select id="mYdUnit"><option value="yd">yd</option><option value="m">m</option></select></span></label>
          </div>
          <p class="fine">Measure after blocking, with the piece lying flat. Measure the mesh only, not a finishing edge.</p>
          <details class="weigh">
            <summary>How to work out how much thread you used</summary>
            <p class="fine">Weigh the finished, dry piece on a kitchen scale in grams. Then look at the yarn label for the length and weight of one ball, for example 273 yd in 100 g. Thread used = the piece's weight × the label length ÷ the label weight. For example, 87 g × 273 yd ÷ 100 g = about 237 yd. A scale that reads to 1 g is fine.</p>
            <div class="row"><input id="wPiece" type="number" min="1" max="20000" step="1" placeholder="piece g"><input id="wLen" type="number" min="1" max="10000" step="1" placeholder="label length"><select id="wUnit"><option value="yd">yd</option><option value="m">m</option></select><input id="wG" type="number" min="1" max="2000" step="1" placeholder="label g"><button type="button" class="btn" id="wCalc">Work it out</button></div>
            <p class="fine" id="wOut" style="margin-top:6px"></p>
          </details>
          <div class="row"><button type="button" class="btn primary" id="mSend">Send my numbers</button><button type="button" class="btn" id="mRemove" hidden>Remove my numbers</button></div>
          <p class="fine" id="mOut" style="margin-top:6px"></p>
        </details>
      </div>
      <p class="fine">How the estimate works: standard gauge for your yarn weight and hook (Craft Yarn Council numbers, adjusted for filet mesh), nudged by real finished pieces people have shared. The standard counts as much as three pieces, so a few pieces adjust it gently. For the most accurate size, crochet and block a swatch of 10 squares by 10 rows and type in your own numbers.</p>
    </div>
    <div class="card">
      <h2>Notes</h2>
      <textarea id="notes" rows="6" maxlength="5000" placeholder="Thread, hook, who it's for, what you changed…"></textarea>
    </div>
  </section>

  <!-- Finished look -->
  <figure class="card photo">
    <div class="head">
      <h2>Finished look <button type="button" class="tip" data-tip="A drawing of the finished stitches at your gauge, so the shape matches the real size. Change the thread color and background to preview it. It's saved with the design."></button></h2>
      <div class="tools">
        <label>Thread <select id="thread">
          <option value="ecru">Ecru</option><option value="white">White</option><option value="yellow">Yellow</option>
          <option value="red">Red</option><option value="green">Green</option><option value="navy">Navy</option></select></label>
        <label>On <select id="bg">
          <option value="wood">Oak table</option><option value="navy">Navy felt</option><option value="black">Black felt</option><option value="linen">Linen</option></select></label>
      </div>
    </div>
    <canvas id="photo" aria-label="Drawing of the finished piece"></canvas>
    <figcaption class="fine">A stitch-by-stitch drawing, not a photo. Squares are drawn at your gauge, so the shape matches your finished size.</figcaption>
  </figure>

  <!-- Instructions -->
  <section class="grid2 instr">
    <div class="card">
      <h2>Getting started <button type="button" class="tip" data-tip="Start-up steps written for this design: the chain count, how to begin Row 1 and how to turn. Switch to UK terms or left-handed and every instruction, the chart and the PDF change to match. Those settings are remembered on this device."></button></h2>
      <div class="prefs">
        <label>Terms <select id="prefTerms"><option value="us">US (double crochet)</option><option value="uk">UK (treble)</option></select></label>
        <label>I crochet <select id="prefHand"><option value="right">right-handed</option><option value="left">left-handed</option></select></label>
      </div>
      <p class="fine termkey" id="termKey"></p>
      <ol id="startSteps" class="steps"></ol>
      <h3>Working each square</h3>
      <table class="howto">
        <thead><tr><th>Square below</th><th>Filled on top</th><th>Open on top</th></tr></thead>
        <tbody id="howtoBody"></tbody>
      </table>
      <p class="fine" id="howtoNote"></p>
      <h3>Finishing edge <button type="button" class="tip" data-tip="An optional edging worked around all four sides after the last row. The stitch counts are worked out for this design's size, and the thread estimate includes it. The choice is saved with the design."></button></h3>
      <label class="edgepick">Edging <select id="edgeSel"></select></label>
      <ol id="edgeSteps" class="steps" hidden></ol>
    </div>
    <div class="card">
      <div class="head"><h2>Row by row <button type="button" class="tip" data-tip="Tap a row to mark your place; it's highlighted on the chart. With a saved design, your place follows the edit link to your other devices. Crochet mode shows one row at a time in big print."></button></h2>
        <button type="button" class="btn primary cm-open">Crochet mode</button></div>
      <p class="fine" id="rowsHelp"></p>
      <ol class="rows" id="rows"></ol>
    </div>
  </section>
</main>

<div class="cmode" id="cmode" hidden role="dialog" aria-modal="true" aria-labelledby="cmN">
  <div class="cm-in">
    <div class="cm-top"><span class="cm-title" id="cmTitle"></span><button type="button" class="btn" id="cmClose">Close</button></div>
    <div class="cm-head"><span class="cm-n" id="cmN">Row 1</span> <span class="cm-of" id="cmOf"></span> <span class="cm-dir" id="cmDir"></span></div>
    <div class="cm-stripbox"><canvas id="cmStrip"></canvas></div>
    <p class="cm-legend">Middle strip: this row. Below it: the row you're working into. Above it: the next row.</p>
    <p class="cm-turn" id="cmTurn"></p>
    <ol class="cm-runs" id="cmRuns"></ol>
    <p class="cm-legend">Tap each group as you finish it to keep your place in the row.</p>
    <div class="cm-nav"><button type="button" class="btn" id="cmPrev">‹ Back</button><button type="button" class="btn primary" id="cmNext">Row done ›</button></div>
    <p class="cm-legend" id="cmWake"></p>
  </div>
</div>

<?php page_footer('<a href="help.php">How to use Filet Studio</a> ·'); ?>
<script src="<?= asset('app.js') ?>"></script>
</body>
</html>
