const cursor = db._query(`
FOR p IN Papers
  FILTER STARTS_WITH(p.paperid, "W120414") 
    AND p.citation_count != null AND p.citation_count <= 100

  FOR n IN 1..1 OUTBOUND p Link_NSF

  COLLECT AGGREGATE cited_paperid = MIN(p.paperid)

RETURN cited_paperid
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));
