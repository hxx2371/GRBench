const cursor = db._query(`
FOR p IN Papers
  FILTER STARTS_WITH(p.paperid, "W250752")
    AND p.citation_count != null AND p.citation_count <= 150
  FOR n IN 1..1 OUTBOUND p Link_NIH
  LET nsf = (
    FOR n2 IN 1..1 OUTBOUND p Link_NSF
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
