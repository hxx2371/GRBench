INSERT INTO Papers
SELECT *
FROM grbench_update1_papers;

INSERT INTO PaperReferences
OVERRIDING SYSTEM VALUE
SELECT *
FROM grbench_update2_edges;

INSERT INTO Papers_to_Authors
OVERRIDING SYSTEM VALUE
SELECT *
FROM grbench_update1_papers_to_authors;

INSERT INTO contributed_from
OVERRIDING SYSTEM VALUE
SELECT *
FROM grbench_update3_contributed_from;

INSERT INTO PaperFields
OVERRIDING SYSTEM VALUE
SELECT *
FROM grbench_update3_paperfields;

INSERT INTO Link_NSF
OVERRIDING SYSTEM VALUE
SELECT *
FROM grbench_update3_link_nsf;

INSERT INTO Link_NIH
OVERRIDING SYSTEM VALUE
SELECT *
FROM grbench_update3_link_nih;

INSERT INTO Link_ClinicalTrials
OVERRIDING SYSTEM VALUE
SELECT *
FROM grbench_update3_link_clinicaltrials;

INSERT INTO link_newsfeed
OVERRIDING SYSTEM VALUE
SELECT *
FROM grbench_update3_link_newsfeed;

INSERT INTO link_twitter
OVERRIDING SYSTEM VALUE
SELECT *
FROM grbench_update3_link_twitter;
