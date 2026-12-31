DELETE FROM PaperReferences
WHERE citing_paperid IN (SELECT paperid FROM grbench_update1_papers)
   OR cited_paperid IN (SELECT paperid FROM grbench_update1_papers);
