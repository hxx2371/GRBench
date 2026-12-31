SELECT
    MIN(p.paperid) AS cited_paperid
FROM Papers p
JOIN Link_NSF ln
    ON p.paperid = ln.paperid
JOIN NSF_Metadata n
    ON ln.award_id = n.award_id
WHERE p.paperid LIKE 'W120414%'
  AND p.citation_count <= 100;
