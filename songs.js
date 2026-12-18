/* ১. saveZ() — এরর লুকানো বন্ধ করে true/false রিটার্ন করবে */
function saveZ() {
  try {
    localStorage.setItem("harmo-songs",
      JSON.stringify(Z));
    return true;
  } catch (e) {
    return false;
  }
}

/* ২. নতুন helper — saveEdit()-এর ঠিক আগে বসিয়ে দিন */
function normalizeSeq(raw) {
  return String(raw || "")
    .replace(/[\u2018\u2019]/g, "'")   // বাঁকা ’ -> '
    .replace(/[\u2013\u2014]/g, "-")   // en/em-dash – — -> -
    .replace(/([|/_-])/g, " $1 ")      // | / _ - এর দুপাশে স্পেস
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .trim();
}

/* ৩. saveEdit() — আগের saveEdit() পুরোটা এটা দিয়ে বদলান */
function saveEdit() {
  var title = $("e-title").value.trim() || "My song";
  var seq = normalizeSeq($("e-seq").value);
  $("e-seq").value = seq;
  var p = N.parse(seq);
  var cnt = p.filter(function (n) {
    return n.i >= 0;
  }).length;
  if (p.bad.length) {
    emsg("Unknown: " + p.bad.slice(0, 4).join(" ") +
      " (use space between notes: S R G m P D N)");
    return;
  }
  if (!cnt) {
    emsg("Add some notes first.");
    return;
  }
  var song = editId ? find(editId) : null;
  var prevTitle, prevSeq, added = false;
  var prevCur = cur, prevId = Z.cur;
  if (song) {
    prevTitle = song.title;
    prevSeq = song.seq;
    song.title = title;
    song.seq = seq;
  } else {
    song = { id: "u" + Date.now(), title: title,
      seq: seq, bpm: 80 };
    Z.songs.push(song);
    added = true;
  }
  cur = song;
  Z.cur = song.id;
  if (!saveZ()) {
    if (added) {
      Z.songs.pop();
    } else {
      song.title = prevTitle;
      song.seq = prevSeq;
    }
    cur = prevCur;
    Z.cur = prevId;
    emsg("Save failed: browser storage blocked or full.");
    return;
  }
  setEdit(false);
  showSong();
  msg("Saved!");
}
