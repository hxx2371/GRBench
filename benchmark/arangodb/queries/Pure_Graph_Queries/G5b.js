const cursor = db._query(`
FOR inst0 IN Affiliations
  FILTER STARTS_WITH(inst0.institutionid, "I280287")

  FOR inst1 IN 1..1 OUTBOUND inst0 affl_assoc_affl
    FOR inst2 IN 1..1 OUTBOUND inst1 affl_assoc_affl
       FILTER inst0.h_index != null AND inst0.h_index >= 150
      FOR inst3 IN 1..1 OUTBOUND inst2 affl_assoc_affl
         FOR inst4 IN 1..1 OUTBOUND inst3 affl_assoc_affl

  COLLECT AGGREGATE minInst = MIN(inst0.institutionid)

RETURN minInst
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));
