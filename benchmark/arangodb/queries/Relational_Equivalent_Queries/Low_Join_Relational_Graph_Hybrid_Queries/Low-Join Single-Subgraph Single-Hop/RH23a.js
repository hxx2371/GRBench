const cursor = db._query(`
LET g_ref = (
  FOR p IN Papers
    FILTER STARTS_WITH(p.paperid, "W120414") 
      AND p.citation_count != null AND p.citation_count <= 100

    // 原 OUTBOUND p Link_NSF 展开为 _from/_to
    FOR edge IN Link_NSF
      FILTER edge._from != null AND p._id != null AND edge._from == p._id
      LET n = DOCUMENT(edge._to)
      FILTER n != null

    RETURN { paperid: p.paperid }
)

// 保证至少返回一行（模拟 SQL LEFT JOIN）
FOR r IN g_ref

  // LEFT JOIN 关联诺贝尔奖（不变）
  LET lns = (
    FOR ln IN link_patents
      FILTER ln.paperid != null AND r.paperid != null AND ln.paperid == r.paperid
      RETURN ln.patent
  )

  // 展开 LEFT JOIN 空值兜底
  FOR ln IN (LENGTH(lns) > 0 ? lns : [null])

    COLLECT AGGREGATE
      cited_paperid = MIN(r.paperid),
      minPatent = MIN(ln)

RETURN {
  cited_paperid,
  minPatent
}
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));
