const cursor = db._query(`
LET startPaper = "Papers/W2122344208"
LET startId = PARSE_IDENTIFIER(startPaper).key

LET data = (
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
        LET refId = ref.paperid

        // ---------- Authors (替代 INBOUND) ----------
        LET authors = (
          FOR e IN Authors_Paper
            FILTER e._to != null AND ref._id != null AND e._to == ref._id
            LET a = DOCUMENT(e._from)
            FILTER a != null
            FILTER a.h_index != null AND a.h_index > 10
            RETURN a.authorid
        )

        // ---------- NSF (替代 OUTBOUND startPaper) ----------
        LET nsfs = (
          FOR e IN Link_NSF
            FILTER e._from != null AND startPaper != null AND e._from == startPaper
            LET n = DOCUMENT(e._to)
            FILTER n != null
            RETURN n.award_id
        )

        // ---------- ps ----------
        LET pss = (
          FOR ps IN papersources
            FILTER ps.paperid != null AND refId != null AND ps.paperid == refId
            RETURN ps.sourceid
        )

        // ---------- s ----------
        LET ss = (
          FOR s IN sources
            FILTER s.sourceid != null AND s.sourceid IN pss
            RETURN s.sourceid
        )

        // ---------- ln ----------
        LET lns = (
          FOR ln IN link_patents
            FILTER ln.paperid != null AND startId != null AND ln.paperid == startId
            RETURN ln.patent
        )

        // ---------- ad ----------
        LET ads = (
          FOR ad IN author_details
            FILTER ad.authorid != null AND ad.authorid IN authors
            RETURN ad.authorid
        )

        // ---------- LEFT JOIN 展开 ----------
        FOR a IN (LENGTH(authors) > 0 ? authors : [null])
          FOR nsf IN (LENGTH(nsfs) > 0 ? nsfs : [null])
            FOR ps IN (LENGTH(pss) > 0 ? pss : [null])
              FOR s IN (LENGTH(ss) > 0 ? ss : [null])
                FOR ln IN (LENGTH(lns) > 0 ? lns : [null])
                  FOR ad IN (LENGTH(ads) > 0 ? ads : [null])

                  RETURN {
                    paperid: startId,
                    authorid: a,
                    nsf_id: nsf,
                    sourceid: s,
                    nobelid: ln,
                    patentid: ad
                  }
)

FOR item IN data
COLLECT AGGREGATE
  minPaper = MIN(item.paperid),
  minAuthor = MIN(item.authorid),
  minnsf = MIN(item.nsf_id),
  minSource = MIN(item.sourceid),
  minNobel = MIN(item.nobelid),
  minPatent = MIN(item.patentid)

RETURN {
  minPaper,
  minAuthor,
  minnsf,
  minSource,
  minNobel,
  minPatent
}`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));