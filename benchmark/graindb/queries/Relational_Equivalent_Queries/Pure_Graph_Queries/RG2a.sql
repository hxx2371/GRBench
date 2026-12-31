SELECT
    MIN(p.paperid) AS cited_paperid
FROM Papers p
JOIN Link_NIH ln
    ON p.paperid = ln.paperid
JOIN NIH_Metadata n
    ON ln.award_id = n.award_id
WHERE p.paperid LIKE 'W10616%'
  AND p.citation_count <= 1000;
