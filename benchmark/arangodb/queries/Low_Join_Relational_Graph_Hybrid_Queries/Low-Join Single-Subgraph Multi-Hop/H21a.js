const cursor = db._query(`
LET g_ref = (
  FOR v1 IN 1..1 OUTBOUND "Papers/W2122344208" PaperReferences
    FOR v2 IN 1..1 OUTBOUND v1 PaperReferences
      FOR ref IN 1..1 OUTBOUND v2 PaperReferences
        FILTER ref.citation_count != null AND ref.citation_count < 150
        RETURN {
          paperid: "W2122344208",
          cited_paperid: ref.paperid
        }
)

// 保证 SQL 的 MIN 行为（即使 g_ref 为空）
FOR r IN g_ref

  // ---------- LEFT JOIN h0 ----------
  LET h0s = (
    FOR h0 IN hit_papers_level0
      FILTER h0.paperid != null AND r.paperid != null AND h0.paperid == r.paperid
      RETURN h0.fieldid
  )

  // ---------- LEFT JOIN lp ----------
  LET lps = (
    FOR lp IN link_patents
      FILTER lp.paperid != null AND r.cited_paperid != null AND lp.paperid == r.cited_paperid
      RETURN lp.patent
  )

  // ---------- 展开 LEFT JOIN ----------
  FOR h0 IN (LENGTH(h0s) > 0 ? h0s : [null])
    FOR lp IN (LENGTH(lps) > 0 ? lps : [null])

      COLLECT AGGREGATE
        minPaper = MIN(r.paperid),
        minField = MIN(h0),
        minPatent = MIN(lp)

RETURN {
  minPaper,
  fieldid: minField,
  minPatent
}
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));
