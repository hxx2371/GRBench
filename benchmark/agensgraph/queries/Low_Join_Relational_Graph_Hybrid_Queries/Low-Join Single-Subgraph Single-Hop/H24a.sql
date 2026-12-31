SELECT
    MIN(REPLACE((pn.paperid)::text, '"', ''))            AS cited_paperid,
    MIN(ln.laureate_id) AS minNobel
FROM
(
    MATCH (p:Papers)-[pr:Link_ClinicalTrials]->(n:clinicaltrials_metadata)
    WHERE p.paperid STARTS WITH 'W212604'
      AND p.citation_count <= 2000
    RETURN
        p.paperid AS paperid
) pn
LEFT 

JOIN link_nobellaureates ln
  ON REPLACE((pn.paperid)::text, '"', '') = ln.paperid;