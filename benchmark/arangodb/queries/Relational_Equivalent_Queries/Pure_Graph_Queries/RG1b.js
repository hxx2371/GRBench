const cursor = db._query(`
FOR inst0 IN Affiliations
  FILTER STARTS_WITH(inst0.institutionid, "I280287")

  // 第1跳
  FOR af1 IN affl_assoc_affl
    FILTER af1.institution_id != null AND inst0.institutionid != null AND af1.institution_id == inst0.institutionid

    FOR inst1 IN Affiliations
      FILTER inst1.institutionid != null AND af1.associated_institution_id != null AND inst1.institutionid == af1.associated_institution_id

      // 第2跳
      FOR af2 IN affl_assoc_affl
        FILTER af2.institution_id != null AND inst1.institutionid != null AND af2.institution_id == inst1.institutionid

        FOR inst2 IN Affiliations
          FILTER inst2.institutionid != null AND af2.associated_institution_id != null AND inst2.institutionid == af2.associated_institution_id
          FILTER inst0.h_index != null AND inst0.h_index >= 150

          // 第3跳
          FOR af3 IN affl_assoc_affl
            FILTER af3.institution_id != null AND inst2.institutionid != null AND af3.institution_id == inst2.institutionid

            FOR inst3 IN Affiliations
              FILTER inst3.institutionid != null AND af3.associated_institution_id != null AND inst3.institutionid == af3.associated_institution_id

              COLLECT AGGREGATE min_inst = MIN(inst0.institutionid)

RETURN min_inst
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));
