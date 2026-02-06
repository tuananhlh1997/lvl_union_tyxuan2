import { useNavigate } from 'react-router-dom'
import { ArrowLeft, AlertTriangle, ServerCrash, Ban, Lock } from 'lucide-react'

interface ErrorPageProps {
  code: 400 | 401 | 403 | 404 | 500 | 502 | 503
}

const errorConfig = {
  400: {
    title: 'Yêu cầu không hợp lệ',
    message: 'Yêu cầu của bạn không đúng định dạng hoặc thiếu thông tin.',
    icon: AlertTriangle,
    color: 'orange'
  },
  401: {
    title: 'Chưa xác thực',
    message: 'Bạn cần đăng nhập để truy cập trang này.',
    icon: Lock,
    color: 'yellow'
  },
  403: {
    title: 'Không có quyền truy cập',
    message: 'Bạn không có quyền truy cập vào trang này.',
    icon: Ban,
    color: 'red'
  },
  404: {
    title: 'Trang không tồn tại',
    message: 'Trang bạn tìm kiếm không tồn tại hoặc đã bị di chuyển.',
    icon: AlertTriangle,
    color: 'blue'
  },
  500: {
    title: 'Lỗi máy chủ',
    message: 'Đã xảy ra lỗi trên máy chủ. Vui lòng thử lại sau.',
    icon: ServerCrash,
    color: 'red'
  },
  502: {
    title: 'Lỗi kết nối',
    message: 'Không thể kết nối đến máy chủ. Vui lòng thử lại sau.',
    icon: ServerCrash,
    color: 'red'
  },
  503: {
    title: 'Dịch vụ không khả dụng',
    message: 'Hệ thống đang bảo trì. Vui lòng quay lại sau.',
    icon: ServerCrash,
    color: 'orange'
  }
}

const colorClasses = {
  blue: 'text-blue-600 bg-blue-600',
  red: 'text-red-600 bg-red-600',
  orange: 'text-orange-600 bg-orange-600',
  yellow: 'text-yellow-600 bg-yellow-600'
}

export default function ErrorPage({ code }: ErrorPageProps) {
  const navigate = useNavigate()
  const config = errorConfig[code]
  const Icon = config.icon
  const colors = colorClasses[config.color as keyof typeof colorClasses]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center px-4">
      <div className="max-w-lg w-full text-center">
        <div className="mb-6 flex flex-col items-center">
          <Icon size={64} className={`${colors.split(' ')[0]} mb-4`} />
          <h1 className={`text-8xl font-bold ${colors.split(' ')[0]} leading-none`}>
            {code}
          </h1>
          <div className={`h-1 w-20 ${colors.split(' ')[1]} mx-auto rounded-full mt-2`}></div>
        </div>

        <h2 className="text-2xl font-semibold text-gray-800 mb-3">
          {config.title}
        </h2>
        <p className="text-gray-600 mb-6">
          {config.message}
        </p>

        <div className="flex gap-3 justify-center">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-700 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-all duration-200"
          >
            <ArrowLeft size={16} />
            Quay lại
          </button>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg"
          >
            Về trang chủ
          </button>
        </div>
      </div>
    </div>
  )
}
