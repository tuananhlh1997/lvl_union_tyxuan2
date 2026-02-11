// Map menu_ID to sessionStorage keys that need to be cleared
const sessionStorageKeyMap: Record<string, string[]> = {
  // --- HR System ---
  'HT-ND': ['user_searchText', 'user_'],
  'HT-CT': ['program_searchText', 'program_'],
  'HT-PQ': ['permission_searchText', 'permission_'],
  'NS-BB-DSBBNAM': ['yearRating_searchText', 'yearRating_'],
  'NS-BB-BBT': ['ratingMonth_searchText', 'ratingMonth_'],
  'NS-BB-DGTC': ['standardEvaluation_searchText', 'standardEvaluation_'],
  'NS-BB-BBCN': ['endYearRating_searchText', 'endYearRating_'],
  'NS-BB-TKBB': ['statisticsRating_searchText', 'statisticsRating_'],
  'DM-HV': ['education_searchText', 'education_'],
  'DM-QG': ['state_searchText', 'state_'],
  'DM-CC': ['certificate_searchText', 'certificate_'],
  'DM-CCTH': ['computerSkill_searchText', 'computerSkill_'],
  'DM-NN': ['foreignLanguage_searchText', 'foreignLanguage_'],
  'DM-DT': ['nation_searchText', 'nation_'],
  'DM-TDCM': ['qualification_searchText', 'qualification_'],
  'DM-TG': ['religion_searchText', 'religion_'],
  'DM-LCV': ['position_searchText', 'position_'],
  'DM-LHD': ['contractType_searchText', 'contractType_'],
  'DM-QD': ['decided_searchText', 'decided_'],
  'DM-CV': ['job_searchText', 'job_'],
  'DM-LP': ['vacation_searchText', 'vacation_'],
  'DM-NCNL': ['monthHoliday_searchText', 'monthHoliday_'],
  'DM-LBB': ['rating_searchText', 'rating_'],
  'DM-BBCV': ['ratingMoney_searchText', 'ratingMoney_'],
  'DM-LTNLD': ['causesAccident_searchText', 'causesAccident_'],
  'NS-KL-NNKL': ['reasonDiscipline_searchText', 'reasonDiscipline_'],
  'NS-KLLD-BTKKL': ['personDiscipline_searchText', 'personDiscipline_'],
  'NS-KLLD-NNKL': ['reasonDiscipline_searchText', 'reasonDiscipline_'],
  'NS-KL-TKNPTT': ['monthlyUnauthorizedLeave_searchText', 'monthlyUnauthorizedLeave_'],
  'NS-CNNX': ['department_searchText', 'department_'],
  'NS-DKKCB': ['medicalRegister_searchText', 'medicalRegister_'],
  'NS-DKKCB-MP': ['medicalPlace_searchText', 'medicalPlace_'],
  'NS-NS-CNHSNS': ['updateProfile_searchText', 'updateProfile_'],
  'NS-NS-TD': ['recruitment_searchText', 'recruitment_'],

  // --- CONG DOAN System ---
  'CN-CNHS': ['doanvien_searchText', 'doanvien_'],
  'CD-CMLDV': ['unionSituation_', 'unionGoldHeartFund_'],
  'CN-CDVHG': ['unionChildWellStudying_searchText', 'unionChildWellStudying_'],
  'CN-CLDV': ['unionCare_searchText', 'unionCare_', 'unionSituation_', 'unionGoldHeartFund_'],
  'CN-HTTT': ['unionMidAutumnSupport_searchText', 'unionMidAutumnSupport_'],
  'CN-KLDV': ['unionDiscipline_searchText', 'unionDiscipline_'],
  'CN-KNDV': ['enrollment_searchText', 'enrollment_'],
  'CN-KT': ['unionReward_searchText', 'unionReward_'],
  'CN-LDSDP': ['unionMoney_searchText', 'unionMoney_'],
  'TK-BCHDCD': ['unionActivities_searchText', 'unionActivities_', 'unionActivities_year'],
  'TK-BCHTNK': ['unionLeaders_searchText', 'unionLeaders_'],
  'TK-DSDV': ['unionList_searchText', 'unionList_'],
  'TK-MQHHNCC': ['unionRelationship_searchText', 'unionRelationship_'],
  'BC-CD': ['unionReport_searchText', 'unionReport_'],
  // Báo cáo / Thống kê
  'BC-TKTS-TCCND6T': ['childSupport_searchText', 'childSupport_'],
}

export const clearSessionStorageForPage = (menuId: string) => {
  const keys = sessionStorageKeyMap[menuId]
  if (!keys) return

  // Clear all keys that match the patterns
  keys.forEach(keyPattern => {
    if (keyPattern.endsWith('_')) {
      // Clear all keys that start with this prefix from both storage types
      Object.keys(sessionStorage).forEach(key => {
        if (key.startsWith(keyPattern)) {
          sessionStorage.removeItem(key)
        }
      })
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith(keyPattern)) {
          localStorage.removeItem(key)
        }
      })
    } else {
      // Clear exact key
      sessionStorage.removeItem(keyPattern)
    }
  })
}

// Only clear search text, not all session storage
export const clearSearchTextForPage = (menuId: string) => {
  const keys = sessionStorageKeyMap[menuId]
  if (!keys) return

  keys.forEach(keyPattern => {
    if (keyPattern.endsWith('_searchText')) {
      localStorage.removeItem(keyPattern)
    }
  })
}

export const clearAllPageSessionStorage = () => {
  // Clear all keys from all pages
  Object.values(sessionStorageKeyMap).forEach(keys => {
    keys.forEach(keyPattern => {
      if (keyPattern.endsWith('_')) {
        // Clear all keys that start with this prefix from both storage types
        Object.keys(sessionStorage).forEach(key => {
          if (key.startsWith(keyPattern)) {
            sessionStorage.removeItem(key)
          }
        })
        Object.keys(localStorage).forEach(key => {
          if (key.startsWith(keyPattern)) {
            localStorage.removeItem(key)
          }
        })
      } else {
        // Clear exact key from both storage types
        sessionStorage.removeItem(keyPattern)
        localStorage.removeItem(keyPattern)
      }
    })
  })
}
