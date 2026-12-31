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

          FILTER ref.citation_count != null AND ref.citation_count < 10

          RETURN {
            paperid: startKey,
            ref_paperid: ref.paperid
          }
  )

  FOR r IN g_ref

    // ---------- ap（作者：JOIN ref_paperid）----------
    LET aps = (
      FOR e IN Authors_Paper
        FILTER e._to == CONCAT("Papers/", r.ref_paperid)

        LET a = DOCUMENT(e._from)
        FILTER a != null

        FILTER a.h_index != null AND a.h_index > 80

        RETURN a.authorid
    )

    // ---------- nsf ----------
    LET nsfs = (
      FOR e IN Link_NSF
        FILTER e._from == CONCAT("Papers/", r.paperid)

        LET aff = DOCUMENT(e._to)
        FILTER aff != null

        RETURN aff.award_id
    )

    // ---------- Nobel ----------
    LET lns = (
      FOR ln IN link_nobellaureates
        FILTER ln.paperid != null AND r.paperid != null AND ln.paperid == r.paperid
        RETURN ln.laureate_id
    )

    // ---------- author_details ----------
    LET ads = (
      FOR ad IN author_details
        FILTER ad.authorid != null AND ad.authorid IN aps
        RETURN ad.authorid
    )

    // ---------- LEFT JOIN 展开 ----------
    FOR a IN (LENGTH(aps) > 0 ? aps : [null])
      FOR nsf IN (LENGTH(nsfs) > 0 ? nsfs : [null])
        FOR ln IN (LENGTH(lns) > 0 ? lns : [null])
          FOR ad IN (LENGTH(ads) > 0 ? ads : [null])

            COLLECT AGGREGATE
              minPaper = MIN(r.paperid),
              minAuthor = MIN(a),
              minNSF = MIN(nsf),
              minNobel = MIN(ln),
              minAuthor2 = MIN(ad)

            RETURN {
              minPaper,
              minAuthor,
              minNSF,
              minNobel,
              minAuthor2
            }
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));



