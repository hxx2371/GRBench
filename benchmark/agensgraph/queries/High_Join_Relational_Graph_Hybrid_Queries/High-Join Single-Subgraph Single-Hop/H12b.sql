SELECT
    MIN(REPLACE((pn.paperid)::text, '"', ''))            AS cited_paperid,
    MIN(src_table.sourceid) AS minSource,
    MIN(h1.paperid) AS minh1paperid,
    MIN(lp.patent) AS minPatent

FROM
(
    MATCH (p:Papers)-[pr:Link_ClinicalTrials]->(n:clinicaltrials_metadata)
    WHERE p.paperid STARTS WITH 'W212604'
      AND p.citation_count <= 1000
    RETURN
        p.paperid AS paperid
) pn

LEFT 


JOIN papersources ps_table
  ON REPLACE((pn.paperid)::text, '"', '') = ps_table.paperid

LEFT 


JOIN sources src_table
  ON ps_table.sourceid = src_table.sourceid
LEFT 


JOIN hit_papers_level1 h1
  ON REPLACE((pn.paperid)::text, '"', '') = h1.paperid
LEFT 


JOIN link_patents lp
  ON REPLACE((pn.paperid)::text, '"', '') = lp.paperid;