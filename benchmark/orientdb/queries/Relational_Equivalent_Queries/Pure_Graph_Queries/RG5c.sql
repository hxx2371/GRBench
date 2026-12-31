SELECT
    $q0[0].v AS associated_institutionid
LET
    $q0 = (SELECT MIN(institutionid) AS v FROM Affiliations WHERE institutionid LIKE 'I280287%' AND h_index >= 200 AND institutionid IN (SELECT institution_id FROM affl_assoc_affl WHERE associated_institution_id IN (SELECT institutionid FROM Affiliations WHERE institutionid IN (SELECT institution_id FROM affl_assoc_affl WHERE associated_institution_id IN (SELECT institutionid FROM Affiliations WHERE institutionid IN (SELECT institution_id FROM affl_assoc_affl WHERE associated_institution_id IN (SELECT institutionid FROM Affiliations WHERE institutionid IN (SELECT institution_id FROM affl_assoc_affl WHERE associated_institution_id IN (SELECT institutionid FROM Affiliations )))))))));
