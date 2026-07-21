// Body-measurement fields shared by the customer detail screen and the add-measurement
// modal. Keys match the backend `customer_health_profiles` columns exactly.
export const MEASUREMENT_FIELDS = [
  { key: 'weight', ar: 'الوزن (كجم)', en: 'Weight (kg)' },
  { key: 'height', ar: 'الطول (سم)', en: 'Height (cm)' },
  { key: 'chest_circumference', ar: 'محيط الصدر', en: 'Chest' },
  { key: 'waistline', ar: 'محيط الخصر', en: 'Waist' },
  { key: 'abdominal_circumference', ar: 'محيط البطن', en: 'Abdomen' },
  { key: 'hip_or_pelvis_circumference', ar: 'محيط الحوض', en: 'Hip / Pelvis' },
  { key: 'right_arm_circumference', ar: 'الذراع اليمنى', en: 'Right arm' },
  { key: 'left_arm_circumference', ar: 'الذراع اليسرى', en: 'Left arm' },
  { key: 'right_thigh_circumference', ar: 'الفخذ الأيمن', en: 'Right thigh' },
  { key: 'left_thigh_circumference', ar: 'الفخذ الأيسر', en: 'Left thigh' },
];
