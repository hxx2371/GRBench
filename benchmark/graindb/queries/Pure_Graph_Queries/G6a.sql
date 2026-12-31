  SELECT MIN(p.paperid)
  FROM (p:Papers)-[pr:Link_NSF]->(n:NSF_Metadata)
  WHERE p.paperid LIKE 'W120414%'
  AND p.citation_count <= 100;
