SELECT
    MIN(pn.paperid)            AS cited_paperid
FROM
GRAPH_TABLE(
    sciscinet_graph
    MATCH (p IS Papers)-[pr IS  Link_NIH]->(n IS NIH_Metadata)
     WHERE p.paperid LIKE 'W207970%'
      AND p.citation_count <=100
    COLUMNS (
        p.paperid AS paperid
    )
) pn;