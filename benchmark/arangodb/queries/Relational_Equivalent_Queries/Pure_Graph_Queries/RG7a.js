const cursor = db._query(`
LET startDoc = DOCUMENT("Papers/W2122344208")
FILTER startDoc != null

FOR edge1 IN PaperReferences
    FILTER edge1._from != null AND startDoc._id != null AND edge1._from == startDoc._id
    LET v1 = DOCUMENT(edge1._to)
    FILTER v1 != null
    FILTER v1 != null
    FOR edge2 IN PaperReferences
      FILTER edge2._from != null AND v1._id != null AND edge2._from == v1._id
      LET v2 = DOCUMENT(edge2._to)
      FILTER v2 != null
      FILTER v2 != null
      FOR edge3 IN PaperReferences
        FILTER edge3._from != null AND v2._id != null AND edge3._from == v2._id
        LET ref = DOCUMENT(edge3._to)
        FILTER ref != null
        FILTER ref != null
        FILTER ref.citation_count != null AND ref.citation_count < 500

        LET pfs = (
          FOR edge IN PaperFields
      FILTER edge._from != null AND ref._id != null AND edge._from == ref._id
      LET f = DOCUMENT(edge._to)
      FILTER f != null
      FILTER f != null
          RETURN f.fieldid
        )
        FOR pf IN (LENGTH(pfs) > 0 ? pfs : [null])
          COLLECT AGGREGATE
            minRef = MIN(ref.paperid),
            fieldid = MIN(pf)

RETURN {
  minRef,
  fieldid
}
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));
