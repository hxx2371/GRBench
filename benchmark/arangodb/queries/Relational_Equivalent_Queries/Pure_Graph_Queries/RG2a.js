const cursor = db._query(`
FOR p IN Papers
  FILTER STARTS_WITH(p.paperid, "W10616")
  FILTER p.citation_count != null AND p.citation_count <= 1000

  FOR lnih IN Link_NIH
    FILTER lnih.paperid != null AND p.paperid != null AND lnih.paperid == p.paperid

    FOR nm IN NIH_Metadata
      FILTER nm.award_id != null AND lnih.award_id != null AND nm.award_id == lnih.award_id
      COLLECT AGGREGATE min_paper = MIN(p.paperid)

RETURN min_paper
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));
