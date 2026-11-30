export type Reactor = {
  id: string
  site_id: string
  name: string
  unit_number: string
  docket_number: string
  reactor_type: string
  design: string | null
  capacity_mw: number | null
  created_at: string
  updated_at: string
}
