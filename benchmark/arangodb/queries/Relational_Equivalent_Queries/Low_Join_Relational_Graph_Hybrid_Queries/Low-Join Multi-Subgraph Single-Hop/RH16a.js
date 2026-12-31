const cursor = db._query(`
  LET startPaper = "Papers/W2006679046"
  LET start = DOCUMENT(startPaper)
  FILTER start != null

  // ---------- g_ref ----------
  LET g_ref = (
    FOR e IN PaperReferences
      FILTER e._from != null AND start._id != null AND e._from == start._id

      LET ref = DOCUMENT(e._to)
      FILTER ref != null

      FILTER ref.citation_count != null AND ref.citation_count < 200

      RETURN {
        paper: start,
        ref: ref
      }
  )

  FOR r IN g_ref

    // =====================
    // Authors_Paper (g_ap)
    // =====================
    LET aps = (
      FOR e IN Authors_Paper
        FILTER e._to != null AND r.paper._id != null AND e._to == r.paper._id

        LET a = DOCUMENT(e._from)
        FILTER a != null

        FILTER a.h_index != null AND a.h_index > 10

        RETURN a.authorid
    )

    // =====================
    // Nobel
    // =====================
    LET lns = (
      FOR ln IN link_nobellaureates
        FILTER ln.paperid != null AND r.paper.paperid != null AND ln.paperid == r.paper.paperid
        RETURN ln.laureate_id
    )

    // =====================
    // author_details
    // =====================
    LET ads = (
      FOR ad IN author_details
        FILTER ad.authorid != null AND ad.authorid IN aps
        RETURN ad.authorid
    )

    // =====================
    // simulate LEFT JOIN expansion
    // =====================
    FOR a IN (LENGTH(aps) > 0 ? aps : [null])
      FOR ln IN (LENGTH(lns) > 0 ? lns : [null])
        FOR ad IN (LENGTH(ads) > 0 ? ads : [null])

          COLLECT AGGREGATE
            minPaper = MIN(r.paper.paperid),
            minAuthor = MIN(a),
            minNobel = MIN(ln),
            minPatent = MIN(ad)

          RETURN {
            minPaper,
            minAuthor,
            minNobel,
            minPatent
          }
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));


