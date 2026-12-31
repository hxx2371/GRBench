SELECT  MIN(inst0.institutionid)
  FROM (inst0:Affiliations)-[af1:affl_assoc_affl*3..3]->(inst3:Affiliations)
  WHERE inst0.institutionid LIKE 'I280287%'
  AND inst0.h_index  >= 150;
