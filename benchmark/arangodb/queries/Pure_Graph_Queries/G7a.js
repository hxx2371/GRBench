const cursor = db._query(`
LET startDoc = DOCUMENT("Papers/W2122344208")

FOR v1 IN 1..1 OUTBOUND startDoc PaperReferences
    FOR v2 IN 1..1 OUTBOUND v1 PaperReferences
      FOR ref IN 1..1 OUTBOUND v2 PaperReferences
        FILTER ref.citation_count != null AND ref.citation_count < 500

        LET pfs = (
          FOR f IN 1..1 OUTBOUND ref PaperFields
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
