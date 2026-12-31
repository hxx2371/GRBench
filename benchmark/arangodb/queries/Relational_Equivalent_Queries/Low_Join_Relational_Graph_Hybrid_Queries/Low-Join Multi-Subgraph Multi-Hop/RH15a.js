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
            p1: startKey,
            p3: ref.paperid
          }
  )

  FOR r IN g_ref

    // ---------- PaperFields ----------
    LET pfs = (
      FOR e IN PaperFields
        FILTER e._from == CONCAT("Papers/", r.p3)

        LET f = DOCUMENT(e._to)
        FILTER f != null

        RETURN f.fieldid
    )

    // ---------- Newsfeed ----------
    LET nfs = (
      FOR e IN link_newsfeed
        FILTER e._from == CONCAT("Papers/", r.p1)

        LET n = DOCUMENT(e._to)
        FILTER n != null

        RETURN n.newsfeed_id
    )

    // ---------- Nobel ----------
    LET lns = (
      FOR ln IN link_nobellaureates
        FILTER ln.paperid != null AND r.p1 != null AND ln.paperid == r.p1
        RETURN ln.laureate_id
    )

    // ---------- LEFT JOIN 展开 ----------
    FOR pf IN (LENGTH(pfs) > 0 ? pfs : [null])
      FOR nf IN (LENGTH(nfs) > 0 ? nfs : [null])
        FOR ln IN (LENGTH(lns) > 0 ? lns : [null])

          COLLECT AGGREGATE
            minPaper = MIN(r.p3),
            minField = MIN(pf),
            minNewsfeed = MIN(nf),
            minNobel = MIN(ln)

          RETURN {
            minPaper,
            fieldid: minField,
            newsfeed: minNewsfeed,
            minNobel
          }
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));


