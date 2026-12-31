const cursor = db._query(`
FOR startDoc IN Papers
  FILTER STARTS_WITH(startDoc.paperid, "W120414")
  FILTER startDoc.citation_count != null AND startDoc.citation_count <= 50

  FOR ref IN 1..1 OUTBOUND startDoc PaperReferences
    LET nsfs = (
      FOR n IN 1..1 OUTBOUND startDoc Link_NSF
      RETURN n.award_id
    )
    FOR nsf IN (LENGTH(nsfs) > 0 ? nsfs : [null])
      COLLECT AGGREGATE
        
        minRef = MIN(ref.paperid),
        minNSF = MIN(nsf)

RETURN {
  
  minRef,
  minNSF
}
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));
