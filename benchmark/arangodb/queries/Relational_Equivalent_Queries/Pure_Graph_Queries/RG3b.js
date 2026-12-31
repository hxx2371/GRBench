const cursor = db._query(`
FOR p IN Papers
  FILTER STARTS_WITH(p.paperid, "W250752")
    AND p.citation_count != null AND p.citation_count <= 150

  // 原 OUTBOUND p Link_NIH 展开
  FOR edge1 IN Link_NIH
    FILTER edge1._from != null AND p._id != null AND edge1._from == p._id
    LET n = DOCUMENT(edge1._to)
    FILTER n != null

  // 原 OUTBOUND p Link_NSF 展开
  LET nsf = (
    FOR edge2 IN Link_NSF
      FILTER edge2._from != null AND p._id != null AND edge2._from == p._id
      LET n2 = DOCUMENT(edge2._to)
      FILTER n2 != null
      RETURN n2.award_id
  )

  FOR award IN (LENGTH(nsf) > 0 ? nsf : [null])
COLLECT AGGREGATE minPaper = MIN(p.paperid), minAwardId = MIN(award)

RETURN { minPaper, minAwardId }
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));
