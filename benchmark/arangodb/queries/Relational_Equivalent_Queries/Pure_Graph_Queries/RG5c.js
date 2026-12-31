const cursor = db._query(`
FOR inst IN Affiliations
  FILTER STARTS_WITH(inst.institutionid, "I280287")

  // 第1跳
  FOR r1 IN affl_assoc_affl
    FILTER r1.institution_id != null AND inst.institutionid != null AND r1.institution_id == inst.institutionid

    FOR m1 IN Affiliations
      FILTER m1.institutionid != null AND r1.associated_institution_id != null AND m1.institutionid == r1.associated_institution_id

      // 第2跳
      FOR r2 IN affl_assoc_affl
        FILTER r2.institution_id != null AND m1.institutionid != null AND r2.institution_id == m1.institutionid

        FOR m2 IN Affiliations
          FILTER m2.institutionid != null AND r2.associated_institution_id != null AND m2.institutionid == r2.associated_institution_id
          FILTER inst.h_index != null AND inst.h_index >= 200

          // 第3跳
          FOR r3 IN affl_assoc_affl
            FILTER r3.institution_id != null AND m2.institutionid != null AND r3.institution_id == m2.institutionid

            FOR m3 IN Affiliations
              FILTER m3.institutionid != null AND r3.associated_institution_id != null AND m3.institutionid == r3.associated_institution_id

              // 第4跳
              FOR r4 IN affl_assoc_affl
                FILTER r4.institution_id != null AND m3.institutionid != null AND r4.institution_id == m3.institutionid

                FOR assoc IN Affiliations
                  FILTER assoc.institutionid != null AND r4.associated_institution_id != null AND assoc.institutionid == r4.associated_institution_id

                  COLLECT AGGREGATE min_assoc = MIN(inst.institutionid)

RETURN min_assoc
`, {}, { profile: 2, cache: false });
while (cursor.hasNext()) {
  cursor.next();
}
print(JSON.stringify(cursor.getExtra(), null, 2));
