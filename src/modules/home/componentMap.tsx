import React, { Suspense, lazy } from 'react'

// Lazy load all components - chỉ load khi cần thiết
const UserPage = lazy(() => import('@/modules/system/user/UserPage'))
const PermissionPage = lazy(() => import('@/modules/system/permission/PermissionPage'))
const ProgramPage = lazy(() => import('@/modules/system/program/ProgramPage'))
const YearRatingPage = lazy(() => import('@/modules/humanResources/rating/YearRatingPage'))
const EducationPage = lazy(() => import('@/modules/category/education/EducationPage'))
const StatePage = lazy(() => import('@/modules/category/state/StatePage'))
const NationPage = lazy(() => import('@/modules/category/nation/NationPage'))
const CertificatePage = lazy(() => import('@/modules/category/certificates/CertificatePage'))
const ComputerSkillPage = lazy(() => import('@/modules/category/computerSkill/ComputerSkillPage'))
const ForeignLanguagePage = lazy(() => import('@/modules/category/foreignLanguage/ForeignLanguagePage'))
const ReligionPage = lazy(() => import('@/modules/category/religion/ReligionPage'))
const ContractTypePage = lazy(() => import('@/modules/category/contractType/ContractTypePage'))
const PositionPage = lazy(() => import('@/modules/category/position/PositionPage'))
const DecidedPage = lazy(() => import('@/modules/category/decided/DecidedPage'))
const QualificationPage = lazy(() => import('@/modules/category/qualification/QualificationPage'))
const JobPage = lazy(() => import('@/modules/category/job/JobPage'))
const VacationPage = lazy(() => import('@/modules/category/vacation/VacationPage'))
const MonthHolidayPage = lazy(() => import('@/modules/category/monthHoliday/MonthHolidayPage'))
const RatingMonthPage = lazy(() => import('@/modules/humanResources/ratingMonth/RatingMonthPage'))
const RatingPage = lazy(() => import('@/modules/category/rating/RatingPage'))
const RatingMoneyPage = lazy(() => import('@/modules/category/ratingMoney/RatingMoneyPage'))
const CausesAccidentPage = lazy(() => import('@/modules/category/causesAccident/CausesAccidentPage'))
const StandardEvaluationPage = lazy(() => import('@/modules/humanResources/rating/StandardEvaluationPage'))
const EndYearRatingPage = lazy(() => import('@/modules/humanResources/rating/endYearRating/EndYearRatingPage'))
const ReasonDisciplinePage = lazy(() => import('@/modules/humanResources/kyLuat/nguyenNhanKyLuat/ReasonDisciplinePage'))
const PersonDisciplinePage = lazy(() => import('@/modules/humanResources/kyLuat/bangThongKeKyLuat/PersonDisciplinePage'))
const MonthlyUnauthorizedLeavePage = lazy(() => import('@/modules/humanResources/kyLuat/monthlyUnauthorizedLeave/MonthlyUnauthorizedLeavePage'))
const StatisticsRatingPage = lazy(() => import('@/modules/humanResources/rating/statisticsRating/StatisticsRatingPage'))
const DepartmentPage = lazy(() => import('@/modules/humanResources/department/DepartmentPage'))
const MedicalRegisterPage = lazy(() => import('@/modules/humanResources/medicalRegister/MedicalRegisterPage'))
const MedicalPlacePage = lazy(() => import('@/modules/humanResources/medicalRegister/MedicalPlacePage'))
const UpdateProfilePage = lazy(() => import('@/modules/humanResources/personnel/updateProfile/UpdateProfilePage'))
const RecruitmentPage = lazy(() => import('@/modules/humanResources/personnel/recruitment/RecruitmentPage'))
const BlacklistPage = lazy(() => import('@/modules/humanResources/personnel/blacklist/BlacklistPage'))
const UnionMemberListPage = lazy(() => import('@/modules/CONGDOAN/unionMember/UnionMemberListPage'))
const UnionMoneyListPage = lazy(() => import('@/modules/CONGDOAN/unionMoney/UnionMoneyListPage'))
const UnionDisciplineListPage = lazy(() => import('@/modules/CONGDOAN/unionDiscipline/UnionDisciplineListPage'))
const UnionCareListPage = lazy(() => import('@/modules/CONGDOAN/unionCare/UnionCareListPage'))
const UnionChildWellStudyingTab = lazy(() => import('@/modules/CONGDOAN/unionChildWellStudying/UnionChildWellStudyingTab'))
const UnionMidAutumnSupportTab = lazy(() => import('@/modules/CONGDOAN/unionMidAutumnSupport/UnionMidAutumnSupportTab'))
const UnionRewardTab = lazy(() => import('@/modules/CONGDOAN/unionReward/UnionRewardTab'))
const UnionRelationshipPage = lazy(() => import('@/modules/CONGDOAN/unionRelationship/UnionRelationshipPage'))
const UnionListTab = lazy(() => import('@/modules/CONGDOAN/unionList/UnionListTab'))
const UnionLeadersTab = lazy(() => import('@/modules/CONGDOAN/unionLeaders/UnionLeadersTab'))
const EnrollmentPage = lazy(() => import('@/modules/CONGDOAN/enrollment/EnrollmentPage'))
const UnionActivitiesPage = lazy(() => import('@/modules/CONGDOAN/unionActivities/UnionActivitiesPage'))
const AuditLogPage = lazy(() => import('@/modules/system/auditLog/AuditLogPage'))
const VersionManagementPage = lazy(() => import('@/modules/system/version/VersionManagementPage'))
const ChildSupportUnder6Page = lazy(() => import('@/modules/humanResources/datareport/childSupportUnder6/ChildSupportUnder6Page'))
const CommissionMoneyPage = lazy(() => import('@/modules/humanResources/personnel/commissionMoney/CommissionMoneyPage'))
const LaborReferralPage = lazy(() => import('@/modules/humanResources/personnel/laborReferral/LaborReferralPage'))
const DirectIndirectStatisticsPage = lazy(() => import('@/modules/humanResources/datareport/directIndirectStatistics/DirectIndirectStatisticsPage'))
const SalaryStatisticsPage = lazy(() => import('@/modules/humanResources/personnel/salaryStatisticsCBCNV/SalaryStatisticsPage'))
const MagneticCardRequestPage = lazy(() => import('@/modules/humanResources/magneticCardRequest/MagneticCardRequestPage'))
const PersonnelRequestStatisticsPage = lazy(() => import('@/modules/humanResources/personnel/personnelRequestStatistics/PersonnelRequestStatisticsPage'))
const TaxRegistrationBankCardPage = lazy(() => import('@/modules/humanResources/personnel/taxRegistrationBankCard/TaxRegistrationBankCardPage'))
const UpdateTaxBankNumberPage = lazy(() => import('@/modules/humanResources/personnel/updateTaxBankNumber/UpdateTaxBankNumberPage'))

