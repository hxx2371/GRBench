MATCH (p:Papers)
MATCH (ln:link_nih)
MATCH (n:nih_metadata)
WHERE p.paperid STARTS WITH 'W10616' AND p.citation_count <= 1000 AND ln.paperid = p.paperid AND n.award_id = ln.award_id
RETURN MIN(p.paperid) AS cited_paperid;
