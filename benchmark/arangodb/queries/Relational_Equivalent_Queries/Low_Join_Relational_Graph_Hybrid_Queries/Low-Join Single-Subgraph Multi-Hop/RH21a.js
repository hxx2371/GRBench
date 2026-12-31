const cursor = db._query(`
LET g_ref = (
  // 第一层遍历：起点 → v1
  FOR edge1 IN PaperReferences
    FILTER edge1._from == "Papers/W2122344208"
    LET v1 = DOCUMENT(edge1._to)
    FILTER v1 != null

  // 第二层遍历：v1 → v2
  FOR edge2 IN PaperReferences
    FILTER edge2._from != null AND v1._id != null AND edge2._from == v1._id
    LET v2 = DOCUMENT(edge2._to)
    FILTER v2 != null

  // 第三层遍历：v2 → ref
  FOR edge3 IN PaperReferences
    FILTER edge3._from != null AND v2._id != null AND edge3._from == v2._id
    LET ref = DOCUMENT(edge3._to)
    FILTER ref != null

    FILTER ref.citation_count != null AND ref.citation_count < 150

    RETURN {
      paperid: "W2122344208",
      cited_paperid: ref.paperid
    }
)

// 保证至少返回一行（模拟 SQL LEFT JOIN）
FOR r IN g_ref

  // hit_papers_level0 关联（不变）
  LET h0s = (
    FOR h0 IN hit_papers_level0
      FILTER h0.paperid != null AND r.paperid != null AND h0.paperid == r.paperid
      RETURN h0.fieldid
  )

  // link_patents 关联（不变）
  LET lps = (
    FOR lp IN link_patents
      FILTER lp.paperid != null AND r.cited_paperid != null AND lp.paperid == r.cited_paperid
      RETURN lp.patent
  )

  // LEFT JOIN 空值兜底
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
