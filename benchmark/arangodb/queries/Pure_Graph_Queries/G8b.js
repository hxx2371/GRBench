const cursor = db._query(`
LET g_ref = (
  FOR v1 IN 1..1 OUTBOUND "Papers/W2055114513" PaperReferences
    FOR v2 IN 1..1 OUTBOUND v1 PaperReferences
      FOR ref IN 1..1 OUTBOUND v2 PaperReferences
        FILTER ref.citation_count != null AND ref.citation_count < 200
        RETURN {
          paperid: "W2055114513",
          ref_paperid: ref.paperid
        }
)

FOR r IN g_ref

  // ---------- ap（作者：JOIN ref_paper_id）----------
  LET aps = (
    FOR a IN 1..1 INBOUND CONCAT("Papers/", r.paperid) Authors_Paper
      RETURN a.authorid
  )

  // ---------- nsf ----------
  LET nsfs = (
    FOR aff IN 1..1 OUTBOUND CONCAT("Papers/", r.paperid) link_newsfeed
      RETURN aff.newsfeed_id
  )
  // ---------- LEFT JOIN 展开 ----------
  FOR a IN (LENGTH(aps) > 0 ? aps : [null])
    FOR nsf IN (LENGTH(nsfs) > 0 ? nsfs : [null])
          COLLECT AGGREGATE
            minPaper = MIN(r.ref_paperid),
            minAuthor = MIN(a),
            minNSF = MIN(nsf)

RETURN {
  minPaper,
  minAuthor,
  minNSF
}
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));
