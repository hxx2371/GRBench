const cursor = db._query(`
LET start = DOCUMENT("Papers/W2988480377")

LET g_ref = (
  FOR ref IN 1..1 OUTBOUND start PaperReferences
    FILTER ref.citation_count != null AND ref.citation_count < 150
    RETURN {
      p1: start.paperid,
      p3: ref.paperid
    }
)

FOR r IN g_ref

  // ---------- nf（INNER JOIN）----------
  LET nfs = (
    FOR n IN 1..1 OUTBOUND CONCAT("Papers/", r.p1) link_newsfeed
      RETURN n.newsfeed_id
  )

  // ---------- ln（INNER JOIN）----------
  LET lns = (
    FOR l IN link_nobellaureates
      FILTER l.paperid != null AND r.p1 != null AND l.paperid == r.p1
      RETURN l.laureate_id
  )

  FOR nf IN (LENGTH(nfs) > 0 ? nfs : [null])
  FOR ln IN (LENGTH(lns) > 0 ? lns : [null])
    COLLECT AGGREGATE
    minPaper = MIN(r.p3),
    minNewsfeed = MIN(nf),
    minNobel = MIN(ln)

RETURN {
  minPaper,
  newsfeed: minNewsfeed,
  minNobel
}
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));
