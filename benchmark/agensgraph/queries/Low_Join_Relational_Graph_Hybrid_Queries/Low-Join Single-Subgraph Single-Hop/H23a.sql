SELECT
    MIN(REPLACE((pn.paperid)::text, '"', ''))            AS cited_paperid,
    MIN(lp.patent) AS minpatent
FROM
(
    MATCH (p:Papers)-[pr:Link_NSF]->(n:NSF_Metadata)
    WHERE p.paperid STARTS WITH 'W120414'
      AND p.citation_count <= 100
    RETURN
        p.paperid AS paperid
) pn
LEFT 

JOIN link_patents lp
  ON REPLACE((pn.paperid)::text, '"', '') = lp.paperid;