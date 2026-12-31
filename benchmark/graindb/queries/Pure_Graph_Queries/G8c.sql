SELECT 
    MIN(t.p3),
    MIN(t1.author),
    MIN(t2.newsfeed)
FROM
(
  SELECT DISTINCT 
      p.paperid AS p1,
      ref.paperid AS p3
  FROM (p:Papers)-[r1:PaperReferences*3..3]->(ref:Papers)
  WHERE p.paperid = 'W2055114513'
    AND ref.citation_count < 150
) t

LEFT JOIN
(
  SELECT DISTINCT 
      p.paperid,
      a.authorid AS author
  FROM (p:Papers)-[pa:Papers_to_Authors]->(a:Authors_Gender)
   
) t1
ON t.p1 = t1.paperid

LEFT JOIN
(
  SELECT DISTINCT 
      p.paperid,
      n.newsfeed_id AS newsfeed
  FROM (p:Papers)-[nf:link_newsfeed]->(n:Newsfeed_Metadata)
   
) t2
ON t.p1 = t2.paperid;
