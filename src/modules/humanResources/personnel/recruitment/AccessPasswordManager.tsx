import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { supabase } from './supabase'
import { useToast } from '@/components/ui/use-toast'
import { Key, Copy, RefreshCw } from 'lucide-react'

export default function AccessPasswordManager() {
  const { toast } = useToast()
  const [currentPassword, setCurrentPassword] = useState<string | null>(null)
  const [expiresAt, setExpiresAt] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [showDialog, setShowDialog] = useState(false)

  const generatePassword = () => {
    const num = Math.floor(Math.random() * 999) + 1
    return String(num).padStart(3, '0')
  }

  const getExpiryTime = () => {
    const now = new Date()
    let expiry = new Date(now)
    expiry.setHours(17, 0, 0, 0)
    
    // Nếu đã qua 17h hôm nay, lấy 17h ngày mai
    if (now.getHours() >= 17) {
      expiry.setDate(expiry.getDate() + 1)
    }
    
    const year = expiry.getFullYear()
    const month = String(expiry.getMonth() + 1).padStart(2, '0')
    const day = String(expiry.getDate()).padStart(2, '0')
    return `${year}-${month}-${day} 17:00:00`
  }

  const loadCurrentPassword = async () => {
    try {
      const now = new Date()
      const nowStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
      
      const { data, error } = await supabase
        .from('access_passwords')
        .select('*')
        .eq('is_active', true)
        .gte('expires_at', nowStr)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (error && error.code !== 'PGRST116') throw error
      
      if (data) {
        setCurrentPassword(data.password_code)
        setExpiresAt(data.expires_at)
      } else {
        // Nếu không có mật khẩu hoặc đã hết hạn, tự động tạo mới
        if (now.getHours() < 17) {
          await createNewPassword()
        } else {
          setCurrentPassword(null)
          setExpiresAt(null)
        }
      }
    } catch (error) {
      console.error('Error loading password:', error)
    }
  }

  const createNewPassword = async () => {
    setLoading(true)
    try {
      await supabase
        .from('access_passwords')
        .update({ is_active: false })
        .eq('is_active', true)

      let newPassword = generatePassword()
      let attempts = 0

      while (attempts < 10) {
        const { data: existing } = await supabase
          .from('access_passwords')
          .select('id')
          .eq('password_code', newPassword)
          .single()

        if (!existing) break
        newPassword = generatePassword()
        attempts++
      }

      const expiryTime = getExpiryTime()

      const { error } = await supabase
        .from('access_passwords')
        .insert({
          password_code: newPassword,
          expires_at: expiryTime,
          is_active: true
        })

      if (error) throw error

      setCurrentPassword(newPassword)
      setExpiresAt(expiryTime)

      toast({
        title: 'Thành công',
        description: `Mật khẩu mới: ${newPassword}`,
        variant: 'success'
      })
    } catch (error) {
      console.error('Error creating password:', error)
      toast({
        title: 'Lỗi',
        description: 'Không thể tạo mật khẩu mới',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    if (currentPassword) {
      navigator.clipboard.writeText(currentPassword)
      toast({
        title: 'Đã sao chép',
        description: 'Mật khẩu đã được sao chép',
        variant: 'success'
      })
    }
  }

  useEffect(() => {
    loadCurrentPassword()
    const interval = setInterval(loadCurrentPassword, 60000)
    return () => clearInterval(interval)
  }, [])

  const isExpired = expiresAt ? new Date(expiresAt.replace(' ', 'T')) < new Date() : true

  return (
    <>
      <Button
        onClick={() => setShowDialog(true)}
        size="sm"
        className="!px-2 !py-1 !h-8 !text-xs !bg-purple-600 hover:!bg-purple-700 !text-white"
      >
        <Key className="h-3.5 w-3.5 mr-1" />
        Mật khẩu
      </Button>

      <Dialog open={showDialog} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-sm p-0 gap-0 overflow-hidden z-[10001]" onInteractOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
          <DialogHeader className="bg-gradient-to-r from-purple-500 to-purple-600 px-3 py-2 text-white">
            <DialogTitle className="text-sm font-semibold flex items-center gap-2">
              <Key className="w-4 h-4" />
              Mật khẩu truy cập
            </DialogTitle>
          </DialogHeader>
          
          <div className="px-3 py-3">
            {currentPassword && !isExpired ? (
              <div className="bg-purple-50 border border-purple-100 rounded-lg p-3 mb-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-600">Mật khẩu hiện tại</span>
                  <Button
                    onClick={copyToClipboard}
                    size="sm"
                    variant="outline"
                    className="h-6 px-2 text-xs"
                  >
                    <Copy className="h-3 w-3 mr-1" />
                    Sao chép
                  </Button>
                </div>
                <div className="text-2xl font-bold text-purple-700 text-center mb-1">
                  {currentPassword}
                </div>
                <div className="text-xs text-gray-500 text-center">
                  Hết hạn: {expiresAt ? expiresAt.substring(11, 16) : ''}
                </div>
              </div>
            ) : (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-3 text-center">
                <p className="text-xs text-gray-600">Chưa có mật khẩu hoặc đã hết hạn</p>
              </div>
            )}

            <div className="text-xs text-gray-500 bg-gray-50 rounded p-2 space-y-0.5">
              <p>• Mật khẩu từ 001 đến 999</p>
              <p>• Hết hạn lúc 17:00 cùng ngày</p>
            </div>
          </div>

          <DialogFooter className="px-3 pb-3 pt-0 flex-row gap-2 justify-end">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setShowDialog(false)} 
              className="h-7 px-3 text-xs"
            >
              Đóng
            </Button>
            <Button 
              size="sm" 
              onClick={createNewPassword}
              disabled={loading}
              className="bg-purple-600 hover:bg-purple-700 h-7 px-3 text-xs"
            >
              <RefreshCw className={`h-3 w-3 mr-1 ${loading ? 'animate-spin' : ''}`} />
              Tạo mới
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
