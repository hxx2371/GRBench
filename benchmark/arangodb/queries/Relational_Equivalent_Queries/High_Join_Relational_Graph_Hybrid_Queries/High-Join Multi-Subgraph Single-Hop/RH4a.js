const cursor = db._query(`
  LET startPaper = "Papers/W2006679046"
  LET startKey = PARSE_IDENTIFIER(startPaper).key

  // ---------- g_ref ----------
  LET g_ref = (
    FOR e IN PaperReferences
      FILTER e._from != null AND startPaper != null AND e._from == startPaper

      LET ref = DOCUMENT(e._to)
      FILTER ref != null

      FILTER ref.citation_count != null AND ref.citation_count < 200

      RETURN {
        paperid: startKey,
        ref_paperid: ref.paperid
      }
  )

  FOR r IN g_ref

    // ---------- g_ap（LEFT JOIN）----------
    LET authors = (
      FOR e IN Authors_Paper
        FILTER e._to == CONCAT("Papers/", r.paperid)

        LET a = DOCUMENT(e._from)
        FILTER a != null

        FILTER a.h_index != null AND a.h_index > 10

        RETURN a.authorid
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

    // ---------- author_details ----------
    LET ads = (
      FOR ad IN author_details
        FILTER ad.authorid != null AND ad.authorid IN authors
        RETURN ad.authorid
    )

    // ---------- LEFT JOIN 展开 ----------
    FOR a IN (LENGTH(authors) > 0 ? authors : [null])
      FOR s IN (LENGTH(ss) > 0 ? ss : [null])
        FOR ln IN (LENGTH(lns) > 0 ? lns : [null])
          FOR ad IN (LENGTH(ads) > 0 ? ads : [null])

            COLLECT AGGREGATE
              minPaper = MIN(r.paperid),
              minAuthor = MIN(a),
              minSource = MIN(s),
              minNobel = MIN(ln),
              minPatent = MIN(ad)

            RETURN {
              minPaper,
              minAuthor,
              minSource,
              minNobel,
              minPatent: minPatent
            }
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));


