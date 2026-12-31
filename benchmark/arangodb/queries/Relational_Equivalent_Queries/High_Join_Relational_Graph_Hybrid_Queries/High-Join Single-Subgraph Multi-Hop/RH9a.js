const cursor = db._query(`
  LET startPaper = "Papers/W2122344208"
  LET startKey = PARSE_IDENTIFIER(startPaper).key

  // ---------- g_ref ----------
  LET g_ref = (
    FOR e1 IN PaperReferences
      FILTER e1._from != null AND startPaper != null AND e1._from == startPaper
      LET v1 = e1._to
    FILTER DOCUMENT(v1) != null

      FOR e2 IN PaperReferences
        FILTER e2._from != null AND v1 != null AND e2._from == v1
        LET v2 = e2._to
    FILTER DOCUMENT(v2) != null

        FOR e3 IN PaperReferences
          FILTER e3._from != null AND v2 != null AND e3._from == v2

          LET ref = DOCUMENT(e3._to)
          FILTER ref != null

          FILTER ref.citation_count != null AND ref.citation_count < 150

          RETURN {
            paperid: startKey,
            cited_paperid: ref.paperid
          }
  )

  FOR r IN g_ref

    // ---------- level0 ----------
    LET h0s = (
      FOR hp IN normalized_citations_level0
        FILTER hp.paperid != null AND r.paperid != null AND hp.paperid == r.paperid
        RETURN hp.fieldid
    )

    // ---------- level1 ----------
    LET h1s = (
      FOR h1 IN normalized_citations_level1
        FILTER h1.paperid != null AND r.paperid != null AND h1.paperid == r.paperid
        RETURN h1.fieldid
    )

    // ---------- Nobel ----------
    LET lns = (
      FOR ln IN link_nobellaureates
        FILTER ln.paperid != null AND r.cited_paperid != null AND ln.paperid == r.cited_paperid
        RETURN ln.laureate_id
    )

    // ---------- patents ----------
    LET lps = (
      FOR lp IN link_patents
        FILTER lp.paperid != null AND r.cited_paperid != null AND lp.paperid == r.cited_paperid
        RETURN lp.patent
    )

    // ---------- LEFT JOIN 展开 ----------
    FOR h0 IN (LENGTH(h0s) > 0 ? h0s : [null])
      FOR h1 IN (LENGTH(h1s) > 0 ? h1s : [null])
        FOR ln IN (LENGTH(lns) > 0 ? lns : [null])
          FOR lp IN (LENGTH(lps) > 0 ? lps : [null])

            COLLECT AGGREGATE
              minPaper = MIN(r.paperid),
              minH0 = MIN(h0),
              minH1 = MIN(h1),
              minNobel = MIN(ln),
              minPatent = MIN(lp)

            RETURN {
              minPaper,
              fieldid0: minH0,
              fieldid1: minH1,
              minNobel,
              minPatent
            }
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));


