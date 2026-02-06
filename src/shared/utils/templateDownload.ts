export const TEMPLATE_DOWNLOADS = {
  unionReward: {
    url: 'http://192.168.60.13/HRIS_PersonPhoto/ExcelTemplate/CD_File_KhenThuong_Mau.xlsx',
    filename: 'CD_File_KhenThuong_Mau.xlsx',
  },
  // Thêm các template khác ở đây
  // unionCare: { url: '...', filename: '...' },
  // unionMember: { url: '...', filename: '...' },
}

export const downloadTemplate = (templateKey: keyof typeof TEMPLATE_DOWNLOADS) => {
  const template = TEMPLATE_DOWNLOADS[templateKey]
  const link = document.createElement('a')
  link.href = template.url
  link.download = template.filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
