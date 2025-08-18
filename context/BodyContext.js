
import { createContext, useContext, useState, } from "react"




const translations = {
  en: {
    body_measurements: "Body Measurements",
    right_arm: "Right Arm",
    left_arm: "Left Arm",
    chest: "Chest",
    waist: "Waist",
    belly: "Belly",
    hips: "Hips",
    left_thigh: "Left Thigh",
    right_thigh: "Right Thigh",
    save_measurements: "Save Measurements",
    enter_measurement: "Enter measurement (cm)",
    cancel: "Cancel",
    save: "Save",
    recorded_measurements: "Recorded Measurements",
  },
  ar: {
    body_measurements: "قياسات الجسم",
    right_arm: "محيط الذراع اليمين",
    left_arm: "محيط الذراع اليسار",
    chest: "محيط الصدر",
    waist: "محيط الخصر",
    belly: "محيط البطن",
    hips: "محيط الورك أو الحوض",
    left_thigh: "محيط الفخذ اليسار",
    right_thigh: "محيط الفخذ اليمين",
    save_measurements: "حفظ القياسات",
    enter_measurement: "أدخل القياس (سم)",
    cancel: "إلغاء",
    save: "حفظ",
    recorded_measurements: "القياسات المسجلة",
  },
}

const LanguageContext = createContext(undefined)

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}


export const LanguageProvider= ({ children }) => {
  const [language, setLanguage] = useState<Language>("en")

  const t = (key) => {
    return translations[language][key] || key
  }

  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>
}

export { LanguageContext }
