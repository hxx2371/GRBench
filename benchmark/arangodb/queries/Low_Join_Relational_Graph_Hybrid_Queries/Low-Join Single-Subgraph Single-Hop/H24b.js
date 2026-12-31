const cursor = db._query(`
LET g_ref = (
  FOR p IN Papers
    FILTER STARTS_WITH(p.paperid, "W212604") 
      AND p.citation_count != null AND p.citation_count <= 1000
    FOR n IN 1..1 OUTBOUND p Link_ClinicalTrials
      RETURN { paperid: p.paperid }
)

// 保证 SQL 的 MIN 行为（至少一行）
FOR r IN g_ref

  // ---------- LEFT JOIN ----------
  LET lns = (
    FOR ln IN link_nobellaureates
      FILTER ln.paperid != null AND r.paperid != null AND ln.paperid == r.paperid
      RETURN ln.laureate_id
  )

  // ---------- 展开 LEFT JOIN ----------
  FOR ln IN (LENGTH(lns) > 0 ? lns : [null])

    COLLECT AGGREGATE
      cited_paperid = MIN(r.paperid),
      minNobel = MIN(ln)

RETURN {
  cited_paperid,
  minNobel
}
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));
