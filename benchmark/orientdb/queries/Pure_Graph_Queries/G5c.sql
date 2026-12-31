SELECT
    $q0[0].v AS associated_institutionid
LET
    $q0 = (SELECT MIN(associated_institutionid) AS v
FROM (
    MATCH {class:Affiliations, as:inst, where:(institutionid LIKE 'I280287%' AND h_index >= 200)}.out('affl_assoc_affl'){class:Affiliations, as:m1}.out('affl_assoc_affl'){class:Affiliations, as:m2}.out('affl_assoc_affl'){class:Affiliations, as:m3}.out('affl_assoc_affl'){class:Affiliations, as:assoc} RETURN inst.institutionid AS associated_institutionid
));
