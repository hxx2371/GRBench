const cursor = db._query(`
LET startPaper = "Papers/W2122344208"
LET startId = PARSE_IDENTIFIER(startPaper).key

LET data = (
  FOR v1 IN 1..1 OUTBOUND startPaper PaperReferences
    FOR v2 IN 1..1 OUTBOUND v1 PaperReferences
      FOR ref IN 1..1 OUTBOUND v2 PaperReferences
        FILTER ref.citation_count != null AND ref.citation_count < 150
        LET refId = ref.paperid

        // ---------- g_ap（LEFT JOIN）----------
        LET authors = (
          FOR a IN 1..1 INBOUND ref Authors_Paper
            FILTER a.h_index != null AND a.h_index > 10
            RETURN a.authorid
        )

        // ---------- NSF（LEFT JOIN）----------
        LET nsfs = (
          FOR n IN 1..1 OUTBOUND startPaper Link_NSF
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
}
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));
