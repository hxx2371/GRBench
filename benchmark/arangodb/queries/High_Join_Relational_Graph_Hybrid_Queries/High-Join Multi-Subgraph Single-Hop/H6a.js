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

  // LEFT JOIN link_newsfeed
  LET nfs = (
    FOR n IN 1..1 OUTBOUND CONCAT("Papers/", r.p1) link_newsfeed
      RETURN n.newsfeed_id
  )

  // LEFT JOIN papersources
  LET pss = (
    FOR ps IN papersources
      FILTER ps.paperid != null AND r.p1 != null AND ps.paperid == r.p1
      RETURN ps.sourceid
  )

  // LEFT JOIN sources
  LET ss = (
    FOR s IN sources
      FILTER s.sourceid != null AND s.sourceid IN pss
      RETURN s.sourceid
  )

  // LEFT JOIN Nobel
  LET lns = (
    FOR ln IN link_nobellaureates
      FILTER ln.paperid != null AND r.p1 != null AND ln.paperid == r.p1
      RETURN ln.laureate_id
  )

  // LEFT JOIN patents
  LET lps = (
    FOR lp IN link_patents
      FILTER lp.paperid != null AND r.p1 != null AND lp.paperid == r.p1
      RETURN lp.patent
  )

  // 模拟 SQL LEFT JOIN 展开
  FOR nf IN (LENGTH(nfs) > 0 ? nfs : [null])
    FOR s IN (LENGTH(ss) > 0 ? ss : [null])
      FOR ln IN (LENGTH(lns) > 0 ? lns : [null])
        FOR lp IN (LENGTH(lps) > 0 ? lps : [null])

          COLLECT AGGREGATE
            minPaper = MIN(r.p3),
            minNewsfeed = MIN(nf),
            minSource = MIN(s),
            minNobel = MIN(ln),
            minPatent = MIN(lp)

RETURN {
  minPaper,
  newsfeed: minNewsfeed,
  minSource,
  minNobel,
  minPatent
}
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));
