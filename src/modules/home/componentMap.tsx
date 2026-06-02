import React, { Suspense, lazy } from 'react'

// Lazy load all components - chỉ load khi cần thiết
const UserPage = lazy(() => import('@/modules/system/user/UserPage'))
const PermissionPage = lazy(() => import('@/modules/system/permission/PermissionPage'))
const ProgramPage = lazy(() => import('@/modules/system/program/ProgramPage'))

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
const ExcelConfigPage = lazy(() => import('@/modules/CONGDOAN/excelConfig/ExcelConfigPage'))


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
  //Cấu hình xuất Excel
  'TK-CHXL': withSuspense(ExcelConfigPage),
  //Audit Log
  'HT-LOG': withSuspense(AuditLogPage),
  'HT-VERSION': withSuspense(VersionManagementPage),
  //Báo cáo / Thống kê

}

