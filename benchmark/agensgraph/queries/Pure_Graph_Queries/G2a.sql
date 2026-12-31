SELECT
     MIN(REPLACE((pn.paperid)::text, '"', '')) AS cited_paperid
FROM
(
    MATCH (p:Papers)-[pr:Link_NIH]->(n:NIH_Metadata)
    WHERE p.paperid STARTS WITH 'W10616'
      AND p.citation_count <= 1000
    RETURN
        p.paperid AS paperid

) pn;