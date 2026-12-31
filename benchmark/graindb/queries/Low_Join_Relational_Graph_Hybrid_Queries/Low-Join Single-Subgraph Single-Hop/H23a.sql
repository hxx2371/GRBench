SELECT 
    MIN(t.paperid) AS cited_paperid,
    MIN(lp.patent) AS minpatent
FROM
(
  SELECT DISTINCT 
      p.paperid
  FROM (p : Papers)-[pr :  Link_NSF]->(n : NSF_Metadata)
  WHERE p.paperid LIKE 'W120414%'
    AND p.citation_count <= 100
) t

LEFT JOIN link_patents lp
  ON t.paperid = lp.paperid;
