  SELECT MIN(p.paperid)
  FROM (p:Papers)-[pr:Link_NIH]->(n:NIH_Metadata)
  WHERE p.paperid LIKE 'W10616%'
  AND p.citation_count <= 1000;
