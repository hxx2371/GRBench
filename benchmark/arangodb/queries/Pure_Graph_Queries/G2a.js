const cursor = db._query(`
LET g_ref = (
  FOR p IN Papers
    FILTER STARTS_WITH(p.paperid, "W10616") 
      AND p.citation_count != null AND p.citation_count <= 1000

    FOR n IN 1..1 OUTBOUND p Link_NIH
      RETURN { paperid: p.paperid }
)

FOR r IN g_ref
  COLLECT AGGREGATE cited_paperid = MIN(r.paperid)

RETURN cited_paperid
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));
