SELECT 
    MIN(t.paperid) AS cited_paperid,
    MIN(ln.laureate_id) AS minNobel
FROM
(
  SELECT DISTINCT 
      p.paperid
  FROM (p : Papers)-[pr : Link_ClinicalTrials]->(n : clinicaltrials_metadata)
  WHERE p.paperid LIKE 'W212604%'
    AND p.citation_count <= 1000
) t

LEFT JOIN link_nobellaureates ln
  ON t.paperid = ln.paperid;
