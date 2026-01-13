import { useEffect, useRef } from 'react'
import QRCode from 'qrcode'
import type { DataPerson } from './api'

interface QRCodeComponentProps {
  data: Partial<DataPerson>
  positions: any[]
}

export const QRCodeComponent = ({ data, positions }: QRCodeComponentProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current || !data.person_ID) return
    
    const qrData = `ID:${data.person_ID}|Name:${data.person_Name}|CV:${data.cV_TEN}|Position:${positions.find(p => p.position_ID === data.cvU_MA)?.position_Name || data.cvU_MA}|Phone:${data.nV_DTDIDONG || ''}|CCCD:${data.cccd || data.nV_CMND || ''}`

    QRCode.toCanvas(canvasRef.current, qrData, { width: 128, margin: 1, errorCorrectionLevel: 'M' })
  }, [data, positions])

  return <canvas ref={canvasRef} className="w-32 h-32 border border-gray-300 rounded" />
}
