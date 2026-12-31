const cursor = db._query(`
FOR startDoc IN Papers
  FILTER STARTS_WITH(startDoc.paperid, "W120414")
  FILTER startDoc.citation_count != null AND startDoc.citation_count <= 50

  FOR edge1 IN PaperReferences
    FILTER edge1._from != null AND startDoc._id != null AND edge1._from == startDoc._id
    LET ref = DOCUMENT(edge1._to)
    FILTER ref != null
    FILTER ref != null
    LET nsfs = (
      FOR edge2 IN Link_NSF
      FILTER edge2._from != null AND startDoc._id != null AND edge2._from == startDoc._id
      LET n = DOCUMENT(edge2._to)
      FILTER n != null
      FILTER n != null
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
