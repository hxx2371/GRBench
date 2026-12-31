SELECT
    MIN(REPLACE((p123.p3)::text, '"', '')),
    MIN(REPLACE((pf.fieldid)::text, '"', '')) AS fieldid

FROM
(
    MATCH (p1:Papers)-[r1:PaperReferences]->(p5:Papers)-[r2:PaperReferences]->(p6:Papers)-[r3:PaperReferences]->(p3:Papers)
    WHERE p1.paperid = 'W2122344208'
      AND p3.citation_count < 500
    RETURN
        p1.paperid AS p1,
        p3.paperid AS p3
) p123
LEFT 

JOIN
(
    MATCH (p2:Papers)-[ln:PaperFields]->(n:Fields)
    RETURN
        p2.paperid    AS paper_id,
        n.fieldid AS fieldid
) pf
ON REPLACE((p123.p3)::text, '"', '') = REPLACE((pf.paper_id)::text, '"', '');