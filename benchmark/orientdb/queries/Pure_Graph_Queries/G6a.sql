SELECT
    $q0[0].v AS cited_paperid
LET
    $q0 = (SELECT MIN(paperid) AS v
FROM (
    MATCH {class:Papers, as:p, where:(paperid LIKE 'W120414%' AND citation_count <= 100)}.out('Link_NSF'){class:NSF_Metadata, as:n} RETURN p.paperid AS paperid
));
