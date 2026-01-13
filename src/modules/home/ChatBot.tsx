import { useState } from 'react'
import { FiMessageCircle, FiSend } from 'react-icons/fi'
import Groq from 'groq-sdk'
import { useAllCategories } from './useCategoryData'

interface ChatBotProps {
  onClose: () => void
}

interface Message {
  id: string
  text: string
  sender: 'user' | 'bot'
  timestamp: Date
}

export default function ChatBot({ onClose }: ChatBotProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: '🤖 Xin chào! Tôi có thể giúp bạn về:\n• Thông tin các API trong hệ thống\n• Tìm kiếm mã công việc, chức vụ...\n• Hướng dẫn chức năng',
      sender: 'bot',
      timestamp: new Date()
    }
  ])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [lastContext, setLastContext] = useState<{ year: number; hasRatingKeyword: boolean }>({ year: new Date().getFullYear(), hasRatingKeyword: false })

  const categories = useAllCategories()

  const handleSend = async () => {
    if (!inputValue.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    const question = inputValue
    setInputValue('')
    setIsLoading(true)

    try {
      const apiKey = import.meta.env.VITE_GROQ_API_KEY
      if (!apiKey) {
        throw new Error('API key chưa được cấu hình')
      }

      const q = question.toLowerCase()
      let relevantData = ''
      
      const sotheMatches = question.match(/\d{5,}/g)
      const sothe = sotheMatches ? sotheMatches[sotheMatches.length - 1] : null
      const yearMatch = question.match(/\b(202\d|20\d{2})\b/)
      const monthMatch = question.match(/tháng\s*(\d{1,2})|\b(\d{1,2})\s*tháng/i)
      const hasRatingKeyword = q.includes('bình bầu') || q.includes('rating')
      
      let year = yearMatch ? parseInt(yearMatch[0]) : lastContext.year
      const month = monthMatch ? parseInt(monthMatch[1] || monthMatch[2]) : new Date().getMonth() + 1
      
      if (hasRatingKeyword) {
        setLastContext({ year, hasRatingKeyword: true })
      }
      
      if (sothe) {
        if (hasRatingKeyword && q.includes('tháng')) {
          try {
            let foundPerson = null
            const monthsToTry = [month, month - 1, month + 1].filter(m => m > 0 && m <= 12)
            
            for (const tryMonth of monthsToTry) {
              const dateStr = `${year}-${String(tryMonth).padStart(2, '0')}-01`
              
              for (const factory of categories.factories) {
                try {
                  const res = await categories.getMonthlyRating(true, factory.factory, dateStr)
                  const ratings = res.data?.data || []
                  const person = ratings.find((r: any) => r.person_id === sothe)
                  if (person) {
                    foundPerson = person
                    break
                  }
                } catch (e) {
                  continue
                }
              }
              
              if (foundPerson) break
              
              if (!foundPerson) {
                for (const dept of categories.departments) {
                  try {
                    const res = await categories.getMonthlyRating(false, dept.department_ID, dateStr)
                    const ratings = res.data?.data || []
                    const person = ratings.find((r: any) => r.person_id === sothe)
                    if (person) {
                      foundPerson = person
                      break
                    }
                  } catch (e) {
                    continue
                  }
                }
              }
              
              if (foundPerson) break
            }
            
            if (foundPerson) {
              relevantData = `Bình bầu tháng ${foundPerson.month_rating || month}/${year} của số thẻ ${sothe}:\n${JSON.stringify(foundPerson, null, 2)}`
            } else {
              relevantData = `Số thẻ: ${sothe}\nTháng: ${month}/${year}\nThông tin: Không tìm thấy dữ liệu bình bầu tháng cho số thẻ này.`
            }
          } catch (err) {
            relevantData = `Số thẻ: ${sothe}\nTháng: ${month}/${year}\nThông tin: Không tìm thấy dữ liệu bình bầu tháng cho số thẻ này.`
          }
        } else if (hasRatingKeyword || lastContext.hasRatingKeyword) {
          try {
            let foundRating = null
            for (const ratingType of categories.typeRatings) {
              try {
                const res = await categories.getEndYearRating(year, ratingType)
                const ratings = res.data?.data || []
                const person = ratings.find((r: any) => r.sothe === sothe)
                if (person) {
                  foundRating = person
                  break
                }
              } catch (e) {
                continue
              }
            }
            
            if (foundRating) {
              relevantData = `Bình bầu cuối năm ${year} của số thẻ ${sothe}:\n${JSON.stringify(foundRating, null, 2)}`
            } else {
              relevantData = `Số thẻ: ${sothe}\nNăm: ${year}\nThông tin: Không tìm thấy dữ liệu bình bầu cho số thẻ này trong năm ${year}.`
            }
          } catch (err) {
            relevantData = `Số thẻ: ${sothe}\nNăm: ${year}\nThông tin: Không tìm thấy dữ liệu bình bầu cho số thẻ này trong năm ${year}.`
          }
        } else {
          try {
            let foundPerson = null
            const currentMonth = new Date().getMonth() + 1
            const dateStr = `${year}-${String(currentMonth).padStart(2, '0')}-01`
            
            for (const factory of categories.factories) {
              try {
                const res = await categories.getMonthlyRating(true, factory.factory, dateStr)
                const ratings = res.data?.data || []
                const person = ratings.find((r: any) => r.person_id === sothe)
                if (person) {
                  foundPerson = person
                  break
                }
              } catch (e) {
                continue
              }
            }
            
            if (!foundPerson) {
              for (const dept of categories.departments) {
                try {
                  const res = await categories.getMonthlyRating(false, dept.department_ID, dateStr)
                  const ratings = res.data?.data || []
                  const person = ratings.find((r: any) => r.person_id === sothe)
                  if (person) {
                    foundPerson = person
                    break
                  }
                } catch (e) {
                  continue
                }
              }
            }
            
            if (foundPerson) {
              relevantData = `Thông tin bình bầu tháng ${currentMonth}/${year} của số thẻ ${sothe}:\n${JSON.stringify(foundPerson, null, 2)}`
            } else {
              relevantData = `Số thẻ: ${sothe}\nThông tin: Không tìm thấy dữ liệu cho số thẻ này.`
            }
          } catch (err) {
            relevantData = `Số thẻ: ${sothe}\nThông tin: Không tìm thấy dữ liệu cho số thẻ này.`
          }
        }
      }
      
      if (q.includes('công việc') || q.includes('job')) {
        relevantData += `Công việc: ${JSON.stringify(categories.jobs.map((j: any) => ({ code: j.job_Serial_Key, name: j.job_Name })))}\n`
      }
      if (q.includes('chức vụ') || q.includes('position')) {
        relevantData += `Chức vụ: ${JSON.stringify(categories.positions.map((p: any) => ({ code: p.position_ID, name: p.position_Name })))}\n`
      }
      if (q.includes('hợp đồng') || q.includes('contract')) {
        relevantData += `Loại hợp đồng: ${JSON.stringify(categories.contractTypes.map((c: any) => ({ code: c.contract_Serial_Key, name: c.contract_Name })))}\n`
      }
      if (q.includes('học vấn') || q.includes('education')) {
        relevantData += `Học vấn: ${JSON.stringify(categories.educations.map((e: any) => ({ code: e.education_ID, name: e.education_Name })))}\n`
      }
      if (q.includes('chứng chỉ') || q.includes('certificate')) {
        relevantData += `Chứng chỉ: ${JSON.stringify(categories.certificates.map((c: any) => ({ code: c.certificate_ID, name: c.certificate_Name })))}\n`
      }
      if (q.includes('dân tộc') || q.includes('nation')) {
        relevantData += `Dân tộc: ${JSON.stringify(categories.nations.map((n: any) => ({ code: n.nation_ID, name: n.nation_Name })))}\n`
      }
      if (q.includes('tôn giáo') || q.includes('religion')) {
        relevantData += `Tôn giáo: ${JSON.stringify(categories.religions.map((r: any) => ({ code: r.religion_ID, name: r.religion_Name })))}\n`
      }
      if (q.includes('quốc gia') || q.includes('state') || q.includes('country')) {
        relevantData += `Quốc gia: ${JSON.stringify(categories.states.map((s: any) => ({ code: s.state_ID, name: s.state_Name })))}\n`
      }
      if (q.includes('bình bầu') || q.includes('rating')) {
        relevantData += `Loại bình bầu cuối năm: ${JSON.stringify(categories.typeRatings)}\nLoại bình bầu tháng: ${JSON.stringify(categories.ratingTypes.map((r: any) => r.rating_ID))}\n`
      }

      if (!relevantData) {
        const allData = [
          ...categories.jobs.map((j: any) => ({ type: 'Công việc', code: j.job_Serial_Key, name: j.job_Name })),
          ...categories.positions.map((p: any) => ({ type: 'Chức vụ', code: p.position_ID, name: p.position_Name })),
          ...categories.contractTypes.map((c: any) => ({ type: 'Loại hợp đồng', code: c.contract_Serial_Key, name: c.contract_Name })),
          ...categories.educations.map((e: any) => ({ type: 'Học vấn', code: e.education_ID, name: e.education_Name })),
          ...categories.certificates.map((c: any) => ({ type: 'Chứng chỉ', code: c.certificate_ID, name: c.certificate_Name })),
          ...categories.nations.map((n: any) => ({ type: 'Dân tộc', code: n.nation_ID, name: n.nation_Name })),
          ...categories.religions.map((r: any) => ({ type: 'Tôn giáo', code: r.religion_ID, name: r.religion_Name })),
          ...categories.states.map((s: any) => ({ type: 'Quốc gia', code: s.state_ID, name: s.state_Name })),
          ...categories.typeRatings.map((t: any) => ({ type: 'Bình bầu', code: t, name: t }))
        ]
        
        const found = allData.filter(item => 
          (item.code && q.includes(item.code.toLowerCase())) || 
          (item.name && item.name.toLowerCase().includes(q))
        )
        
        if (found.length > 0) {
          relevantData = JSON.stringify(found)
        }
      }

      const groq = new Groq({ apiKey, dangerouslyAllowBrowser: true })
      
      const result = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: `Bạn là trợ lý AI cho hệ thống quản lý nhân sự. ${relevantData ? `Dữ liệu:\n${relevantData}` : 'Hãy trả lời dựa trên kiến thức chung về hệ thống HRM.'}\n\nTrả lời ngắn gọn, chính xác.`
          },
          { role: 'user', content: question }
        ]
      })
      
      const response = result.choices[0]?.message?.content || 'Không có phản hồi từ AI'

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response,
        sender: 'bot',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, botMessage])
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: `⚠️ Lỗi: ${error instanceof Error ? error.message : 'Không thể kết nối AI'}\n\nVui lòng kiểm tra API key trong file .env`,
        sender: 'bot',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="fixed bottom-4 right-4 w-96 h-[500px] bg-white rounded-lg shadow-2xl border border-gray-200 z-50 flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b bg-blue-600 rounded-t-lg">
        <div className="flex items-center gap-2">
          <FiMessageCircle size={20} className="text-white" />
          <h3 className="font-semibold text-white">Trợ lý AI HRM</h3>
        </div>
        <button
          onClick={onClose}
          className="text-white hover:bg-white/20 rounded p-1 transition-colors text-xl leading-none"
        >
          ×
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-3">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] px-4 py-2 rounded-lg ${
                message.sender === 'user'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white border border-gray-200 text-gray-800'
              }`}
            >
              <p className="text-sm whitespace-pre-line">{message.text}</p>
              <span className={`text-xs mt-1 block ${
                message.sender === 'user' ? 'text-blue-100' : 'text-gray-400'
              }`}>
                {message.timestamp.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 border-t bg-white rounded-b-lg">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Nhập câu hỏi của bạn..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleSend}
            disabled={isLoading}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Đang xử lý...
              </>
            ) : (
              <>
                <FiSend size={16} />
                Gửi
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
