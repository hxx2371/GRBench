DELETE FROM Papers_to_Authors
WHERE authorid IN (SELECT authorid FROM grbench_update4_authors_gender);