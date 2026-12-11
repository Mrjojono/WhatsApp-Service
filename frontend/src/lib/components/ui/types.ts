/** Types partages des composants UI. */
export interface SegmentOption<V extends string = string> {
  id: V
  label: string
  icon?: any
}

export interface MenuItem {
  label: string
  icon?: any
  danger?: boolean
  hidden?: boolean
  onSelect: () => void
}
