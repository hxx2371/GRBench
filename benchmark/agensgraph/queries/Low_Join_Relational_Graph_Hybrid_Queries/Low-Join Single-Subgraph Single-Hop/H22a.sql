SELECT
    MIN(REPLACE((pn.paperid)::text, '"', ''))            AS cited_paperid,
    MIN(ln.laureate_id) AS minNobel
FROM
(
    MATCH (p:Papers)-[pr:Link_NIH]->(n:NIH_Metadata)
    WHERE p.paperid STARTS WITH 'W10616'
      AND p.citation_count <= 1000
    RETURN
        p.paperid AS paperid
) pn
LEFT 

JOIN link_nobellaureates ln
  ON REPLACE((pn.paperid)::text, '"', '') = ln.paperid;