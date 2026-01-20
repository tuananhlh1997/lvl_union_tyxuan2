import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://xslzejwemayrgvkbivyf.supabase.co'
const supabaseKey = 'sb_publishable_6ClR5bIZwD9YoSTJU54gxg_VD0AApbz'

export const supabase = createClient(supabaseUrl, supabaseKey)

export interface RecruitmentPreview {
  id: number
  person_name: string | null
  birthday: string | null
  gender: string | null
  marriage: string | null
  number_children: number | null
  cccd: string | null
  cmnd: string | null
  date_range: string | null
  id_place: string | null
  home_address: string | null
  provinces_id_qq: string | null
  district_id_qq: string | null
  ward_id_qq: string | null
  address_live: string | null
  number_house: string | null
  provinces_id_tt: string | null
  district_id_tt: string | null
  ward_id_tt: string | null
  education: string | null
  type_phone: string | null
  phone: string | null
  mobile_phone: string | null
  recruitment_channel: string | null
  remark: string | null
  create_date: string | null
  create_user: string | null
  provinces_id_qq_new: string | null
  ward_id_qq_new: string | null
  provinces_id_tt_new: string | null
  ward_id_tt_new: string | null
  created_at: string | null
  updated_at: string | null
}