// Loading component cho Suspense
const LoadingFallback = () => (
  <div className="flex items-center justify-center h-full">
    <div className="flex flex-col items-center gap-3">
      <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      <span className="text-sm text-gray-500">Đang tải...</span>
    </div>
  </div>
)

// HOC để wrap component với Suspense
const withSuspense = (Component: React.LazyExoticComponent<React.ComponentType<any>>) => {
  return function SuspenseWrapper(props: any) {
    return (
      <Suspense fallback={<LoadingFallback />}>
        <Component {...props} />
      </Suspense>
    )
  }
}

export const componentMap: Record<string, React.ComponentType> = {
  'HT-ND': withSuspense(UserPage),
  'HT-CT': withSuspense(ProgramPage),
  'HT-PQ': withSuspense(PermissionPage),
  'NS-BB-DSBB': withSuspense(YearRatingPage),
  'NS-BB-DSBBNAM': withSuspense(YearRatingPage),
  'NS-BB-BBT': withSuspense(RatingMonthPage),
  'NS-BB-DGTC': withSuspense(StandardEvaluationPage),
  'NS-BB-BBCN': withSuspense(EndYearRatingPage),
  'NS-BB-TKBB': withSuspense(StatisticsRatingPage),
  'DM-HV': withSuspense(EducationPage),
  'DM-QG': withSuspense(StatePage),
  'DM-CC': withSuspense(CertificatePage),
  'DM-CCTH': withSuspense(ComputerSkillPage),
  'DM-NN': withSuspense(ForeignLanguagePage),
  'DM-DT': withSuspense(NationPage),
  'DM-TDCM': withSuspense(QualificationPage),
  'DM-TG': withSuspense(ReligionPage),
  'DM-LCV': withSuspense(PositionPage),
  'DM-CVU': withSuspense(PositionPage),
  'DM-LHD': withSuspense(ContractTypePage),
  'DM-QD': withSuspense(DecidedPage),
  'DM-CV': withSuspense(JobPage),
  'DM-LP': withSuspense(VacationPage),
  'DM-NCNL': withSuspense(MonthHolidayPage),
  'DM-LBB': withSuspense(RatingPage),
  'DM-BBCVU': withSuspense(RatingMoneyPage),
  'DM-LTNLD': withSuspense(CausesAccidentPage),
  'DM-TNLD': withSuspense(CausesAccidentPage),
  'NS-KL-NNKL': withSuspense(ReasonDisciplinePage),
  'NS-KLLD-NNKL': withSuspense(ReasonDisciplinePage), // Added missing mapping
  'NS-KL-BTKKL': withSuspense(PersonDisciplinePage),
  'NS-KLLD-BTKKL': withSuspense(PersonDisciplinePage),
  'NS-KL-TKNPTT': withSuspense(MonthlyUnauthorizedLeavePage),
  'NS-CNNX': withSuspense(DepartmentPage),
  'NS-DKKCB': withSuspense(MedicalRegisterPage),
  'NS-DKKCB-MP': withSuspense(MedicalPlacePage),
  'NS-NS-CNHSNS': withSuspense(UpdateProfilePage),
  'NS-NS-TD': withSuspense(RecruitmentPage),
  'NS-NS-DSD': withSuspense(BlacklistPage),
  //Chức năng công đoàn
  'CN-CNHS': withSuspense(UnionMemberListPage),
  'CN-LDSDP': withSuspense(UnionMoneyListPage),
  'CN-KLDV': withSuspense(UnionDisciplineListPage),
  'CN-CLDV': withSuspense(UnionCareListPage),
  'CN-CDVHG': withSuspense(UnionChildWellStudyingTab),
  'CN-HTTT': withSuspense(UnionMidAutumnSupportTab),
  'CN-KT': withSuspense(UnionRewardTab),
  'CN-KNDV': withSuspense(EnrollmentPage),

  'TK-MQHHNCC': withSuspense(UnionRelationshipPage),
  'TK-DSDV': withSuspense(UnionListTab),
  'TK-BCHTNK': withSuspense(UnionLeadersTab),

  'TK-BCHDCD': withSuspense(UnionActivitiesPage),
  //Audit Log
  'HT-LOG': withSuspense(AuditLogPage),
  'HT-VERSION': withSuspense(VersionManagementPage),
  //Báo cáo / Thống kê
  'BC-TKTS-TCCND6T': withSuspense(ChildSupportUnder6Page),
  'NS-NS-THH': withSuspense(CommissionMoneyPage),
  'NS-NS-TKLDGT': withSuspense(LaborReferralPage),
  'BC-TKTTGT': withSuspense(DirectIndirectStatisticsPage),
  'NS-NS-TKLCBCNV': withSuspense(SalaryStatisticsPage),
  'NS-DNLLTT': withSuspense(MagneticCardRequestPage),
  'NS-NS-TKDNPSNS': withSuspense(PersonnelRequestStatisticsPage),
  'NS-NS-PDKTSTK': withSuspense(TaxRegistrationBankCardPage),
  'NS-NS-CNMSTSTK': withSuspense(UpdateTaxBankNumberPage),
}

