import { createBrowserRouter } from 'react-router-dom'
import LoginPage from '@/modules/auth/LoginPage'
import LoadingPage from '@/modules/auth/LoadingPage'
import HomePage from '@/modules/home/HomePage'
import UserPage from '@/modules/system/user/UserPage'
import PermissionPage from '@/modules/system/permission/PermissionPage'
import ProgramPage from '@/modules/system/program/ProgramPage'
import YearRatingPage from '@/modules/humanResources/rating/YearRatingPage'
import EducationPage from '@/modules/category/education/EducationPage'
import StatePage from '@/modules/category/state/StatePage'
import NationPage from '@/modules/category/nation/NationPage'
import CertificatePage from '@/modules/category/certificates/CertificatePage'
import ComputerSkillPage from '@/modules/category/computerSkill/ComputerSkillPage'
import ForeignLanguagePage from '@/modules/category/foreignLanguage/ForeignLanguagePage'
import ReligionPage from '@/modules/category/religion/ReligionPage'
import ContractTypePage from '@/modules/category/contractType/ContractTypePage'
import PositionPage from '@/modules/category/position/PositionPage'
import DecidedPage from '@/modules/category/decided/DecidedPage'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AuthProvider } from './providers/AuthProvider'
import QualificationPage from '@/modules/category/qualification/QualificationPage'
import JobPage from '@/modules/category/job/JobPage'
import VacationPage from '@/modules/category/vacation/VacationPage'
import MonthHolidayPage from '@/modules/category/monthHoliday/MonthHolidayPage'
import RatingMonthPage from '@/modules/humanResources/ratingMonth/RatingMonthPage'
import RatingPage from '@/modules/category/rating/RatingPage'
import RatingMoneyPage from '@/modules/category/ratingMoney/RatingMoneyPage'
import CausesAccidentPage from '@/modules/category/causesAccident/CausesAccidentPage'
import StandardEvaluationPage from '@/modules/humanResources/rating/StandardEvaluationPage'
import EndYearRatingPage from '@/modules/humanResources/rating/endYearRating/EndYearRatingPage'
import ReasonDisciplinePage from '@/modules/humanResources/kyLuat/nguyenNhanKyLuat/ReasonDisciplinePage'
import PersonDisciplinePage from '@/modules/humanResources/kyLuat/bangThongKeKyLuat/PersonDisciplinePage'
import MonthlyUnauthorizedLeavePage from '@/modules/humanResources/kyLuat/monthlyUnauthorizedLeave/MonthlyUnauthorizedLeavePage'
import StatisticsRatingPage from '@/modules/humanResources/rating/statisticsRating/StatisticsRatingPage'
import DepartmentPage from '@/modules/humanResources/department/DepartmentPage'
import MedicalRegisterPage from '@/modules/humanResources/medicalRegister/MedicalRegisterPage'
import MedicalPlacePage from '@/modules/humanResources/medicalRegister/MedicalPlacePage'
import UpdateProfilePage from '@/modules/humanResources/personnel/updateProfile/UpdateProfilePage'
import RecruitmentPage from '@/modules/humanResources/personnel/recruitment/RecruitmentPage'

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/loading',
    element: <LoadingPage />,
  },
  {
    path: '/',
    element: (
      <AuthProvider>
        <ProtectedRoute>
          <HomePage />
        </ProtectedRoute>
      </AuthProvider>
    ),
    children: [
      {
        path: 'hethong/nguoidung',
        element: <UserPage />,
      },
      {
        path: 'hethong/chuongtrinh',
        element: <ProgramPage />,
      },
      {
        path: 'hethong/phanquyen',
        element: <PermissionPage />,
      },
      {
        path: 'nhansu/binhbau/dsbbnam',
        element: <YearRatingPage />,
      },
      {
        path: 'nhansu/binhbau',
        element: <div>Bình bầu Page</div>,
      },
      {
        path: 'nhansu/binhbau/binhbauthang',
        element: <RatingMonthPage />,
      },
      {
        path: 'nhansu/binhbau/danhgiatieuchuan',
        element: <StandardEvaluationPage />,
      },
      {
        path: 'nhansu/binhbau/binhbaucuoinam',
        element: <EndYearRatingPage />,
      },
      {
        path: 'nhansu/binhbau/thongkebinhbau',
        element: <StatisticsRatingPage />,
      },
      {
        path: 'danhmuc/hocvan',
        element: <EducationPage />,
      },
      {
        path: 'danhmuc/quocgia',
        element: <StatePage />,
      },
      {
        path: 'danhmuc/chungchi',
        element: <CertificatePage />,
      },
      {
        path: 'danhmuc/chungchitinhoc',
        element: <ComputerSkillPage />,
      },
      {
        path: 'danhmuc/ngonngu',
        element: <ForeignLanguagePage />,
      },
      {
        path: 'danhmuc/dantoc',
        element: <NationPage />,
      },
      {
        path: 'danhmuc/trinhdochuyenmon',
        element: <QualificationPage />,
      },
      {
        path: 'danhmuc/tongiao',
        element: <ReligionPage />,
      },
      {
        path: 'danhmuc/loaichucvu',
        element: <PositionPage />,
      },
      {
        path: 'danhmuc/loaihopdong',
        element: <ContractTypePage />,
      },
      {
        path: 'danhmuc/quyetdinh',
        element: <DecidedPage />,
      },
      {
        path: 'danhmuc/congviec',
        element: <JobPage />,
      },
      {
        path: 'danhmuc/loaiphep',
        element: <VacationPage />,
      },
      {
        path: 'danhmuc/ngaycongngayle',
        element: <MonthHolidayPage />,
      },
      {
        path: 'danhmuc/loaibinhbau',
        element: <RatingPage />,
      },
      {
        path: 'danhmuc/binhbauchucvu',
        element: <RatingMoneyPage />,
      },
      {
        path: 'danhmuc/loaitainanlaodong',
        element: <CausesAccidentPage />,
      },
      {
        path: 'nhansu/kyluatlaodong/nguyennhankyluat',
        element: <ReasonDisciplinePage />,
      },
      {
        path: 'nhansu/kyluatlaodong/bangthongkekyluat',
        element: <PersonDisciplinePage />,
      },
      {
        path: 'nhansu/kyluatlaodong/thongkenghioptheothang',
        element: <MonthlyUnauthorizedLeavePage />,
      },
      {
        path: 'nhansu/capnhatnhaxuong',
        element: <DepartmentPage />,
      },
      {
        path: 'nhansu/dangkykhamchuabenh',
        element: <MedicalRegisterPage />,
      },
      {
        path: 'nhansu/dangkykhamchuabenh/medical-place',
        element: <MedicalPlacePage />,
      },
      {
        path: 'nhansu/nhansu/capnhathsnhansu',
        element: <UpdateProfilePage />,
      },
      {
        path: 'nhansu/nhansu/tuyendung',
        element: <RecruitmentPage />,
      },
    ],
  },
  {
    path: '/unauthorized',
    element: <div>Access Denied</div>,
  },
])