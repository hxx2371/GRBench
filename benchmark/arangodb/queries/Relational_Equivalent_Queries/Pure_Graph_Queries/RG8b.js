const cursor = db._query(`
LET g_ref = (
  // 第一层：起点 → v1
  FOR edge1 IN PaperReferences
    FILTER edge1._from == "Papers/W2055114513"
    LET v1 = DOCUMENT(edge1._to)
    FILTER v1 != null

  // 第二层：v1 → v2
  FOR edge2 IN PaperReferences
    FILTER edge2._from != null AND v1._id != null AND edge2._from == v1._id
    LET v2 = DOCUMENT(edge2._to)
    FILTER v2 != null

  // 第三层：v2 → ref
  FOR edge3 IN PaperReferences
    FILTER edge3._from != null AND v2._id != null AND edge3._from == v2._id
    LET ref = DOCUMENT(edge3._to)
    FILTER ref != null

    FILTER ref.citation_count != null AND ref.citation_count < 200

    RETURN {
      paperid: "W2055114513",
      ref_paperid: ref.paperid
    }
)

FOR r IN g_ref

  // ---------- ap（作者：INBOUND 展开）----------
  LET aps = (
    FOR edge IN Authors_Paper
      FILTER edge._to == CONCAT("Papers/", r.paperid)
      LET a = DOCUMENT(edge._from)
      FILTER a != null
      RETURN a.authorid
  )

  // ---------- nsf（OUTBOUND 展开）----------
  LET nsfs = (
    FOR edge IN link_newsfeed
      FILTER edge._from == CONCAT("Papers/", r.paperid)
      LET aff = DOCUMENT(edge._to)
      FILTER aff != null
      RETURN aff.newsfeed_id
  )

  // ---------- LEFT JOIN ----------
  FOR a IN (LENGTH(aps) > 0 ? aps : [null])
  FOR nsf IN (LENGTH(nsfs) > 0 ? nsfs : [null])

    COLLECT AGGREGATE
      minPaper = MIN(r.ref_paperid),
      minAuthor = MIN(a),
      minNSF = MIN(nsf)

RETURN {
  minPaper,
  minAuthor,
  minNSF
}
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));
