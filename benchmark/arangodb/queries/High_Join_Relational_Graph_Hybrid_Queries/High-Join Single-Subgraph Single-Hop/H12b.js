const cursor = db._query(`
LET g_ref = (
  FOR p IN Papers
    FILTER STARTS_WITH(p.paperid, "W212604") 
      AND p.citation_count != null AND p.citation_count <= 1000
    FOR n IN 1..1 OUTBOUND p Link_ClinicalTrials
      RETURN { paperid: p.paperid }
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

  // ---------- h1paperid ----------
  LET hps = (
    FOR lp IN hit_papers_level1
      FILTER lp.paperid != null AND r.paperid != null AND lp.paperid == r.paperid
      RETURN lp.paperid
  )

  // ---------- patents ----------
  LET lps = (
    FOR lp IN link_patents
      FILTER lp.paperid != null AND r.paperid != null AND lp.paperid == r.paperid
      RETURN lp.patent
  )

  // ---------- LEFT JOIN 展开 ----------
  FOR s IN (LENGTH(ss) > 0 ? ss : [null])
    FOR hp IN (LENGTH(hps) > 0 ? hps : [null])
      FOR lp IN (LENGTH(lps) > 0 ? lps : [null])

        COLLECT AGGREGATE
          cited_paperid = MIN(r.paperid),
          minSource = MIN(s),
          minh1paperid = MIN(hp),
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
