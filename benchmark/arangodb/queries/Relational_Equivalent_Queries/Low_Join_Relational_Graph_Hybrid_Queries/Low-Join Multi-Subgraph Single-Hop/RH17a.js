const cursor = db._query(`
    FOR start IN Papers
  FILTER STARTS_WITH(start.paperid, "W120414")
  FILTER start.citation_count != null AND start.citation_count <= 100

  // ---------- g_ref ----------
  LET g_ref = (
    FOR e IN PaperReferences
      FILTER e._from != null AND start._id != null AND e._from == start._id

      LET ref = DOCUMENT(e._to)
      FILTER ref != null

      RETURN {
        paperid: start.paperid,
        ref_paperid: ref.paperid
      }
  )

  FOR r IN g_ref

    // ---------- NSF ----------
    LET nsfs = (
      FOR e IN Link_NSF
        FILTER e._from == CONCAT("Papers/", r.paperid)

        LET n = DOCUMENT(e._to)
        FILTER n != null

        RETURN n.award_id
    )

    // ---------- Nobel ----------
    LET lns = (
      FOR ln IN link_nobellaureates
        FILTER ln.paperid != null AND r.paperid != null AND ln.paperid == r.paperid
        RETURN ln.laureate_id
    )

    // ---------- patents ----------
    LET lps = (
      FOR lp IN link_patents
        FILTER lp.paperid != null AND r.ref_paperid != null AND lp.paperid == r.ref_paperid
        RETURN lp.patent
    )

    // ---------- LEFT JOIN 展开 ----------
    FOR nsf IN (LENGTH(nsfs) > 0 ? nsfs : [null])
      FOR ln IN (LENGTH(lns) > 0 ? lns : [null])
        FOR lp IN (LENGTH(lps) > 0 ? lps : [null])

          COLLECT AGGREGATE
            minPaper = MIN(r.paperid),
            minNSF = MIN(nsf),
            minNobel = MIN(ln),
            minPatent = MIN(lp)

          RETURN {
            minPaper,
            award_id: minNSF,
            minNobel,
            minPatent
          }
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));


