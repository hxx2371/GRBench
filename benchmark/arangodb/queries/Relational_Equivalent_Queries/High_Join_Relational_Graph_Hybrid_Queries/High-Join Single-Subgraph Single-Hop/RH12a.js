const cursor = db._query(`
  // ---------- g_ref ----------
  LET g_ref = (
    FOR p IN Papers
      FILTER STARTS_WITH(p.paperid, "W212604")
        AND p.citation_count != null AND p.citation_count <= 2000

      FOR e IN Link_ClinicalTrials
        FILTER e._from != null AND p._id != null AND e._from == p._id
      FILTER DOCUMENT(e._to) != null

        RETURN {
          paperid: p.paperid
        }
  )

  FOR r IN g_ref

    // ---------- papersources ----------
    LET pss = (
      FOR ps IN papersources
        FILTER ps.paperid != null AND r.paperid != null AND ps.paperid == r.paperid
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
      FOR ln IN hit_papers_level1
        FILTER ln.paperid != null AND r.paperid != null AND ln.paperid == r.paperid
        RETURN ln.paperid
    )

    // ---------- patents ----------
    LET lps = (
      FOR lp IN link_patents
        FILTER lp.paperid != null AND r.paperid != null AND lp.paperid == r.paperid
        RETURN lp.patent
    )

    // ---------- LEFT JOIN 展开 ----------
    FOR s IN (LENGTH(ss) > 0 ? ss : [null])
      FOR ln IN (LENGTH(lns) > 0 ? lns : [null])
        FOR lp IN (LENGTH(lps) > 0 ? lps : [null])

          COLLECT AGGREGATE
            cited_paperid = MIN(r.paperid),
            minSource = MIN(s),
            minh1paperid = MIN(ln),
            minPatent = MIN(lp)

          RETURN {
            cited_paperid,
            minSource,
            minh1paperid,
            minPatent
          }
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));


