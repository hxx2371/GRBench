const cursor = db._query(`
  FOR start IN Papers
  FILTER STARTS_WITH(start.paperid, "W120414")
  FILTER start.citation_count != null AND start.citation_count <= 100
LET startPaper = start._id
  LET startKey = start.paperid

  // ---------- g_ref ----------
  LET g_ref = (
    FOR e IN PaperReferences
      FILTER e._from != null AND startPaper != null AND e._from == startPaper

      LET ref = DOCUMENT(e._to)
      FILTER ref != null

      RETURN {
        paperid: startKey,
        ref_paperid: ref.paperid
      }
  )

  FOR r IN g_ref

    // ---------- NSF（LEFT JOIN）----------
    LET nsfs = (
      FOR e IN Link_NSF
        FILTER e._from == CONCAT("Papers/", r.paperid)

        LET aff = DOCUMENT(e._to)
        FILTER aff != null

        RETURN aff.award_id
    )

    // ---------- papersources ----------
    LET pss = (
      FOR ps IN papersources
        FILTER ps.paperid != null AND r.ref_paperid != null AND ps.paperid == r.ref_paperid
        RETURN ps.sourceid
    )

    // ---------- sources ----------
    LET ss = (
      FOR s IN sources
        FILTER s.sourceid != null AND s.sourceid IN pss
        RETURN s.sourceid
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
      FOR s IN (LENGTH(ss) > 0 ? ss : [null])
        FOR ln IN (LENGTH(lns) > 0 ? lns : [null])
          FOR lp IN (LENGTH(lps) > 0 ? lps : [null])

            COLLECT AGGREGATE
              minPaper = MIN(r.paperid),
              minAff = MIN(nsf),
              minSource = MIN(s),
              minNobel = MIN(ln),
              minPatent = MIN(lp)

            RETURN {
              minPaper,
              award_id: minAff,
              minSource,
              minNobel,
              minPatent
            }
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));


