const cursor = db._query(`
LET start = DOCUMENT("Papers/W2988480377")
FILTER start != null

// 原 OUTBOUND start PaperReferences 等价展开
LET g_ref = (
  FOR edge IN PaperReferences
    FILTER edge._from != null AND start._id != null AND edge._from == start._id       // OUTBOUND = 边的_from 是起点
    LET ref = DOCUMENT(edge._to)
    FILTER ref != null         // 终点就是 ref 文档
    FILTER ref.citation_count != null AND ref.citation_count < 150
    RETURN {
      p1: start.paperid,
      p3: ref.paperid
    }
)

FOR r IN g_ref

  // 原 OUTBOUND CONCAT("Papers/", r.p1) link_newsfeed 等价展开
  LET nfs = (
    FOR edge IN link_newsfeed
      FILTER edge._from == CONCAT("Papers/", r.p1)
      LET n = DOCUMENT(edge._to)
      FILTER n != null
      RETURN n.newsfeed_id
  )

  // 原 link_nobellaureates 直接过滤（无遍历）
  LET lns = (
    FOR l IN link_nobellaureates
      FILTER l.paperid != null AND r.p1 != null AND l.paperid == r.p1
      RETURN l.laureate_id
  )

  FOR nf IN (LENGTH(nfs) > 0 ? nfs : [null])
  FOR ln IN (LENGTH(lns) > 0 ? lns : [null])
    COLLECT AGGREGATE
    minPaper = MIN(r.p3),
    minNewsfeed = MIN(nf),
    minNobel = MIN(ln)

RETURN {
  minPaper,
  newsfeed: minNewsfeed,
  minNobel
}
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));
