SELECT 
    MIN(t.p3),
    MIN(pf.fieldid) AS fieldid
FROM
(
  SELECT DISTINCT 
      p1.paperid AS p1,
      p3.paperid AS p3
  FROM (p1:Papers)-[r1:PaperReferences*3..3]->(p3:Papers)
  WHERE p1.paperid = 'W2122344208'
    AND p3.citation_count < 200
) t

LEFT JOIN
(
  SELECT DISTINCT 
      p.paperid,
      n.fieldid
  FROM (p:Papers)-[pf:PaperFields]->(n:Fields)
  
) pf
ON t.p3 = pf.paperid;
